"""
Plain-SQLAlchemy shared declarative base.

This file exists so the codebase can support both:
- Flask-SQLAlchemy models (used by default via `backend/models/__init__.py`)
- Plain SQLAlchemy declarative models (optional / fallback)

Import `Base` from here in plain SQLAlchemy models:
    from .db import Base
"""

from sqlalchemy.orm import declarative_base

Base = declarative_base()

