from datetime import datetime, timezone

from flask import Blueprint, jsonify
from flask_jwt_extended import get_jwt_identity
from sqlalchemy import func

from app.extensions import db
from app.models.employer import Employer
from app.models.job import Job
from app.models.application import Application
from app.utils.decorators import employer_required


employer_dashboard_bp = Blueprint(
    "employer_dashboard",
    __name__,
    url_prefix="/api/employer/dashboard"
)


@employer_dashboard_bp.route("", methods=["GET"])
@employer_required
def get_dashboard():

    employer_id = int(get_jwt_identity())

    employer = db.session.get(
        Employer,
        employer_id
    )

    # Only jobs belonging to the logged-in employer

    jobs_query = Job.query.filter_by(
        employer_id=employer_id
    )

    # Only applications belonging to the employer's jobs

    applications_query = Application.query.join(
        Job,
        Application.job_id == Job.id
    ).filter(
        Job.employer_id == employer_id
    )

    total_jobs = jobs_query.count()

    active_jobs = jobs_query.filter_by(
        status="approved",
        is_active=True
    ).count()

    pending_jobs = jobs_query.filter_by(
        status="pending"
    ).count()

    rejected_jobs = jobs_query.filter_by(
        status="rejected"
    ).count()

    total_applications = applications_query.count()

    pending_applications = applications_query.filter(
        Application.status == "pending"
    ).count()

    shortlisted = applications_query.filter(
        Application.status == "shortlisted"
    ).count()

    selected = applications_query.filter(
        Application.status == "selected"
    ).count()

    rejected = applications_query.filter(
        Application.status == "rejected"
    ).count()

    selection_rate = (
        round(selected / total_applications * 100, 2)
        if total_applications > 0 else 0
    )

    # Monthly recruitment activity

    monthly_activity = []

    now = datetime.now(timezone.utc)

    for offset in range(5, -1, -1):

        month_index = (
            now.year * 12 + now.month - 1 - offset
        )

        year, month = divmod(month_index, 12)

        start = datetime(year, month + 1, 1)

        next_year, next_month = divmod(
            month_index + 1,
            12
        )

        end = datetime(
            next_year,
            next_month + 1,
            1
        )

        monthly_activity.append({

            "month": start.strftime("%b %Y"),

            "jobs": jobs_query.filter(
                Job.created_at >= start,
                Job.created_at < end
            ).count(),

            "applications": applications_query.filter(
                Application.applied_at >= start,
                Application.applied_at < end
            ).count(),

            "selected": applications_query.filter(
                Application.applied_at >= start,
                Application.applied_at < end,
                Application.status == "selected"
            ).count()

        })

    # Recent applications

    recent_applications = applications_query.order_by(
        Application.applied_at.desc()
    ).limit(5).all()

    # Recent job postings

    recent_jobs = jobs_query.order_by(
        Job.created_at.desc()
    ).limit(5).all()

    return jsonify({

        "employer": employer.to_dict(),

        "summary": {

            "total_jobs": total_jobs,
            "active_jobs": active_jobs,
            "pending_jobs": pending_jobs,
            "rejected_jobs": rejected_jobs,

            "total_applications": total_applications,
            "pending_applications": pending_applications,
            "shortlisted": shortlisted,
            "selected": selected,
            "rejected": rejected,
            "selection_rate": selection_rate

        },

        "monthly_activity": monthly_activity,

        "application_status": [

            {
                "name": "Pending",
                "value": pending_applications
            },
            {
                "name": "Shortlisted",
                "value": shortlisted
            },
            {
                "name": "Selected",
                "value": selected
            },
            {
                "name": "Rejected",
                "value": rejected
            }

        ],

        "recent_applications": [

            {
                "id": application.id,
                "candidate_name": application.user.name,
                "job_title": application.job.title,
                "status": application.status,
                "applied_at": (
                    application.applied_at.isoformat()
                )
            }

            for application in recent_applications

        ],

        "recent_jobs": [

            {
                "id": job.id,
                "title": job.title,
                "location": job.location,
                "status": job.status,
                "is_active": job.is_active,
                "created_at": job.created_at.isoformat()
            }

            for job in recent_jobs

        ],

        "generated_at": now.isoformat()

    }), 200