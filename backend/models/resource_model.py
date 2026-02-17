from datetime import datetime

# This project currently uses Flask-SQLAlchemy (`db.Model`) in other models.
# To "coexist" with plain SQLAlchemy (Declarative Base) code, we define the model
# against whichever ORM is available at runtime.
try:
    from . import db as _fs_db  # Flask-SQLAlchemy instance from models/__init__.py
except Exception:  # pragma: no cover
    _fs_db = None


if _fs_db is not None and hasattr(_fs_db, "Model") and hasattr(_fs_db, "Column"):
    # Flask-SQLAlchemy style (matches `user_model.py` and `review_model.py`)
    db = _fs_db

    class Resource(db.Model):
        __tablename__ = "resources"

        id = db.Column(db.Integer, primary_key=True)

        title = db.Column(db.String(200), nullable=False)
        subject = db.Column(db.String(100), nullable=False)
        branch = db.Column(db.String(100), nullable=False)
        semester = db.Column(db.String(20), nullable=False)
        year = db.Column(db.String(20), nullable=False)
        resource_type = db.Column(db.String(100), nullable=False)
        description = db.Column(db.Text, nullable=True)
        tags = db.Column(db.String(300), nullable=True)
        privacy = db.Column(db.String(20), default="public")
        college = db.Column(db.String(150), nullable=False)

        file_path = db.Column(db.String(255), nullable=False)
        file_hash = db.Column(db.String(255), unique=True, nullable=False)

        uploader_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)

        downloads = db.Column(db.Integer, default=0)
        rating_avg = db.Column(db.Float, default=0)
        rating_count = db.Column(db.Integer, default=0)

        created_at = db.Column(db.DateTime, default=datetime.utcnow)

        # Keep backref-based relationship to match existing `Review` model.
        reviews = db.relationship(
            "Review",
            backref="resource",
            lazy=True,
            cascade="all, delete",
        )

else:  # Plain SQLAlchemy fallback
    from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String, Text
    from sqlalchemy.orm import backref, declarative_base, relationship

    try:
        # If you later add a shared Base in `backend/models/db.py`, this will pick it up.
        from .db import Base  # type: ignore
    except Exception:  # pragma: no cover
        Base = declarative_base()

    class Resource(Base):
        __tablename__ = "resources"

        id = Column(Integer, primary_key=True)

        title = Column(String(200), nullable=False)
        subject = Column(String(100), nullable=False)
        branch = Column(String(100), nullable=False)
        semester = Column(String(20), nullable=False)
        year = Column(String(20), nullable=False)
        resource_type = Column(String(100), nullable=False)
        description = Column(Text, nullable=True)
        tags = Column(String(300), nullable=True)
        privacy = Column(String(20), default="public")
        college = Column(String(150), nullable=False)

        file_path = Column(String(255), nullable=False)
        file_hash = Column(String(255), unique=True, nullable=False)

        uploader_id = Column(Integer, ForeignKey("users.id"), nullable=False)

        downloads = Column(Integer, default=0)
        rating_avg = Column(Float, default=0)
        rating_count = Column(Integer, default=0)
        created_at = Column(DateTime, default=datetime.utcnow)

        reviews = relationship(
            "Review",
            backref=backref("resource", lazy=True),
            cascade="all, delete-orphan",
        )
