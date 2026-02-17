import os
from flask import Flask, send_from_directory
from flask_cors import CORS

# DB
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


def create_app():
    app = Flask(__name__)

    # ----------------------------
    # BASIC CONFIG
    # ----------------------------

    BASE_DIR = os.path.abspath(os.path.dirname(__file__))

    app.config["SQLALCHEMY_DATABASE_URI"] = \
        f"sqlite:///{os.path.join(BASE_DIR, 'database', 'database.db')}"

    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    app.config["UPLOAD_FOLDER"] = os.path.join(BASE_DIR, "uploads")

    app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "hackathon-secret")

    # Ensure uploads folder exists
    os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

    # ----------------------------
    # CORS CONFIGURATION (UPDATED)
    # ----------------------------

    CORS(
        app,
        resources={r"/*": {"origins": "http://localhost:5173"}},
        supports_credentials=True,
        allow_headers=["Content-Type", "Authorization"],
        methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"]
    )

    # ----------------------------
    # INIT DB
    # ----------------------------

    db.init_app(app)

    with app.app_context():
        db.create_all()

    # ----------------------------
    # REGISTER BLUEPRINTS
    # ----------------------------

    app.register_blueprint(auth_bp, url_prefix="/auth")
    app.register_blueprint(upload_bp)
    app.register_blueprint(resource_bp)
    app.register_blueprint(analytics_bp)
    app.register_blueprint(admin_bp)

    # ----------------------------
    # STATIC FILE SERVING (Uploads)
    # ----------------------------

    @app.route("/uploads/<path:filename>")
    def serve_uploaded_file(filename):
        return send_from_directory(app.config["UPLOAD_FOLDER"], filename)

    return app


# ----------------------------
# RUN SERVER
# ----------------------------

if __name__ == "__main__":
    app = create_app()
    app.run(debug=True)
