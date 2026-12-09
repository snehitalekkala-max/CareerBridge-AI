
import re
from datetime import date

from flask import Blueprint, jsonify
from flask_jwt_extended import get_jwt_identity

from sqlalchemy import or_

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from app.extensions import db
from app.models.user import User
from app.models.job import Job
from app.models.employer import Employer
from app.models.application import Application
from app.utils.decorators import user_required


user_recommendations_bp = Blueprint(
    "user_recommendations",
    __name__,
    url_prefix="/api/user"
)


# Normalize individual skills

def normalize_skills(value):

    if not value:
        return []

    skills = re.split(r"[,;\n]+", value)

    return sorted({
        skill.strip().lower()
        for skill in skills
        if skill.strip()
    })


# Retrieve personalized recommendations

@user_recommendations_bp.route(
    "/recommendations",
    methods=["GET"]
)
@user_required
def get_recommendations():

    user_id = int(get_jwt_identity())

    user = db.session.get(User, user_id)

    if not user:

        return jsonify({
            "message": "User not found."
        }), 404

    candidate_skills = normalize_skills(user.skills)

    if not candidate_skills:

        return jsonify({
            "message": "Add skills to your profile to receive recommendations.",
            "profile_required": True,
            "recommendations": [],
            "total_jobs": 0,
            "highest_match": 0,
            "average_match": 0,
            "strong_matches": 0
        }), 200


    # Retrieve approved and active jobs

    jobs = Job.query.join(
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
    ).all()


    if not jobs:

        return jsonify({
            "message": "No available jobs found.",
            "recommendations": [],
            "total_jobs": 0,
            "highest_match": 0,
            "average_match": 0,
            "strong_matches": 0
        }), 200


    # Retrieve previously submitted applications

    applications = Application.query.filter_by(
        user_id=user_id
    ).all()

    applied_job_ids = {
        application.job_id
        for application in applications
    }


    # Prepare skill documents

    job_skill_lists = [
        normalize_skills(job.required_skills)
        for job in jobs
    ]

    documents = [
        candidate_skills
    ] + job_skill_lists


    # TF-IDF vectorization
    # Preserve complete skill names as individual tokens

    vectorizer = TfidfVectorizer(
        analyzer=lambda skills: skills
    )

    vectors = vectorizer.fit_transform(documents)


    # Calculate cosine similarity

    similarities = cosine_similarity(
        vectors[0:1],
        vectors[1:]
    ).flatten()


    recommendations = []

    candidate_skill_set = set(candidate_skills)


    for index, job in enumerate(jobs):

        required_skills = set(job_skill_lists[index])

        matched_skills = sorted(
            candidate_skill_set.intersection(
                required_skills
            )
        )

        missing_skills = sorted(
            required_skills.difference(
                candidate_skill_set
            )
        )

        match_score = round(
            float(similarities[index]) * 100,
            2
        )

        skill_coverage = round(
            len(matched_skills)
            / len(required_skills) * 100,
            2
        ) if required_skills else None


        if not required_skills:

            match_level = "Skills not specified"

        elif match_score >= 70:

            match_level = "Strong Match"

        elif match_score >= 40:

            match_level = "Moderate Match"

        elif match_score > 0:

            match_level = "Partial Match"

        else:

            match_level = "No Skill Overlap"


        job_data = job.to_dict()

        job_data.update({
            "match_score": match_score,
            "match_level": match_level,
            "skill_coverage": skill_coverage,
            "matched_skills": matched_skills,
            "missing_skills": missing_skills,
            "already_applied": job.id in applied_job_ids
        })

        recommendations.append(job_data)


    # Rank jobs by similarity

    recommendations.sort(
        key=lambda item: item["match_score"],
        reverse=True
    )


    scores = [
        item["match_score"]
        for item in recommendations
    ]


    return jsonify({

        "message": "Recommendations generated successfully.",

        "algorithm": "TF-IDF and Cosine Similarity",

        "candidate_skills": candidate_skills,

        "total_jobs": len(recommendations),

        "highest_match": max(scores),

        "average_match": round(
            sum(scores) / len(scores),
            2
        ),

        "strong_matches": sum(
            1 for score in scores
            if score >= 70
        ),

        "recommendations": recommendations

    }), 200
