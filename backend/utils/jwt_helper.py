# JWT helper utilities
import jwt
from flask import request, current_app
from models.user_model import User


def generate_token(user_id):
    payload = {
        "user_id": user_id
    }

    token = jwt.encode(
        payload,
        current_app.config["SECRET_KEY"],
        algorithm="HS256"
    )

    return token


def get_current_user():
    auth_header = request.headers.get("Authorization")

    if not auth_header:
        return None

    try:
        token = auth_header.split(" ")[1]
        payload = jwt.decode(
            token,
            current_app.config["SECRET_KEY"],
            algorithms=["HS256"]
        )

        user = User.query.get(payload["user_id"])
        return user

    except Exception:
        return None
