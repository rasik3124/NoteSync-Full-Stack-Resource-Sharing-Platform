"""
Auth routes.

Note: `backend/app.py` registers this blueprint with `url_prefix="/auth"`,
so we do NOT set a `url_prefix` here to avoid `/auth/auth/...`.
"""

import os

import requests
from flask import Blueprint, jsonify, redirect, request
from werkzeug.security import check_password_hash, generate_password_hash

from models import db
from models.user_model import User
from utils.jwt_helper import generate_token, token_required

auth_bp = Blueprint("auth", __name__)

# GitHub OAuth configuration
GITHUB_CLIENT_ID = os.getenv("GITHUB_CLIENT_ID")
GITHUB_CLIENT_SECRET = os.getenv("GITHUB_CLIENT_SECRET")
GITHUB_REDIRECT_URI = "http://localhost:5000/auth/github/callback"
FRONTEND_URL = "http://localhost:5173"


@auth_bp.route("/register", methods=["POST"])
def register():
    """
    POST /auth/register
    Register new user with email/password
    Input: { name, email, password, college, branch, semester }
    """
    data = request.get_json(silent=True) or {}

    # Validate required fields
    required_fields = ["name", "email", "password", "college"]
    for field in required_fields:
        if not data.get(field):
            return jsonify({"error": f"Missing required field: {field}"}), 400

    # Check if user already exists
    existing_user = User.query.filter_by(email=data["email"]).first()
    if existing_user:
        return jsonify({"error": "Email already registered"}), 409

    # Hash password and create user
    hashed_password = generate_password_hash(data["password"])
    user = User(
        name=data["name"],
        email=data["email"],
        password_hash=hashed_password,
        college=data["college"],
        branch=data.get("branch"),
        semester=data.get("semester"),
    )

    db.session.add(user)
    db.session.commit()

    # Generate JWT token
    token = generate_token(user)

    return (
        jsonify(
            {
                "token": token,
                "user": user.to_dict(),
            }
        ),
        201,
    )


@auth_bp.route("/login", methods=["POST"])
def login():
    """
    POST /auth/login
    Login with email and password
    Input: { email, password }
    """
    data = request.get_json(silent=True) or {}

    if not data.get("email") or not data.get("password"):
        return jsonify({"error": "Email and password required"}), 400

    # Find user by email
    user = User.query.filter_by(email=data["email"]).first()

    if not user or not user.password_hash:
        return jsonify({"error": "Invalid email or password"}), 401

    # Verify password
    if not check_password_hash(user.password_hash, data["password"]):
        return jsonify({"error": "Invalid email or password"}), 401

    # Generate JWT token
    token = generate_token(user)

    return jsonify({"token": token, "user": user.to_dict()}), 200


@auth_bp.route("/profile", methods=["GET"])
@token_required
def get_profile(user):
    """
    GET /auth/profile
    Get current user profile (protected)
    Header: Authorization: Bearer <token>
    """
    from models.resource_model import Resource

    d = user.to_dict()
    resources = Resource.query.filter_by(uploader_id=user.id).all()
    total_rating_count = sum(r.rating_count for r in resources)
    if total_rating_count > 0:
        weighted_sum = sum(r.rating_avg * r.rating_count for r in resources)
        d["average_rating"] = round(weighted_sum / total_rating_count, 2)
    else:
        d["average_rating"] = 0
    return jsonify(d), 200


@auth_bp.route("/profile", methods=["PUT"])
@token_required
def update_profile(user):
    """
    PUT /auth/profile
    Update user profile (protected)
    Allowed fields: name, branch, semester, bio, profile_pic
    """
    data = request.get_json(silent=True) or {}

    # Update only allowed fields
    allowed_fields = ["name", "branch", "semester", "bio", "profile_pic"]

    for field in allowed_fields:
        if field in data:
            setattr(user, field, data[field])

    db.session.commit()

    from models.resource_model import Resource

    d = user.to_dict()
    resources = Resource.query.filter_by(uploader_id=user.id).all()
    total_rating_count = sum(r.rating_count for r in resources)
    if total_rating_count > 0:
        weighted_sum = sum(r.rating_avg * r.rating_count for r in resources)
        d["average_rating"] = round(weighted_sum / total_rating_count, 2)
    else:
        d["average_rating"] = 0
    return jsonify(d), 200


@auth_bp.route("/github/login")
def github_login():
    """
    GET /auth/github/login
    Redirect user to GitHub OAuth consent screen
    """
    github_auth_url = (
        "https://github.com/login/oauth/authorize"
        f"?client_id={GITHUB_CLIENT_ID}"
        f"&redirect_uri={GITHUB_REDIRECT_URI}"
        "&scope=user:email"
    )
    return redirect(github_auth_url)


@auth_bp.route("/github/callback")
def github_callback():
    """
    GET /auth/github/callback
    Handle GitHub OAuth callback:
    1. Exchange code for access_token
    2. Fetch user info from GitHub
    3. Create or update user in database
    4. Generate JWT and redirect to frontend
    """
    code = request.args.get("code")

    if not code:
        return jsonify({"error": "No code provided"}), 400

    # Exchange code for access token
    token_response = requests.post(
        "https://github.com/login/oauth/access_token",
        headers={"Accept": "application/json"},
        data={
            "client_id": GITHUB_CLIENT_ID,
            "client_secret": GITHUB_CLIENT_SECRET,
            "code": code,
            "redirect_uri": GITHUB_REDIRECT_URI,
        },
        timeout=15,
    )

    token_data = token_response.json()
    access_token = token_data.get("access_token")

    if not access_token:
        return jsonify({"error": "Failed to get access token"}), 400

    # Fetch user info from GitHub
    user_response = requests.get(
        "https://api.github.com/user",
        headers={
            "Authorization": f"token {access_token}",
            "Accept": "application/json",
        },
        timeout=15,
    )

    github_user = user_response.json() or {}
    github_id = github_user.get("id")

    if not github_id:
        return jsonify({"error": "Failed to fetch GitHub user"}), 400

    # Fetch user emails from GitHub
    emails_response = requests.get(
        "https://api.github.com/user/emails",
        headers={
            "Authorization": f"token {access_token}",
            "Accept": "application/json",
        },
        timeout=15,
    )

    emails = emails_response.json() or []

    # Find primary email
    primary_email = None
    for e in emails:
        if e.get("primary") and e.get("verified"):
            primary_email = e.get("email")
            break

    if not primary_email and emails:
        primary_email = emails[0].get("email")

    # Check if user exists by github_id
    user = User.query.filter_by(github_id=str(github_id)).first()

    if not user and primary_email:
        # Check if user exists by email
        user = User.query.filter_by(email=primary_email).first()

    if user:
        # Update existing user with GitHub info
        user.github_id = str(github_id)
        user.name = github_user.get("name") or github_user.get("login") or user.name
        if not user.profile_pic:
            user.profile_pic = github_user.get("avatar_url")
    else:
        # Create new user (use placeholder for password_hash - DB may have NOT NULL constraint)
        user = User(
            github_id=str(github_id),
            name=github_user.get("name") or github_user.get("login") or "GitHub User",
            email=primary_email or f"github_{github_id}@users.noreply.github.com",
            password_hash="__OAUTH_GITHUB__",  # Placeholder; GitHub users cannot use email/password login
            college="",  # Will need to be filled later
            profile_pic=github_user.get("avatar_url"),
        )
        db.session.add(user)

    db.session.commit()

    # Generate JWT token
    jwt_token = generate_token(user)

    # Redirect to frontend with token
    return redirect(f"{FRONTEND_URL}/oauth-success?token={jwt_token}")
