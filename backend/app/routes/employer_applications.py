from flask import Blueprint, request, jsonify
from flask_jwt_extended import get_jwt_identity
from sqlalchemy import or_

from app.extensions import db
from app.models.application import Application
from app.models.user import User
from app.models.job import Job
from app.utils.decorators import employer_required


employer_applications_bp = Blueprint(
    "employer_applications",
    __name__,
    url_prefix="/api/employer/applications"
)


# Employer-specific application query

def employer_application_query():

    employer_id = int(get_jwt_identity())

    return Application.query.join(
        Job,
        Application.job_id == Job.id
    ).filter(
        Job.employer_id == employer_id
    )


# Get all applications

@employer_applications_bp.route("", methods=["GET"])
@employer_required
def get_applications():

    search = request.args.get("search", "").strip()

    status = request.args.get("status", "all")

    base_query = employer_application_query()

    query = base_query.join(
        User,
        Application.user_id == User.id
    )

    if search:

        query = query.filter(
            or_(
                User.name.ilike(f"%{search}%"),
                User.skills.ilike(f"%{search}%"),
                Job.title.ilike(f"%{search}%")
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

        "total": base_query.count(),

        "pending": base_query.filter(
            Application.status == "pending"
        ).count(),

        "shortlisted": base_query.filter(
            Application.status == "shortlisted"
        ).count(),

        "selected": base_query.filter(
            Application.status == "selected"
        ).count(),

        "rejected": base_query.filter(
            Application.status == "rejected"
        ).count()

    }), 200


# View individual application

@employer_applications_bp.route(
    "/<int:application_id>",
    methods=["GET"]
)
@employer_required
def get_application(application_id):

    application = employer_application_query().filter(
        Application.id == application_id
    ).first()

    if not application:

        return jsonify({
            "message": "Application not found."
        }), 404

    return jsonify({
        "application": application.to_dict()
    }), 200


# Update recruitment status

@employer_applications_bp.route(
    "/<int:application_id>/status",
    methods=["PATCH"]
)
@employer_required
def update_application_status(application_id):

    application = employer_application_query().filter(
        Application.id == application_id
    ).first()

    if not application:

        return jsonify({
            "message": "Application not found."
        }), 404

    data = request.get_json(silent=True)

    if not isinstance(data, dict):

        return jsonify({
            "message": "Invalid application data."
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
            "message": "Invalid application status."
        }), 400

    if not isinstance(remarks, str):

        return jsonify({
            "message": "Invalid recruitment remarks."
        }), 400

    remarks = remarks.strip()

    if len(remarks) > 1000:

        return jsonify({
            "message": "Remarks cannot exceed 1000 characters."
        }), 400

    if status == "rejected" and not remarks:

        return jsonify({
            "message": "Please provide a rejection reason."
        }), 400

    candidate = db.session.get(
        User,
        application.user_id
    )

    job = db.session.get(
        Job,
        application.job_id
    )

    if status in ["shortlisted", "selected"]:

        if not candidate or not candidate.is_active:

            return jsonify({
                "message": "Candidate account is inactive."
            }), 400

        if not job or job.status != "approved":

            return jsonify({
                "message": "Job must be approved before recruitment."
            }), 400

    # Check available vacancies

    if (
        status == "selected"
        and application.status != "selected"
    ):

        selected_count = Application.query.filter_by(
            job_id=application.job_id,
            status="selected"
        ).count()

        if selected_count >= (job.vacancies or 1):

            return jsonify({
                "message": "All available vacancies have been filled."
            }), 400

    try:

        application.status = status

        application.remarks = remarks

        db.session.commit()

        return jsonify({

            "message": (
                f"Application marked as {status} successfully."
            ),

            "application": application.to_dict()

        }), 200

    except Exception:

        db.session.rollback()

        return jsonify({
            "message": "Unable to update application status."
        }), 500