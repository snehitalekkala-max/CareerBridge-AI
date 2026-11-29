from flask import Blueprint, request, jsonify
from sqlalchemy import or_

from app.extensions import db
from app.models.application import Application
from app.models.user import User
from app.models.job import Job
from app.models.employer import Employer
from app.utils.decorators import admin_required


admin_applications_bp = Blueprint(
    "admin_applications",
    __name__,
    url_prefix="/api/admin/applications"
)


# Get all applications

@admin_applications_bp.route("", methods=["GET"])
@admin_required
def get_applications():

    search = request.args.get("search", "").strip()
    status = request.args.get("status", "all")

    query = (
        Application.query
        .join(User, Application.user_id == User.id)
        .join(Job, Application.job_id == Job.id)
        .join(Employer, Job.employer_id == Employer.id)
    )

    if search:

        query = query.filter(
            or_(
                User.name.ilike(f"%{search}%"),
                User.email.ilike(f"%{search}%"),
                Job.title.ilike(f"%{search}%"),
                Employer.company_name.ilike(f"%{search}%")
            )
        )

    if status in [
        "pending",
        "shortlisted",
        "selected",
        "rejected"
    ]:

        query = query.filter(
            Application.status == status
        )

    applications = query.order_by(
        Application.applied_at.desc()
    ).all()

    return jsonify({
        "applications": [
            application.to_dict()
            for application in applications
        ],

        "total": Application.query.count(),

        "pending": Application.query.filter_by(
            status="pending"
        ).count(),

        "shortlisted": Application.query.filter_by(
            status="shortlisted"
        ).count(),

        "selected": Application.query.filter_by(
            status="selected"
        ).count(),

        "rejected": Application.query.filter_by(
            status="rejected"
        ).count()

    }), 200


# Get individual application

@admin_applications_bp.route(
    "/<int:application_id>",
    methods=["GET"]
)
@admin_required
def get_application(application_id):

    application = db.session.get(
        Application,
        application_id
    )

    if not application:

        return jsonify({
            "message": "Application not found"
        }), 404

    return jsonify({
        "application": application.to_dict()
    }), 200


# Update application status

@admin_applications_bp.route(
    "/<int:application_id>/status",
    methods=["PATCH"]
)
@admin_required
def update_application_status(application_id):

    application = db.session.get(
        Application,
        application_id
    )

    if not application:

        return jsonify({
            "message": "Application not found"
        }), 404

    data = request.get_json(silent=True)

    if not isinstance(data, dict):

        return jsonify({
            "message": "Invalid request"
        }), 400

    status = data.get("status")
    remarks = data.get("remarks", "")

    allowed_statuses = [
        "pending",
        "shortlisted",
        "selected",
        "rejected"
    ]

    if status not in allowed_statuses:

        return jsonify({
            "message": "Invalid application status"
        }), 400

    if (
        not isinstance(remarks, str)
        or len(remarks.strip()) > 1000
    ):

        return jsonify({
            "message": "Invalid remarks"
        }), 400

    if status == "rejected" and not remarks.strip():

        return jsonify({
            "message": "Rejection reason is required"
        }), 400

    if status in ["shortlisted", "selected"]:

        if not application.user or not application.user.is_active:

            return jsonify({
                "message": "Candidate account is inactive"
            }), 400

        job = application.job
        employer = job.employer if job else None

        if (
            not job
            or job.status != "approved"
            or not employer
            or not employer.is_active
            or employer.verification_status != "approved"
        ):

            return jsonify({
                "message": "Job and employer must be approved"
            }), 400

    application.status = status
    application.remarks = remarks.strip() or None

    db.session.commit()

    return jsonify({
        "message": "Application status updated successfully",
        "application": application.to_dict()
    }), 200