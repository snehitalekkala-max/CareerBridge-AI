
from flask import Blueprint, request, jsonify

from flask_jwt_extended import get_jwt_identity

from sqlalchemy import or_

from app.extensions import db
from app.models.application import Application
from app.models.job import Job
from app.models.employer import Employer
from app.utils.decorators import user_required


user_applications_bp = Blueprint(
    "user_applications",
    __name__,
    url_prefix="/api/user"
)


# Format application information

def format_application(application):

    job = application.job

    employer = job.employer if job else None

    return {
        "id": application.id,
        "job_id": application.job_id,

        "job_title": (
            job.title if job else None
        ),

        "company_name": (
            employer.company_name
            if employer else None
        ),

        "location": (
            job.location if job else None
        ),

        "job_type": (
            job.job_type if job else None
        ),

        "work_mode": (
            job.work_mode if job else None
        ),

        "salary": (
            job.salary if job else None
        ),

        "required_skills": (
            job.required_skills if job else None
        ),

        "status": application.status,

        "cover_letter": application.cover_letter,

        "remarks": application.remarks,

        "applied_at": (
            application.applied_at.isoformat()
            if application.applied_at else None
        ),

        "updated_at": (
            application.updated_at.isoformat()
            if application.updated_at else None
        )
    }


# Get application statistics

def get_application_statistics(user_id):

    query = Application.query.filter_by(
        user_id=user_id
    )

    total = query.count()

    pending = query.filter_by(
        status="pending"
    ).count()

    shortlisted = query.filter_by(
        status="shortlisted"
    ).count()

    selected = query.filter_by(
        status="selected"
    ).count()

    rejected = query.filter_by(
        status="rejected"
    ).count()

    selection_rate = (
        round((selected / total) * 100, 2)
        if total else 0
    )

    return {
        "total": total,
        "pending": pending,
        "shortlisted": shortlisted,
        "selected": selected,
        "rejected": rejected,
        "selection_rate": selection_rate
    }


# Get all applications belonging to logged-in user

@user_applications_bp.route(
    "/applications",
    methods=["GET"]
)
@user_required
def get_my_applications():

    user_id = int(get_jwt_identity())

    search = request.args.get(
        "search", ""
    ).strip()

    status = request.args.get(
        "status", "all"
    ).strip().lower()

    allowed_statuses = [
        "all",
        "pending",
        "shortlisted",
        "selected",
        "rejected"
    ]

    if status not in allowed_statuses:

        return jsonify({
            "message": "Invalid application status."
        }), 400

    query = Application.query.filter(
        Application.user_id == user_id
    )

    if search:

        query = query.join(
            Job,
            Application.job_id == Job.id
        ).join(
            Employer,
            Job.employer_id == Employer.id
        ).filter(
            or_(
                Job.title.ilike(f"%{search}%"),
                Employer.company_name.ilike(
                    f"%{search}%"
                ),
                Job.location.ilike(f"%{search}%"),
                Job.required_skills.ilike(
                    f"%{search}%"
                )
            )
        )

    if status != "all":

        query = query.filter(
            Application.status == status
        )

    applications = query.order_by(
        Application.applied_at.desc()
    ).all()

    return jsonify({

        "applications": [
            format_application(application)
            for application in applications
        ],

        "total": len(applications),

        "statistics": get_application_statistics(
            user_id
        )

    }), 200


# Get individual application details

@user_applications_bp.route(
    "/applications/<int:application_id>",
    methods=["GET"]
)
@user_required
def get_application_details(application_id):

    user_id = int(get_jwt_identity())

    application = Application.query.filter_by(
        id=application_id,
        user_id=user_id
    ).first()

    if not application:

        return jsonify({
            "message": "Application not found."
        }), 404

    application_data = format_application(
        application
    )

    job = application.job

    application_data["job_description"] = (
        job.description if job else None
    )

    application_data["qualification"] = (
        job.qualification if job else None
    )

    application_data["experience"] = (
        job.experience if job else None
    )

    application_data["accessibility_facilities"] = (
        job.accessibility_facilities
        if job else None
    )

    application_data["accommodations"] = (
        job.accommodations if job else None
    )

    return jsonify({
        "application": application_data
    }), 200
