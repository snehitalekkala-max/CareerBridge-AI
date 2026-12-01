from flask import Flask, jsonify
from flask_cors import CORS

from app.config import Config
from app.extensions import db, jwt


def create_app():

    app = Flask(__name__)

    app.config.from_object(Config)

    CORS(
        app,
        resources={
            r"/api/*": {
                "origins": "http://localhost:5173"
            }
        }
    )

    db.init_app(app)
    jwt.init_app(app)

    from app.models.admin import Admin
    from app.models.user import User
    from app.models.employer import Employer
    from app.models.job import Job
    from app.models.application import Application

    from app.routes.admin import admin_bp
    from app.routes.admin_users import admin_users_bp
    from app.routes.admin_employers import admin_employers_bp
    from app.routes.admin_jobs import admin_jobs_bp
    from app.routes.admin_applications import admin_applications_bp
    from app.routes.admin_reports import admin_reports_bp
    from app.routes.admin_settings import admin_settings_bp
    from app.routes.employer_auth import employer_auth_bp
    from app.routes.employer_dashboard import employer_dashboard_bp
    from app.routes.employer_profile import employer_profile_bp
    from app.routes.employer_jobs import employer_jobs_bp
    from app.routes.employer_applications import (
    employer_applications_bp
    )
    from app.routes.employer_matching import (
    employer_matching_bp
    )
    from app.routes.employer_analytics import employer_analytics_bp

    app.register_blueprint(admin_bp)
    app.register_blueprint(admin_users_bp)
    app.register_blueprint(admin_employers_bp)
    app.register_blueprint(admin_jobs_bp)
    app.register_blueprint(admin_reports_bp)
    app.register_blueprint(admin_applications_bp)
    app.register_blueprint(admin_settings_bp)
    app.register_blueprint(employer_auth_bp)
    app.register_blueprint(employer_dashboard_bp)
    app.register_blueprint(employer_profile_bp)
    app.register_blueprint(employer_jobs_bp)
    app.register_blueprint(employer_applications_bp)
    app.register_blueprint(employer_matching_bp)
    app.register_blueprint(employer_analytics_bp)
    with app.app_context():
        db.create_all()

    @app.route("/")
    def home():

        return jsonify({
            "message": "CareerBridge AI Backend is running"
        })

    return app