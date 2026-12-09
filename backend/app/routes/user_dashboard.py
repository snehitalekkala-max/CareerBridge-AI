
from datetime import date

from flask import Blueprint, jsonify
from flask_jwt_extended import get_jwt_identity
from sqlalchemy import or_

from app.extensions import db
from app.models.user import User
from app.models.job import Job
from app.models.employer import Employer
from app.models.application import Application
from app.utils.decorators import user_required


user_dashboard_bp = Blueprint(
    "user_dashboard",
    __name__,
    url_prefix="/api/user"
)


@user_dashboard_bp.route("/dashboard", methods=["GET"])
@user_required
def get_user_dashboard():

    user_id = int(get_jwt_identity())

    user = db.session.get(User, user_id)

    # Available jobs from verified employers

    available_jobs_query = (
        Job.query
        .join(Employer, Job.employer_id == Employer.id)
        .filter(
            Job.status == "approved",
            Job.is_active.is_(True),
            Employer.verification_status == "approved",
            Employer.is_active.is_(True),
            or_(
                Job.application_deadline.is_(None),
                Job.application_deadline >= date.today()
            )
        )
    )

    available_jobs = available_jobs_query.count()

    # Applications belonging to the logged-in user

    applications_query = Application.query.filter_by(
        user_id=user_id
    )

    total_applications = applications_query.count()

    pending_applications = applications_query.filter_by(
        status="pending"
    ).count()

    shortlisted_applications = applications_query.filter_by(
        status="shortlisted"
    ).count()

    selected_applications = applications_query.filter_by(
        status="selected"
    ).count()

    rejected_applications = applications_query.filter_by(
        status="rejected"
    ).count()

    # Profile completion

    profile_fields = [
        user.name,
        user.email,
        user.phone,
        user.location,
        user.education,
        user.skills,
        user.experience,
        user.resume_path
    ]

    completed_fields = sum(
        1 for field in profile_fields
        if field and str(field).strip()
    )

    profile_completion = round(
        (completed_fields / len(profile_fields)) * 100
    )

    # Recent available jobs

    recent_jobs = (
        available_jobs_query
        .order_by(Job.created_at.desc())
        .limit(5)
        .all()
    )

    # Recent applications

    recent_applications = (
        applications_query
        .order_by(Application.applied_at.desc())
        .limit(5)
        .all()
    )

    # Return dashboard information

    return jsonify({

        "user": user.to_dict(),

        "statistics": {
            "available_jobs": available_jobs,
            "total_applications": total_applications,
            "pending_applications": pending_applications,
            "shortlisted_applications": shortlisted_applications,
            "selected_applications": selected_applications,
            "rejected_applications": rejected_applications,
            "profile_completion": profile_completion,
            "resume_uploaded": bool(user.resume_path)
        },

        "recent_jobs": [
            job.to_dict()
            for job in recent_jobs
        ],

        "recent_applications": [
            {
                "id": application.id,
                "job_id": application.job_id,
                "job_title": (
                    application.job.title
                    if application.job else None
                ),
                "company_name": (
                    application.job.employer.company_name
                    if application.job and application.job.employer
                    else None
                ),
                "status": application.status,
                "applied_at": (
                    application.applied_at.isoformat()
                    if application.applied_at else None
                )
            }
            for application in recent_applications
        ]

    }), 200
