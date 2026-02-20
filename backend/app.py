import os
from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS

from config import Config
from models import db

# Import models so SQLAlchemy registers them
from models.user_model import User
from models.resource_model import Resource
from models.review_model import Review
from models.review_request_model import ReviewRequest

# Import blueprints
from routes.auth_routes import auth_bp
from routes.upload_routes import upload_bp
from routes.resource_routes import resource_bp
from routes.analytics_routes import analytics_bp
from routes.admin_routes import admin_bp


def _upgrade_users_add_github_id():
    """Add github_id column to users table if missing (for OAuth support)."""
    from sqlalchemy import text

    conn = db.engine.connect()
    try:
        if conn.dialect.name == "sqlite":
            # Check if column exists by inspecting table info
            result = conn.execute(text("PRAGMA table_info(users)"))
            columns = [row[1] for row in result.fetchall()]
            if "github_id" not in columns:
                conn.execute(text("ALTER TABLE users ADD COLUMN github_id VARCHAR(100)"))
                conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Ensure upload folder exists
    os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

    # ------------------------
    # CORS (Frontend Connection)
    # ------------------------
    CORS(
        app,
        resources={r"/*": {"origins": "http://localhost:5173"}},
        supports_credentials=True
    )

    # ------------------------
    # DB INIT
    # ------------------------
    db.init_app(app)

    with app.app_context():
        db.create_all()
        # Add github_id column if missing (existing DBs created before OAuth support)
        _upgrade_users_add_github_id()

    # ------------------------
    # REGISTER BLUEPRINTS
    # ------------------------
    app.register_blueprint(auth_bp, url_prefix="/auth")
    app.register_blueprint(upload_bp)
    app.register_blueprint(resource_bp)
    app.register_blueprint(analytics_bp)
    app.register_blueprint(admin_bp)

    # ------------------------
    # HEALTH CHECK
    # ------------------------
    @app.route("/health")
    def health():
        return jsonify({"status": "NoteSync backend running"}), 200

    # ------------------------
    # SERVE UPLOADED FILES
    # ------------------------
    @app.route("/uploads/<path:filename>")
    def serve_uploaded_file(filename):
        return send_from_directory(app.config["UPLOAD_FOLDER"], filename)

    return app


if __name__ == "__main__":
    app = create_app()
    app.run(host="0.0.0.0", port=5000, debug=True)
