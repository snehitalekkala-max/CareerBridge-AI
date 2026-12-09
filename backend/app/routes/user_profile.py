
from flask import Blueprint, request, jsonify
from flask_jwt_extended import get_jwt_identity

from app.extensions import db
from app.models.user import User
from app.utils.decorators import user_required


user_profile_bp = Blueprint(
    "user_profile",
    __name__,
    url_prefix="/api/user"
)


# View Personal Profile

@user_profile_bp.route("/personal-profile", methods=["GET"])
@user_required
def get_personal_profile():

    user_id = int(get_jwt_identity())

    user = db.session.get(User, user_id)

    profile = user.to_dict()

    profile["accessibility_preferences"] = (
        user.accessibility_preferences or ""
    )

    profile["resume_uploaded"] = bool(user.resume_path)

    return jsonify({
        "user": profile
    }), 200


# Update Personal Profile

@user_profile_bp.route("/personal-profile", methods=["PUT"])
@user_required
def update_personal_profile():

    user_id = int(get_jwt_identity())

    user = db.session.get(User, user_id)

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "message": "Invalid request data."
        }), 400

    field_limits = {
        "name": 100,
        "phone": 20,
        "location": 150,
        "education": 200,
        "experience": 100,
        "skills": 5000,
        "accessibility_preferences": 2000
    }

    updates = {}

    for field, maximum in field_limits.items():

        if field not in data:
            continue

        value = data[field]

        if not isinstance(value, str):
            return jsonify({
                "message": f"Invalid value for {field}."
            }), 400

        value = value.strip()

        if len(value) > maximum:
            return jsonify({
                "message": f"{field.capitalize()} is too long."
            }), 400

        updates[field] = value

    if "name" in updates and not updates["name"]:
        return jsonify({
            "message": "Full name is required."
        }), 400

    if "skills" in updates:

        skills = [
            skill.strip()
            for skill in updates["skills"].split(",")
            if skill.strip()
        ]

        unique_skills = []
        seen = set()

        for skill in skills:

            if skill.lower() not in seen:

                unique_skills.append(skill)
                seen.add(skill.lower())

        updates["skills"] = ", ".join(unique_skills)

    for field, value in updates.items():
        setattr(user, field, value)

    db.session.commit()

    profile = user.to_dict()

    profile["accessibility_preferences"] = (
        user.accessibility_preferences or ""
    )

    profile["resume_uploaded"] = bool(user.resume_path)

    return jsonify({
        "message": "Profile updated successfully.",
        "user": profile
    }), 200
