from datetime import datetime
from . import db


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

    uploader_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id"),
        nullable=False
    )

    downloads = db.Column(db.Integer, default=0)
    rating_avg = db.Column(db.Float, default=0)
    rating_count = db.Column(db.Integer, default=0)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    reviews = db.relationship(
        "Review",
        backref="resource",
        lazy=True,
        cascade="all, delete"
    )
