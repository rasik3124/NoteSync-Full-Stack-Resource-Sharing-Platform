# Upload routes
from flask import Blueprint, request, jsonify, current_app
from models import db
from models.resource_model import Resource
from models.user_model import User
from utils.duplicate_check import generate_file_hash
from utils.file_handler import allowed_file, save_file
from utils.points_engine import award_upload_points
from utils.jwt_helper import get_current_user

upload_bp = Blueprint("upload_bp", __name__)

@upload_bp.route("/upload", methods=["POST"])
def upload_resource():
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    file = request.files.get("file")

    if not file or file.filename == "":
        return jsonify({"error": "No file provided"}), 400

    if not allowed_file(file.filename):
        return jsonify({"error": "Invalid file type"}), 400

    # Required metadata
    title = request.form.get("title")
    subject = request.form.get("subject")
    branch = request.form.get("branch")
    semester = request.form.get("semester")
    year = request.form.get("year")
    resource_type = request.form.get("resource_type")
    privacy = request.form.get("privacy")
    description = request.form.get("description")
    tags = request.form.get("tags")

    if not all([title, subject, branch, semester, year, resource_type, privacy]):
        return jsonify({"error": "Missing required fields"}), 400

    file_hash = generate_file_hash(file)

    # Check duplicate
    existing = Resource.query.filter_by(file_hash=file_hash).first()
    if existing:
        return jsonify({
            "status": "duplicate",
            "message": "Duplicate detected",
            "existing_resource_id": existing.id,
            "existing_title": existing.title,
            "existing_college": existing.college
        }), 200

    # Save file
    filename = save_file(file, current_app.config["UPLOAD_FOLDER"])

    # Create resource entry
    resource = Resource(
        title=title,
        subject=subject,
        branch=branch,
        semester=semester,
        year=year,
        resource_type=resource_type,
        description=description,
        tags=tags,
        privacy=privacy,
        college=user.college,
        file_path=f"uploads/{filename}",
        file_hash=file_hash,
        uploader_id=user.id
    )

    db.session.add(resource)

    # Award points
    award_upload_points(user)

    db.session.commit()

    return jsonify({
        "status": "success",
        "message": "Upload successful",
        "points_awarded": 10
    }), 201
