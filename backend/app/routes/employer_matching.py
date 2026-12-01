from flask import Blueprint, jsonify
from flask_jwt_extended import get_jwt_identity

from app.models.job import Job
from app.models.user import User
from app.models.application import Application

from app.utils.decorators import employer_required

from app.services.skill_matching import (
    calculate_skill_matches,
    normalize_skills
)


employer_matching_bp = Blueprint(
    "employer_matching",
    __name__,
    url_prefix="/api/employer/matching"
)


# Retrieve approved employer-specific jobs

@employer_matching_bp.route(
    "/jobs",
    methods=["GET"]
)
@employer_required
def get_matching_jobs():

    employer_id = int(get_jwt_identity())

    jobs = Job.query.filter_by(
        employer_id=employer_id,
        status="approved"
    ).order_by(
        Job.created_at.desc()
    ).all()

    result = []

    for job in jobs:

        applicant_count = Application.query.join(
            User,
            Application.user_id == User.id
        ).filter(
            Application.job_id == job.id,
            User.is_active.is_(True)
        ).count()

        result.append({

            "id": job.id,

            "title": job.title,

            "location": job.location,

            "work_mode": job.work_mode,

            "required_skills": job.required_skills,

            "vacancies": job.vacancies,

            "is_active": job.is_active,

            "applicant_count": applicant_count

        })

    return jsonify({
        "jobs": result
    }), 200


# Calculate candidate skill similarity

@employer_matching_bp.route(
    "/jobs/<int:job_id>",
    methods=["GET"]
)
@employer_required
def match_candidates(job_id):

    employer_id = int(get_jwt_identity())

    job = Job.query.filter_by(
        id=job_id,
        employer_id=employer_id,
        status="approved"
    ).first()

    if not job:

        return jsonify({
            "message": "Approved job not found."
        }), 404

    required_skills = normalize_skills(
        job.required_skills
    )

    if not required_skills:

        return jsonify({
            "message": (
                "Please add required skills to this "
                "job before running AI matching."
            )
        }), 400

    applications = Application.query.join(
        User,
        Application.user_id == User.id
    ).filter(
        Application.job_id == job.id,
        User.is_active.is_(True)
    ).all()

    candidates = []

    for application in applications:

        candidate = application.user

        candidates.append({

            "application_id": application.id,

            "candidate_id": candidate.id,

            "candidate_name": candidate.name,

            "education": candidate.education,

            "experience": candidate.experience,

            "skills": candidate.skills,

            "application_status": application.status

        })

    matches = calculate_skill_matches(
        required_skills,
        candidates
    )

    scored_candidates = [
        match for match in matches
        if match["has_skill_data"]
    ]

    average_score = round(
        sum(
            match["similarity_score"]
            for match in scored_candidates
        ) / len(scored_candidates),
        2
    ) if scored_candidates else None

    highest_score = max(
        (
            match["similarity_score"]
            for match in scored_candidates
        ),
        default=None
    )

    return jsonify({

        "job": {

            "id": job.id,

            "title": job.title,

            "location": job.location,

            "required_skills": required_skills,

            "vacancies": job.vacancies

        },

        "summary": {

            "total_candidates": len(matches),

            "scored_candidates": len(scored_candidates),

            "average_score": average_score,

            "highest_score": highest_score,

            "complete_skill_matches": sum(
                1 for match in matches
                if match["skill_coverage"] == 100
            )

        },

        "matches": matches,

        "algorithm": "TF-IDF and Cosine Similarity"

    }), 200