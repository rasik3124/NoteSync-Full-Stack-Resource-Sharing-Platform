# JWT helper utilities
import jwt
import os
from datetime import datetime, timedelta
from functools import wraps

from flask import current_app, jsonify, request
from models.user_model import User


ALGORITHM = "HS256"
TOKEN_EXPIRY_HOURS = 24


def _candidate_secret_keys():
    """
    Yield possible signing keys in priority order.

    Priority:
    - `JWT_SECRET_KEY` env var (requested)
    - Flask `SECRET_KEY` (existing codebase behavior)
    - development fallback
    """
    env_key = os.getenv("JWT_SECRET_KEY")
    if env_key:
        yield env_key

    try:
        flask_key = current_app.config.get("SECRET_KEY")
        if flask_key:
            yield flask_key
    except Exception:
        pass

    yield "dev-secret-key-change-in-production"


def _primary_secret_key():
    """Pick the highest-priority secret key available."""
    return next(_candidate_secret_keys())


def generate_token(user_or_id):
    """
    Generate JWT token for authenticated user.

    Priority logic (requested):
    - Token payload includes: user_id, email, college, exp (24h expiry) when user is known
    - Signs with `JWT_SECRET_KEY` env var when set, else falls back to Flask SECRET_KEY

    Backwards compatibility:
    - Accepts either a user object (with `.id`) or a raw `user_id`
    - If only user_id is given and user isn't found, token still contains `user_id`
    """
    user = user_or_id if hasattr(user_or_id, "id") else None
    user_id = getattr(user_or_id, "id", user_or_id)

    if user is None:
        try:
            user = User.query.get(user_id)
        except Exception:
            user = None

    payload = {
        "user_id": user_id,
        "exp": datetime.utcnow() + timedelta(hours=TOKEN_EXPIRY_HOURS),
    }

    if user is not None:
        # Extra claims for convenience (safe to omit if not available)
        payload["email"] = getattr(user, "email", None)
        payload["college"] = getattr(user, "college", None)

    token = jwt.encode(payload, _primary_secret_key(), algorithm=ALGORITHM)

    # PyJWT may return bytes depending on version
    if isinstance(token, bytes):
        token = token.decode("utf-8")

    return token


def verify_token(token):
    """
    Decode and validate JWT token.
    Tries all candidate secret keys so older tokens keep working after a key change.
    """
    last_err = None
    for key in _candidate_secret_keys():
        try:
            return jwt.decode(token, key, algorithms=[ALGORITHM])
        except jwt.ExpiredSignatureError as e:
            last_err = e
            return None
        except jwt.InvalidTokenError as e:
            last_err = e
            continue
        except Exception as e:
            last_err = e
            continue
    return None


def get_current_user():
    auth_header = request.headers.get("Authorization")

    if not auth_header:
        return None

    # Prefer standard: "Bearer <token>"
    token = None
    parts = auth_header.split(" ")
    if len(parts) >= 2 and parts[0].lower() == "bearer":
        token = parts[1]
    elif len(parts) >= 2:
        # Backwards-compatible: "<anything> <token>"
        token = parts[1]
    else:
        # As-is
        token = auth_header.strip()

    payload = verify_token(token)
    if not payload:
        return None

    user_id = payload.get("user_id")
    if not user_id:
        return None

    try:
        return User.query.get(user_id)
    except Exception:
        return None


def token_required(fn):
    """
    Decorator for protected routes.
    Passes the authenticated user as the first argument to the route handler.
    """

    @wraps(fn)
    def wrapper(*args, **kwargs):
        user = get_current_user()
        if not user:
            return jsonify({"error": "Invalid or expired token"}), 401
        try:
            # Primary behavior (existing code): positional `user`
            return fn(user, *args, **kwargs)
        except TypeError:
            # Compatibility: some handlers may expect keyword `user`
            return fn(*args, user=user, **kwargs)

    return wrapper
