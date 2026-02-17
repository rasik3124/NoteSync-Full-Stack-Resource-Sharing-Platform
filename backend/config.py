"""
NoteSync backend configuration.

This file merges (and keeps compatible) the two config styles you shared:
- dotenv loading + absolute SQLite file under `backend/database/`
- optional `DATABASE_URL` override + `DB_URL` / `get_database_url()` helper

The Flask app imports `Config` from here (`backend/app.py`).
"""

from __future__ import annotations

import os

from dotenv import load_dotenv

# ----------------------------
# Load environment variables
# ----------------------------
# Try repo-root `.env` first, then default resolution.
BACKEND_DIR = os.path.abspath(os.path.dirname(__file__))
BASE_DIR = os.path.dirname(BACKEND_DIR)

load_dotenv(os.path.join(BASE_DIR, ".env"))
load_dotenv()

# ----------------------------
# Database configuration
# ----------------------------
# Default: SQLite db stored under backend/database/database.db
database_dir = os.path.join(BACKEND_DIR, "database")
default_sqlite_path = os.path.join(database_dir, "database.db")
default_sqlite_url = f"sqlite:///{default_sqlite_path}"

# Allow override (e.g. postgres) via env var
DB_URL = os.getenv("DATABASE_URL", default_sqlite_url)

# Ensure SQLite directory exists when using our default path (or any local sqlite file path)
if DB_URL.startswith("sqlite:///"):
    sqlite_path = DB_URL[len("sqlite:///") :]
    # If it's an absolute/relative file path, ensure its parent directory exists.
    sqlite_parent = os.path.dirname(sqlite_path)
    if sqlite_parent:
        os.makedirs(sqlite_parent, exist_ok=True)


def get_database_url() -> str:
    return DB_URL


# ----------------------------
# Other configs
# ----------------------------
DEBUG = os.getenv("DEBUG", "True") == "True"

# Flask uses SECRET_KEY; jwt_helper falls back to this when JWT_SECRET_KEY isn't set.
SECRET_KEY = os.getenv("SECRET_KEY", "notesync-secret-key")

# Optional separate JWT secret (jwt_helper primarily reads env var `JWT_SECRET_KEY`)
JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "dev-secret-key-change-in-production")

# GitHub OAuth (auth_routes reads env vars directly, but keeping these here is harmless)
GITHUB_CLIENT_ID = os.getenv("GITHUB_CLIENT_ID", "")
GITHUB_CLIENT_SECRET = os.getenv("GITHUB_CLIENT_SECRET", "")


class Config:
    # Database
    SQLALCHEMY_DATABASE_URI = DB_URL
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # Flask / JWT
    DEBUG = DEBUG
    SECRET_KEY = SECRET_KEY
    JWT_SECRET_KEY = JWT_SECRET_KEY

    # Uploads
    UPLOAD_FOLDER = os.getenv("UPLOAD_FOLDER", os.path.join(BACKEND_DIR, "uploads"))

    # GitHub OAuth
    GITHUB_CLIENT_ID = GITHUB_CLIENT_ID
    GITHUB_CLIENT_SECRET = GITHUB_CLIENT_SECRET
