import os
from functools import wraps

from flask import Blueprint, jsonify, request, send_from_directory, current_app

from models import db
from models.resource_model import Resource
from models.review_model import Review
from models.user_model import User
from utils.jwt_helper import get_current_user

# Optional flask-login support (this backend currently uses JWT, but we allow
# coexistence with a flask-login style if the app enables it later).
try:  # pragma: no cover
    from flask_login import current_user as _login_current_user, login_required as _login_required
except Exception:  # pragma: no cover
    _login_current_user = None
    _login_required = None

resource_bp = Blueprint("resource_bp", __name__)


def _get_user():
    """Return the authenticated user from flask-login if available, else JWT."""
    if _login_current_user is not None:
        try:
            if getattr(_login_current_user, "is_authenticated", False):
                return _login_current_user
        except Exception:
            pass
    return get_current_user()


def auth_required(fn):
    """Require auth via flask-login when configured, else via JWT."""
    if _login_required is not None:
        return _login_required(fn)

    @wraps(fn)
    def wrapper(*args, **kwargs):
        user = _get_user()
        if not user:
            return jsonify({"error": "Unauthorized"}), 401
        return fn(*args, **kwargs)

    return wrapper


def _resource_query():
    """Return a base query for resources (Flask-SQLAlchemy style)."""
    # This codebase uses Flask-SQLAlchemy; keep the interface stable.
    return Resource.query


# -----------------------------
# GET ALL RESOURCES
# -----------------------------
@resource_bp.route("/resources", methods=["GET"])
def get_resources():
    query = _resource_query()

    # Filters
    subject = request.args.get("subject")
    semester = request.args.get("semester")
    branch = request.args.get("branch")
    resource_type = request.args.get("resource_type")
    year = request.args.get("year")
    privacy = request.args.get("privacy")
    search = request.args.get("search")
    sort = request.args.get("sort")

    if subject:
        query = query.filter(Resource.subject.ilike(f"%{subject}%"))

    if semester:
        query = query.filter(Resource.semester == semester)

    if branch:
        query = query.filter(Resource.branch.ilike(f"%{branch}%"))

    if resource_type:
        query = query.filter(Resource.resource_type.ilike(f"%{resource_type}%"))

    if year:
        query = query.filter(Resource.year == year)

    if privacy:
        query = query.filter(Resource.privacy == privacy)

    if search:
        query = query.filter(
            (Resource.title.ilike(f"%{search}%")) |
            (Resource.tags.ilike(f"%{search}%"))
        )

    # Privacy visibility:
    # - If not logged in: only show public
    # - If logged in: show public + private from same college
    user = _get_user()
    if not user:
        query = query.filter(Resource.privacy == "public")
    else:
        query = query.filter(
            (Resource.privacy == "public") |
            ((Resource.privacy == "private") & (Resource.college == user.college))
        )

    # Sorting
    if sort == "latest" or not sort:
        query = query.order_by(Resource.created_at.desc())
    elif sort == "rating":
        query = query.order_by(Resource.rating_avg.desc())
    elif sort == "popular":
        query = query.order_by(Resource.downloads.desc())
    else:
        query = query.order_by(Resource.created_at.desc())

    resources = query.all()

    result = []
    for r in resources:
        result.append({
            "id": r.id,
            "title": r.title,
            "subject": r.subject,
            "branch": r.branch,
            "semester": r.semester,
            "year": r.year,
            "resource_type": r.resource_type,
            "rating_avg": r.rating_avg or 0,
            "rating_count": r.rating_count or 0,
            "downloads": r.downloads or 0,
            "privacy": r.privacy,
            "college": r.college,
            "uploader_id": r.uploader_id,
            "file_path": r.file_path,
        })

    return jsonify(result)


# -----------------------------
# GET SINGLE RESOURCE
# -----------------------------
@resource_bp.route("/resources/<int:resource_id>", methods=["GET"])
def get_resource_detail(resource_id):
    resource = Resource.query.get(resource_id)

    if not resource:
        return jsonify({"error": "Resource not found"}), 404

    user = _get_user()

    # Privacy enforcement
    if resource.privacy == "private":
        if not user or user.college != resource.college:
            return jsonify({"error": "Access denied"}), 403

    reviews = Review.query.filter_by(resource_id=resource.id).all()

    review_list = []
    for r in reviews:
        review_list.append({
            "rating": r.rating,
            "comment": r.comment
        })

    return jsonify({
        "id": resource.id,
        "title": resource.title,
        "subject": resource.subject,
        "branch": resource.branch,
        "semester": resource.semester,
        "year": resource.year,
        "resource_type": resource.resource_type,
        "description": resource.description,
        "rating_avg": resource.rating_avg,
        "rating_count": resource.rating_count or 0,
        "downloads": resource.downloads,
        "file_path": resource.file_path,
        "privacy": resource.privacy,
        "college": resource.college,
        "reviews": review_list
    })


# -----------------------------
# RATE RESOURCE
# -----------------------------
@resource_bp.route("/resources/<int:resource_id>/rate", methods=["POST"])
@auth_required
def rate_resource(resource_id):
    user = _get_user()

    resource = Resource.query.get(resource_id)

    if not resource:
        return jsonify({"error": "Resource not found"}), 404

    data = request.json
    rating = data.get("rating")
    comment = data.get("comment", "")

    # Basic validation
    try:
        rating_int = int(rating)
    except Exception:
        return jsonify({"error": "Rating must be an integer (1-5)"}), 400
    if rating_int < 1 or rating_int > 5:
        return jsonify({"error": "Rating must be between 1 and 5"}), 400

    existing_review = Review.query.filter_by(
        user_id=user.id,
        resource_id=resource_id
    ).first()

    prev_rating = existing_review.rating if existing_review else None

    if existing_review:
        existing_review.rating = rating_int
        existing_review.comment = comment
    else:
        review = Review(
            user_id=user.id,
            resource_id=resource_id,
            rating=rating_int,
            comment=comment
        )
        db.session.add(review)

    db.session.commit()

    # Recompute rating stats
    reviews = Review.query.filter_by(resource_id=resource_id).all()
    if reviews:
        total = sum(r.rating for r in reviews)
        resource.rating_avg = total / len(reviews)
        resource.rating_count = len(reviews)
    else:
        resource.rating_avg = 0
        resource.rating_count = 0

    # Credit points:
    # - If rating is 3+ give uploader +2 points (only once per reviewer unless they
    #   upgrade from <3 to >=3 on update). No points for self-rating.
    try:
        if resource.uploader_id != user.id:
            qualifies_now = rating_int >= 3
            qualified_before = (prev_rating is not None and int(prev_rating) >= 3)
            if qualifies_now and not qualified_before:
                uploader = User.query.get(resource.uploader_id)
                if uploader:
                    uploader.points = (uploader.points or 0) + 2
    except Exception:
        # Don't fail the request if points awarding has issues
        pass

    db.session.commit()

    return jsonify({"message": "Rating submitted"})


# -----------------------------
# DOWNLOAD
# -----------------------------
@resource_bp.route("/resources/<int:resource_id>/download", methods=["POST"])
def download_resource(resource_id):
    resource = Resource.query.get(resource_id)

    if not resource:
        return jsonify({"error": "Resource not found"}), 404

    user = _get_user()
    if resource.privacy == "private":
        if not user or user.college != resource.college:
            return jsonify({"error": "Access denied"}), 403

    resource.downloads += 1

    # Credit points:
    # - +1 point to uploader per download (only when downloader is authenticated,
    #   and not downloading their own resource).
    try:
        if user and resource.uploader_id != user.id:
            uploader = User.query.get(resource.uploader_id)
            if uploader:
                uploader.points = (uploader.points or 0) + 1
    except Exception:
        pass

    db.session.commit()

    # If client wants a direct file response, pass `?direct=1`
    if request.args.get("direct") in {"1", "true", "yes"}:
        upload_folder = current_app.config.get("UPLOAD_FOLDER", "uploads")
        filename = os.path.basename(resource.file_path)
        return send_from_directory(upload_folder, filename, as_attachment=True)

    return jsonify({"download_url": f"/uploads/{resource.file_path}"})


# -----------------------------
# UPDATE RESOURCE
# -----------------------------
@resource_bp.route("/resources/<int:resource_id>", methods=["PUT"])
@auth_required
def update_resource(resource_id):
    user = _get_user()
    resource = Resource.query.get(resource_id)

    if not resource:
        return jsonify({"error": "Resource not found"}), 404

    if resource.uploader_id != user.id:
        return jsonify({"error": "Only uploader can edit resource"}), 403

    data = request.json or {}
    editable_fields = [
        "title",
        "subject",
        "semester",
        "branch",
        "year",
        "resource_type",
        "description",
        "tags",
        "privacy",
    ]
    for field in editable_fields:
        if field in data:
            setattr(resource, field, data[field])

    db.session.commit()
    return jsonify({"success": True, "message": "Resource updated successfully"})


# -----------------------------
# DELETE RESOURCE
# -----------------------------
@resource_bp.route("/resources/<int:resource_id>", methods=["DELETE"])
@auth_required
def delete_resource(resource_id):
    user = _get_user()
    resource = Resource.query.get(resource_id)

    if not resource:
        return jsonify({"error": "Resource not found"}), 404

    if resource.uploader_id != user.id:
        return jsonify({"error": "Only uploader can delete resource"}), 403

    db.session.delete(resource)
    db.session.commit()
    return jsonify({"success": True, "message": "Resource deleted successfully"})
