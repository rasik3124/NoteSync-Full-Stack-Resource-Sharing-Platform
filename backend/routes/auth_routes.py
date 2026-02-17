from flask import Blueprint, request, jsonify
from models import db
from models.user_model import User

auth_bp = Blueprint("auth_bp", __name__)

@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.json

    user = User(
        name=data.get("name"),
        email=data.get("email")
    )

    db.session.add(user)
    db.session.commit()

    return jsonify({"message": "User registered successfully"})
