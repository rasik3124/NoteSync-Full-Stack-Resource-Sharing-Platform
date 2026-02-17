# Analytics routes
from flask import Blueprint, jsonify
from models import db
from models.resource_model import Resource
from models.review_model import Review
from utils.jwt_helper import get_current_user

analytics_bp = Blueprint("analytics_bp", __name__)


@analytics_bp.route("/analytics/user", methods=["GET"])
def get_user_analytics():
    user = get_current_user()

    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    # Fetch user's resources (latest first)
    resources = (
        Resource.query.filter_by(uploader_id=user.id)
        .order_by(Resource.created_at.desc())
        .all()
    )

    total_uploads = len(resources)

    total_downloads = sum(r.downloads for r in resources)

    total_rating_count = sum(r.rating_count for r in resources)

    if total_rating_count > 0:
        weighted_sum = sum(r.rating_avg * r.rating_count for r in resources)
        avg_rating = round(weighted_sum / total_rating_count, 2)
    else:
        avg_rating = 0

    recent_uploads = [
        {
            "id": r.id,
            "title": r.title,
            "status": "approved",
            "rating_avg": r.rating_avg or 0,
            "downloads": r.downloads or 0,
        }
        for r in resources[:10]
    ]

    # Downloads report (top 10 by downloads)
    top_by_downloads = sorted(resources, key=lambda r: (r.downloads or 0), reverse=True)[:10]
    downloads_report = [
        {
            "id": r.id,
            "title": r.title,
            "downloads": r.downloads or 0,
            "rating_avg": r.rating_avg or 0,
        }
        for r in top_by_downloads
    ]

    return jsonify({
        "total_uploads": total_uploads,
        "total_downloads": total_downloads,
        "average_rating": avg_rating,
        "points": user.points,
        "recent_uploads": recent_uploads,
        "downloads_report": downloads_report,
    }), 200
