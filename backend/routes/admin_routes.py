# Admin routes
from flask import Blueprint, jsonify, request
from models import db
from models.review_model import Review
from models.resource_model import Resource
from models.review_request_model import ReviewRequest
from utils.jwt_helper import get_current_user

admin_bp = Blueprint("admin_bp", __name__)


# GET all pending review requests
@admin_bp.route("/admin/reviews", methods=["GET"])
def get_review_requests():
    user = get_current_user()

    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    # For hackathon: assume first user is admin
    if user.id != 1:
        return jsonify({"error": "Admin only"}), 403

    requests = ReviewRequest.query.filter_by(status="pending").all()

    data = []
    for req in requests:
        resource = Resource.query.get(req.resource_id)

        data.append({
            "request_id": req.id,
            "resource_id": resource.id,
            "resource_title": resource.title,
            "college": resource.college,
            "status": req.status
        })

    return jsonify(data), 200


# Approve review request
@admin_bp.route("/admin/approve/<int:request_id>", methods=["POST"])
def approve_request(request_id):
    user = get_current_user()

    if not user or user.id != 1:
        return jsonify({"error": "Admin only"}), 403

    review_request = ReviewRequest.query.get(request_id)

    if not review_request:
        return jsonify({"error": "Request not found"}), 404

    review_request.status = "approved"

    db.session.commit()

    return jsonify({"message": "Request approved"}), 200


# Reject review request
@admin_bp.route("/admin/reject/<int:request_id>", methods=["POST"])
def reject_request(request_id):
    user = get_current_user()

    if not user or user.id != 1:
        return jsonify({"error": "Admin only"}), 403

    review_request = ReviewRequest.query.get(request_id)

    if not review_request:
        return jsonify({"error": "Request not found"}), 404

    review_request.status = "rejected"

    db.session.commit()

    return jsonify({"message": "Request rejected"}), 200
