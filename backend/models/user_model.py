"""
User model.

This backend runs on Flask-SQLAlchemy (`db.Model`) by default (see `backend/models/__init__.py`),
but we also provide an optional plain-SQLAlchemy fallback (shared `Base` in `backend/models/db.py`)
so code can "coexist" without duplicate/conflicting model definitions.
"""

from __future__ import annotations

from datetime import datetime

try:
    # Flask-SQLAlchemy instance from models/__init__.py
    from . import db as _fs_db
except Exception:  # pragma: no cover
    _fs_db = None


def _user_to_dict(self):
    return {
        "id": self.id,
        "github_id": getattr(self, "github_id", None),
        "name": self.name,
        "email": self.email,
        "college": self.college,
        "branch": self.branch,
        "semester": self.semester,
        "profile_pic": self.profile_pic,
        "bio": self.bio,
        "points": self.points,
        "created_at": self.created_at.isoformat() if self.created_at else None,
    }


def _user_repr(self):
    return f"<User {self.email}>"


if _fs_db is not None and hasattr(_fs_db, "Model") and hasattr(_fs_db, "Column"):
    # Flask-SQLAlchemy style (this is what the app uses today)
    db = _fs_db

    class User(db.Model):
        __tablename__ = "users"

        id = db.Column(db.Integer, primary_key=True)
        github_id = db.Column(db.String(100), unique=True, nullable=True)

        name = db.Column(db.String(100), nullable=False)
        email = db.Column(db.String(120), unique=True, nullable=False)

        # Optional to support GitHub-only accounts / minimal registration flow.
        password_hash = db.Column(db.String(255), nullable=True)

        college = db.Column(db.String(150), nullable=False)
        branch = db.Column(db.String(100), nullable=True)
        semester = db.Column(db.String(20), nullable=True)

        bio = db.Column(db.Text, nullable=True)
        profile_pic = db.Column(db.String(500), nullable=True)

        points = db.Column(db.Integer, default=0)
        created_at = db.Column(db.DateTime, default=datetime.utcnow)

        # Relationships (other models rely on these backrefs)
        resources = db.relationship(
            "Resource",
            backref="uploader",
            lazy=True,
            cascade="all, delete",
        )

        reviews = db.relationship(
            "Review",
            backref="reviewer",
            lazy=True,
            cascade="all, delete",
        )

        to_dict = _user_to_dict
        __repr__ = _user_repr

else:
    # Plain SQLAlchemy fallback
    from sqlalchemy import Column, DateTime, Integer, String, Text
    from sqlalchemy.orm import backref, relationship

    from .db import Base

    class User(Base):
        __tablename__ = "users"

        id = Column(Integer, primary_key=True)
        github_id = Column(String(100), unique=True, nullable=True)

        name = Column(String(100), nullable=False)
        email = Column(String(120), unique=True, nullable=False)
        password_hash = Column(String(255), nullable=True)

        college = Column(String(150), nullable=False)
        branch = Column(String(100), nullable=True)
        semester = Column(String(20), nullable=True)

        bio = Column(Text, nullable=True)
        profile_pic = Column(String(500), nullable=True)

        points = Column(Integer, default=0)
        created_at = Column(DateTime, default=datetime.utcnow)

        # Define uploader relationship here (Resource fallback does not define it).
        resources = relationship(
            "Resource",
            backref=backref("uploader", lazy=True),
            cascade="all, delete-orphan",
        )

        # Note: `Review` fallback already defines `reviewer = relationship("User", ...)`
        # which creates `User.reviews` via backref, so we intentionally don't redefine it here.

        to_dict = _user_to_dict
        __repr__ = _user_repr
