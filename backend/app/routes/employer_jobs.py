from datetime import date

from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity

from app.extensions import db
from app.models.job import Job
from app.utils.decorators import employer_required
from sqlalchemy import or_


employer_jobs_bp = Blueprint(
    "employer_jobs",
    __name__,
    url_prefix="/api/employer/jobs"
)


@employer_jobs_bp.route("", methods=["POST"])
@employer_required
def create_job():

    employer_id = int(get_jwt_identity())

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "message": "Invalid job data."
        }), 400

    fields = {
        "title": 150,
        "description": 10000,
        "location": 150,
        "job_type": 50,
        "work_mode": 50,
        "salary": 100,
        "required_skills": 5000,
        "qualification": 200,
        "experience": 100,
        "accessibility_facilities": 5000,
        "accommodations": 5000
    }

    required_fields = [
        "title",
        "description",
        "location",
        "job_type",
        "work_mode",
        "required_skills"
    ]

    job_data = {}

    for field, max_length in fields.items():

        value = data.get(field, "")

        if not isinstance(value, str):
            return jsonify({
                "message": f"Invalid value for {field}."
            }), 400

        value = value.strip()

        if field in required_fields and not value:
            return jsonify({
                "message": (
                    f"{field.replace('_', ' ').title()} "
                    "is required."
                )
            }), 400

        if len(value) > max_length:
            return jsonify({
                "message": (
                    f"{field.replace('_', ' ').title()} "
                    f"must not exceed {max_length} characters."
                )
            }), 400

        job_data[field] = value

    allowed_job_types = [
        "Full-time",
        "Part-time",
        "Internship",
        "Contract",
        "Freelance"
    ]

    allowed_work_modes = [
        "Remote",
        "Hybrid",
        "On-site"
    ]

    if job_data["job_type"] not in allowed_job_types:
        return jsonify({
            "message": "Invalid job type."
        }), 400

    if job_data["work_mode"] not in allowed_work_modes:
        return jsonify({
            "message": "Invalid work mode."
        }), 400

    vacancies = data.get("vacancies", 1)

    if (
        type(vacancies) is not int
        or vacancies < 1
        or vacancies > 10000
    ):
        return jsonify({
            "message": "Vacancies must be between 1 and 10000."
        }), 400

    deadline = data.get("application_deadline")

    application_deadline = None

    if deadline:

        try:
            application_deadline = date.fromisoformat(
                deadline
            )

        except (ValueError, TypeError):
            return jsonify({
                "message": "Invalid application deadline."
            }), 400

        if application_deadline < date.today():
            return jsonify({
                "message": "Application deadline cannot be in the past."
            }), 400

    try:

        job = Job(
            employer_id=employer_id,
            **job_data,
            vacancies=vacancies,
            application_deadline=application_deadline,
            status="pending",
            is_active=True
        )

        db.session.add(job)
        db.session.commit()

        return jsonify({

            "message": (
                "Job submitted successfully. "
                "Awaiting administrator approval."
            ),

            "job": job.to_dict()

        }), 201

    except Exception:

        db.session.rollback()

        return jsonify({
            "message": "Unable to create job posting."
        }), 500
@employer_jobs_bp.route("", methods=["GET"])
@employer_required
def get_employer_jobs():

    employer_id = int(get_jwt_identity())

    search = request.args.get("search", "").strip()

    status = request.args.get("status", "all")

    listing = request.args.get("listing", "all")

    base_query = Job.query.filter_by(
        employer_id=employer_id
    )

    query = base_query

    if search:

        query = query.filter(
            or_(
                Job.title.ilike(f"%{search}%"),
                Job.location.ilike(f"%{search}%"),
                Job.required_skills.ilike(f"%{search}%")
            )
        )

    if status in ["pending", "approved", "rejected"]:

        query = query.filter_by(status=status)

    if listing == "open":

        query = query.filter_by(is_active=True)

    elif listing == "closed":

        query = query.filter_by(is_active=False)

    jobs = query.order_by(
        Job.created_at.desc()
    ).all()

    return jsonify({

        "jobs": [
            job.to_dict() for job in jobs
        ],

        "total": base_query.count(),

        "approved": base_query.filter_by(
            status="approved"
        ).count(),

        "pending": base_query.filter_by(
            status="pending"
        ).count(),

        "rejected": base_query.filter_by(
            status="rejected"
        ).count(),

        "active": base_query.filter_by(
            status="approved",
            is_active=True
        ).count(),

        "closed": base_query.filter_by(
            is_active=False
        ).count()

    }), 200

@employer_jobs_bp.route(
    "/<int:job_id>",
    methods=["GET"]
)
@employer_required
def get_job_details(job_id):

    employer_id = int(get_jwt_identity())

    job = Job.query.filter_by(
        id=job_id,
        employer_id=employer_id
    ).first()

    if not job:

        return jsonify({
            "message": "Job not found."
        }), 404

    return jsonify({
        "job": job.to_dict()
    }), 200
@employer_jobs_bp.route(
    "/<int:job_id>",
    methods=["PUT"]
)
@employer_required
def update_job(job_id):

    employer_id = int(get_jwt_identity())

    job = Job.query.filter_by(
        id=job_id,
        employer_id=employer_id
    ).first()

    if not job:

        return jsonify({
            "message": "Job not found."
        }), 404

    data = request.get_json(silent=True)

    if not isinstance(data, dict):

        return jsonify({
            "message": "Invalid job data."
        }), 400

    fields = {
        "title": 150,
        "description": 10000,
        "location": 150,
        "job_type": 50,
        "work_mode": 50,
        "salary": 100,
        "required_skills": 5000,
        "qualification": 200,
        "experience": 100,
        "accessibility_facilities": 5000,
        "accommodations": 5000
    }

    required_fields = [
        "title",
        "description",
        "location",
        "job_type",
        "work_mode",
        "required_skills"
    ]

    updated_data = {}

    for field, max_length in fields.items():

        value = data.get(
            field,
            getattr(job, field) or ""
        )

        if not isinstance(value, str):

            return jsonify({
                "message": f"Invalid value for {field}."
            }), 400

        value = value.strip()

        if field in required_fields and not value:

            return jsonify({
                "message": (
                    f"{field.replace('_', ' ').title()} "
                    "is required."
                )
            }), 400

        if len(value) > max_length:

            return jsonify({
                "message": (
                    f"{field.replace('_', ' ').title()} "
                    f"must not exceed {max_length} characters."
                )
            }), 400

        updated_data[field] = value

    if updated_data["job_type"] not in [
        "Full-time",
        "Part-time",
        "Internship",
        "Contract",
        "Freelance"
    ]:

        return jsonify({
            "message": "Invalid job type."
        }), 400

    if updated_data["work_mode"] not in [
        "Remote",
        "Hybrid",
        "On-site"
    ]:

        return jsonify({
            "message": "Invalid work mode."
        }), 400

    vacancies = data.get(
        "vacancies",
        job.vacancies
    )

    if (
        type(vacancies) is not int
        or vacancies < 1
        or vacancies > 10000
    ):

        return jsonify({
            "message": "Vacancies must be between 1 and 10000."
        }), 400

    deadline = data.get(
        "application_deadline",
        job.application_deadline.isoformat()
        if job.application_deadline else ""
    )

    application_deadline = None

    if deadline:

        try:

            application_deadline = date.fromisoformat(
                deadline
            )

        except (ValueError, TypeError):

            return jsonify({
                "message": "Invalid application deadline."
            }), 400

        if application_deadline < date.today():

            return jsonify({
                "message": "Application deadline cannot be in the past."
            }), 400

    try:

        for field, value in updated_data.items():

            setattr(job, field, value)

        job.vacancies = vacancies

        job.application_deadline = application_deadline

        # Modified jobs require administrator approval

        job.status = "pending"

        job.rejection_reason = None

        db.session.commit()

        return jsonify({

            "message": (
                "Job updated successfully. "
                "Submitted for administrator approval."
            ),

            "job": job.to_dict()

        }), 200

    except Exception:

        db.session.rollback()

        return jsonify({
            "message": "Unable to update job."
        }), 500
@employer_jobs_bp.route(
    "/<int:job_id>/listing",
    methods=["PATCH"]
)
@employer_required
def update_job_listing(job_id):

    employer_id = int(get_jwt_identity())

    job = Job.query.filter_by(
        id=job_id,
        employer_id=employer_id
    ).first()

    if not job:

        return jsonify({
            "message": "Job not found."
        }), 404

    data = request.get_json(silent=True)

    if (
        not isinstance(data, dict)
        or type(data.get("is_active")) is not bool
    ):

        return jsonify({
            "message": "Invalid listing status."
        }), 400

    is_active = data["is_active"]

    if is_active:

        if job.status != "approved":

            return jsonify({
                "message": (
                    "Only approved jobs can be reopened."
                )
            }), 400

        if (
            job.application_deadline
            and job.application_deadline < date.today()
        ):

            return jsonify({
                "message": (
                    "Update the expired application deadline "
                    "before reopening this job."
                )
            }), 400

    try:

        job.is_active = is_active

        db.session.commit()

        return jsonify({

            "message": (
                "Job reopened successfully."
                if is_active
                else "Job closed successfully."
            ),

            "job": job.to_dict()

        }), 200

    except Exception:

        db.session.rollback()

        return jsonify({
            "message": "Unable to update listing status."
        }), 500