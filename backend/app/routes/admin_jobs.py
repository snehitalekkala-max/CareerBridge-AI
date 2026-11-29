from flask import Blueprint, request, jsonify
from sqlalchemy import or_

from app.extensions import db
from app.models.job import Job
from app.models.employer import Employer
from app.utils.decorators import admin_required


admin_jobs_bp = Blueprint(
    "admin_jobs",
    __name__,
    url_prefix="/api/admin/jobs"
)


# Get all jobs

@admin_jobs_bp.route("", methods=["GET"])
@admin_required
def get_jobs():

    search = request.args.get("search", "").strip()
    status = request.args.get("status", "all")

    query = Job.query.join(Employer)

    if search:

        query = query.filter(
            or_(
                Job.title.ilike(f"%{search}%"),
                Job.required_skills.ilike(f"%{search}%"),
                Job.location.ilike(f"%{search}%"),
                Employer.company_name.ilike(f"%{search}%")
            )
        )

    if status in ["pending", "approved", "rejected"]:

        query = query.filter(
            Job.status == status
        )

    elif status == "closed":

        query = query.filter(
            Job.is_active == False
        )

    jobs = query.order_by(
        Job.created_at.desc()
    ).all()

    return jsonify({
        "jobs": [job.to_dict() for job in jobs],
        "total": Job.query.count(),
        "pending": Job.query.filter_by(
            status="pending"
        ).count(),
        "approved": Job.query.filter_by(
            status="approved"
        ).count(),
        "rejected": Job.query.filter_by(
            status="rejected"
        ).count(),
        "closed": Job.query.filter_by(
            is_active=False
        ).count()
    }), 200


# Get individual job

@admin_jobs_bp.route(
    "/<int:job_id>",
    methods=["GET"]
)
@admin_required
def get_job(job_id):

    job = db.session.get(Job, job_id)

    if not job:

        return jsonify({
            "message": "Job not found"
        }), 404

    return jsonify({
        "job": job.to_dict()
    }), 200


# Approve or reject job

@admin_jobs_bp.route(
    "/<int:job_id>/verify",
    methods=["PATCH"]
)
@admin_required
def verify_job(job_id):

    job = db.session.get(Job, job_id)

    if not job:

        return jsonify({
            "message": "Job not found"
        }), 404

    data = request.get_json(silent=True)

    if not isinstance(data, dict):

        return jsonify({
            "message": "Invalid request"
        }), 400

    status = data.get("status")

    if status not in ["approved", "rejected"]:

        return jsonify({
            "message": "Invalid job status"
        }), 400

    if status == "approved":

        employer = job.employer

        if (
            not employer
            or not employer.is_active
            or employer.verification_status != "approved"
        ):

            return jsonify({
                "message": "Employer must be approved and active"
            }), 400

        job.rejection_reason = None

    else:

        reason = data.get("rejection_reason", "")

        if (
            not isinstance(reason, str)
            or not reason.strip()
            or len(reason.strip()) > 1000
        ):

            return jsonify({
                "message": "Enter a valid rejection reason"
            }), 400

        job.rejection_reason = reason.strip()

    job.status = status

    db.session.commit()

    return jsonify({
        "message": f"Job {status} successfully",
        "job": job.to_dict()
    }), 200


# Close or reopen job

@admin_jobs_bp.route(
    "/<int:job_id>/status",
    methods=["PATCH"]
)
@admin_required
def update_job_status(job_id):

    job = db.session.get(Job, job_id)

    if not job:

        return jsonify({
            "message": "Job not found"
        }), 404

    data = request.get_json(silent=True)

    if (
        not isinstance(data, dict)
        or not isinstance(data.get("is_active"), bool)
    ):

        return jsonify({
            "message": "Invalid job status"
        }), 400

    if data["is_active"]:

        if (
            job.status != "approved"
            or not job.employer
            or not job.employer.is_active
            or job.employer.verification_status != "approved"
        ):

            return jsonify({
                "message": "Only approved jobs from active, approved employers can be reopened"
            }), 400

    job.is_active = data["is_active"]

    db.session.commit()

    return jsonify({
        "message": (
            "Job reopened successfully"
            if job.is_active
            else "Job closed successfully"
        ),
        "job": job.to_dict()
    }), 200