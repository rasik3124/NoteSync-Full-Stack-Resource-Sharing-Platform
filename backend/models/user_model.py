# User model
from datetime import datetime
from . import db


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)

    name = db.Column(db.String(100), nullable=False)

    email = db.Column(db.String(120), unique=True, nullable=False)

    password_hash = db.Column(db.String(255), nullable=False)

    college = db.Column(db.String(150), nullable=False)

    branch = db.Column(db.String(100), nullable=False)

    semester = db.Column(db.String(20), nullable=False)

    bio = db.Column(db.Text, nullable=True)

    profile_pic = db.Column(db.String(255), nullable=True)

    points = db.Column(db.Integer, default=0)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    resources = db.relationship(
        "Resource",
        backref="uploader",
        lazy=True,
        cascade="all, delete"
    )

    reviews = db.relationship(
        "Review",
        backref="reviewer",
        lazy=True,
        cascade="all, delete"
    )
