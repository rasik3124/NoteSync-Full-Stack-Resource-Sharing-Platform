from flask import Blueprint, jsonify, request
from models import db
from models.resource_model import Resource
from models.review_model import Review
from utils.jwt_helper import get_current_user

resource_bp = Blueprint("resource_bp", __name__)


# -----------------------------
# GET ALL RESOURCES
# -----------------------------
@resource_bp.route("/resources", methods=["GET"])
def get_resources():
    query = Resource.query

    # Filters
    subject = request.args.get("subject")
    semester = request.args.get("semester")
    resource_type = request.args.get("resource_type")

    if subject:
        query = query.filter(Resource.subject == subject)

    if semester:
        query = query.filter(Resource.semester == semester)

    if resource_type:
        query = query.filter(Resource.resource_type == resource_type)

    resources = query.order_by(Resource.created_at.desc()).all()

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
            "rating_avg": r.rating_avg,
            "downloads": r.downloads,
            "privacy": r.privacy,
            "college": r.college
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

    user = get_current_user()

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
        "description": resource.description,
        "rating_avg": resource.rating_avg,
        "downloads": resource.downloads,
        "file_path": resource.file_path,
        "reviews": review_list
    })


# -----------------------------
# RATE RESOURCE
# -----------------------------
@resource_bp.route("/resources/<int:resource_id>/rate", methods=["POST"])
def rate_resource(resource_id):
    user = get_current_user()

    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    resource = Resource.query.get(resource_id)

    if not resource:
        return jsonify({"error": "Resource not found"}), 404

    data = request.json
    rating = data.get("rating")
    comment = data.get("comment")

    existing_review = Review.query.filter_by(
        user_id=user.id,
        resource_id=resource_id
    ).first()

    if existing_review:
        existing_review.rating = rating
        existing_review.comment = comment
    else:
        review = Review(
            user_id=user.id,
            resource_id=resource_id,
            rating=rating,
            comment=comment
        )
        db.session.add(review)
        resource.rating_count += 1

    reviews = Review.query.filter_by(resource_id=resource_id).all()
    total = sum([r.rating for r in reviews])
    resource.rating_avg = total / len(reviews)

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

    resource.downloads += 1
    db.session.commit()

    return jsonify({
        "download_url": f"/uploads/{resource.file_path}"
    })
