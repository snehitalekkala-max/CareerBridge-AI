
from datetime import date

from flask import Blueprint, request, jsonify
from flask_jwt_extended import get_jwt_identity

from sqlalchemy import or_
from sqlalchemy.exc import IntegrityError

from app.extensions import db
from app.models.job import Job
from app.models.employer import Employer
from app.models.application import Application
from app.utils.decorators import user_required


user_jobs_bp = Blueprint(
    "user_jobs",
    __name__,
    url_prefix="/api/user"
)


# Retrieve available and approved jobs

def available_jobs():

    return Job.query.join(
        Employer,
        Job.employer_id == Employer.id
    ).filter(
        Job.status == "approved",
        Job.is_active.is_(True),
        Employer.verification_status == "approved",
        Employer.is_active.is_(True),
        or_(
            Job.application_deadline.is_(None),
            Job.application_deadline >= date.today()
        )
    )


# Get all available jobs

@user_jobs_bp.route("/jobs", methods=["GET"])
@user_required
def get_jobs():

    user_id = int(get_jwt_identity())

    search = request.args.get("search", "").strip()
    location = request.args.get("location", "").strip()
    job_type = request.args.get("job_type", "").strip()
    work_mode = request.args.get("work_mode", "").strip()

    query = available_jobs()

    if search:

        query = query.filter(
            or_(
                Job.title.ilike(f"%{search}%"),
                Employer.company_name.ilike(f"%{search}%"),
                Job.required_skills.ilike(f"%{search}%"),
                Job.description.ilike(f"%{search}%")
            )
        )

    if location:

        query = query.filter(
            Job.location.ilike(f"%{location}%")
        )

    if job_type and job_type != "all":

        query = query.filter(
            Job.job_type.ilike(job_type)
        )

    if work_mode and work_mode != "all":

        query = query.filter(
            Job.work_mode.ilike(work_mode)
        )

    jobs = query.order_by(
        Job.created_at.desc()
    ).all()

    applications = Application.query.filter_by(
        user_id=user_id
    ).all()

    applied_job_ids = {
        application.job_id
        for application in applications
    }

    results = []

    for job in jobs:

        job_data = job.to_dict()

        job_data["already_applied"] = (
            job.id in applied_job_ids
        )

        results.append(job_data)

    return jsonify({
        "jobs": results,
        "total": len(results),
        "available_jobs": available_jobs().count()
    }), 200


# Get complete job details

@user_jobs_bp.route("/jobs/<int:job_id>", methods=["GET"])
@user_required
def get_job_details(job_id):

    user_id = int(get_jwt_identity())

    job = available_jobs().filter(
        Job.id == job_id
    ).first()

    if not job:

        return jsonify({
            "message": "Job is unavailable or no longer accepting applications."
        }), 404

    application = Application.query.filter_by(
        user_id=user_id,
        job_id=job_id
    ).first()

    job_data = job.to_dict()

    job_data["already_applied"] = bool(application)

    job_data["application_status"] = (
        application.status
        if application else None
    )

    return jsonify({
        "job": job_data
    }), 200


# Apply for a job

@user_jobs_bp.route("/jobs/<int:job_id>/apply", methods=["POST"])
@user_required
def apply_for_job(job_id):

    user_id = int(get_jwt_identity())

    job = available_jobs().filter(
        Job.id == job_id
    ).first()

    if not job:

        return jsonify({
            "message": "This job is no longer accepting applications."
        }), 404

    existing_application = Application.query.filter_by(
        user_id=user_id,
        job_id=job_id
    ).first()

    if existing_application:

        return jsonify({
            "message": "You have already applied for this job."
        }), 409

    data = request.get_json(silent=True)

    if not isinstance(data, dict):

        return jsonify({
            "message": "Invalid application data."
        }), 400

    cover_letter = data.get("cover_letter", "")

    if not isinstance(cover_letter, str):

        return jsonify({
            "message": "Invalid cover letter."
        }), 400

    cover_letter = cover_letter.strip()

    if len(cover_letter) > 3000:

        return jsonify({
            "message": "Cover letter must not exceed 3000 characters."
        }), 400

    application = Application(
        user_id=user_id,
        job_id=job_id,
        cover_letter=cover_letter,
        status="pending"
    )

    try:

        db.session.add(application)
        db.session.commit()

    except IntegrityError:

        db.session.rollback()

        return jsonify({
            "message": "Unable to submit application. It may already exist."
        }), 409

    except Exception:

        db.session.rollback()

        return jsonify({
            "message": "Unable to submit application."
        }), 500

    return jsonify({
        "message": "Job application submitted successfully.",
        "application": application.to_dict()
    }), 201
