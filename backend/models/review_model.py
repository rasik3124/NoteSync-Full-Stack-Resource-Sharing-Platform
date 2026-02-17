from datetime import datetime

# Keep Flask-SQLAlchemy as the default (matches other models), but allow a
# plain-SQLAlchemy fallback without breaking imports/relationships.
try:
    from . import db as _fs_db  # Flask-SQLAlchemy instance from models/__init__.py
except Exception:  # pragma: no cover
    _fs_db = None


if _fs_db is not None and hasattr(_fs_db, "Model") and hasattr(_fs_db, "Column"):
    db = _fs_db

    class Review(db.Model):
        __tablename__ = "reviews"

        id = db.Column(db.Integer, primary_key=True)

        resource_id = db.Column(
            db.Integer,
            db.ForeignKey("resources.id"),
            nullable=False,
        )

        user_id = db.Column(
            db.Integer,
            db.ForeignKey("users.id"),
            nullable=False,
        )

        rating = db.Column(db.Integer, nullable=False)
        comment = db.Column(db.Text, nullable=True)
        created_at = db.Column(db.DateTime, default=datetime.utcnow)

        __table_args__ = (
            db.UniqueConstraint(
                "resource_id",
                "user_id",
                name="unique_user_review",
            ),
        )

else:
    from sqlalchemy import Column, DateTime, ForeignKey, Integer, Text, UniqueConstraint
    from sqlalchemy.orm import backref, relationship
    from .db import Base

    class Review(Base):
        __tablename__ = "reviews"

        id = Column(Integer, primary_key=True)
        resource_id = Column(Integer, ForeignKey("resources.id"), nullable=False)
        user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
        rating = Column(Integer, nullable=False)
        comment = Column(Text, nullable=True)
        created_at = Column(DateTime, default=datetime.utcnow)

        __table_args__ = (
            UniqueConstraint("resource_id", "user_id", name="unique_user_review"),
        )

        # Use backrefs to avoid requiring `back_populates` changes elsewhere.
        resource = relationship("Resource", backref=backref("reviews", lazy=True))
        reviewer = relationship("User", backref=backref("reviews", lazy=True))
