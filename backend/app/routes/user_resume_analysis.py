
from flask import (
    Blueprint,
    jsonify,
    request,
    current_app
)

from flask_jwt_extended import get_jwt_identity

from app.extensions import db

from app.models.user import User

from app.utils.decorators import user_required

from app.routes.user_resume import get_resume_file

from app.services.resume_analyzer import (
    analyze_resume,
    normalize_profile_skills,
    canonical_skill
)


user_resume_analysis_bp = Blueprint(
    "user_resume_analysis",
    __name__,
    url_prefix="/api/user"
)


# Analyze the uploaded resume

@user_resume_analysis_bp.route(
    "/resume/analysis",
    methods=["GET"]
)
@user_required
def get_resume_analysis():

    user_id = int(get_jwt_identity())

    user = db.session.get(User, user_id)

    if not user:

        return jsonify({
            "message": "User not found."
        }), 404

    path = get_resume_file(user)

    if not path:

        return jsonify({
            "message": "Please upload your resume first.",
            "resume_required": True
        }), 404

    try:

        analysis = analyze_resume(
            path,
            user.skills or ""
        )

        response = jsonify({

            "message": (
                "Resume analyzed successfully."
            ),

            "analysis": analysis

        })

        response.headers["Cache-Control"] = "no-store"

        return response, 200

    except ValueError as error:

        return jsonify({
            "message": str(error)
        }), 422

    except Exception:

        current_app.logger.exception(
            "Resume analysis failed."
        )

        return jsonify({
            "message": (
                "Unable to analyze the uploaded resume."
            )
        }), 500


# Add selected resume skills to profile

@user_resume_analysis_bp.route(
    "/resume/analysis/add-skills",
    methods=["POST"]
)
@user_required
def add_resume_skills():

    user_id = int(get_jwt_identity())

    user = db.session.get(User, user_id)

    if not user:

        return jsonify({
            "message": "User not found."
        }), 404

    data = request.get_json(silent=True)

    if not isinstance(data, dict):

        return jsonify({
            "message": "Invalid request data."
        }), 400

    selected_skills = data.get("skills")

    if not isinstance(selected_skills, list):

        return jsonify({
            "message": "Please provide a list of skills."
        }), 400

    if not selected_skills or len(selected_skills) > 100:

        return jsonify({
            "message": "Please select between 1 and 100 skills."
        }), 400

    if not all(
        isinstance(skill, str)
        and 0 < len(skill.strip()) <= 100
        for skill in selected_skills
    ):

        return jsonify({
            "message": "Invalid skill values."
        }), 400

    path = get_resume_file(user)

    if not path:

        return jsonify({
            "message": "Please upload your resume first."
        }), 404

    try:

        analysis = analyze_resume(
            path,
            user.skills or ""
        )

        allowed_skills = {

            canonical_skill(skill): skill

            for skill in analysis["detected_skills"]

        }

        selected_keys = {
            canonical_skill(skill)
            for skill in selected_skills
        }

        if not selected_keys.issubset(
            allowed_skills.keys()
        ):

            return jsonify({
                "message": (
                    "Only skills detected in your current "
                    "resume can be added through this feature."
                )
            }), 400

        existing_skills = normalize_profile_skills(
            user.skills
        )

        existing_keys = {
            canonical_skill(skill)
            for skill in existing_skills
        }

        added_skills = []

        for key in sorted(selected_keys):

            if key not in existing_keys:

                skill = allowed_skills[key]

                existing_skills.append(skill)

                existing_keys.add(key)

                added_skills.append(skill)

        updated_skills = ", ".join(
            existing_skills
        )

        if len(updated_skills) > 2000:

            return jsonify({
                "message": (
                    "The updated skills list is too long."
                )
            }), 400

        user.skills = updated_skills

        db.session.commit()

        return jsonify({

            "message": (
                "Selected skills added successfully."
                if added_skills
                else "Selected skills already exist in your profile."
            ),

            "added_skills": added_skills,

            "total_added": len(added_skills),

            "user": user.to_dict()

        }), 200

    except ValueError as error:

        db.session.rollback()

        return jsonify({
            "message": str(error)
        }), 422

    except Exception:

        db.session.rollback()

        current_app.logger.exception(
            "Unable to update resume skills."
        )

        return jsonify({
            "message": "Unable to update profile skills."
        }), 500
