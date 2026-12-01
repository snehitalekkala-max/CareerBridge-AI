from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity
from urllib.parse import urlparse

from app.extensions import db
from app.models.employer import Employer
from app.utils.decorators import employer_required


employer_profile_bp = Blueprint(
    "employer_profile",
    __name__,
    url_prefix="/api/employer/profile"
)


@employer_profile_bp.route("", methods=["PUT"])
@employer_required
def update_profile():

    employer_id = int(get_jwt_identity())

    employer = db.session.get(
        Employer,
        employer_id
    )

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "message": "Invalid profile data."
        }), 400

    allowed_fields = {
        "company_name": 150,
        "contact_name": 100,
        "phone": 20,
        "location": 150,
        "industry": 100,
        "website": 255,
        "company_size": 100,
        "description": 5000,
        "accessibility_facilities": 5000
    }

    required_fields = [
        "company_name",
        "contact_name",
        "location",
        "industry"
    ]

    updated_data = {}

    for field, max_length in allowed_fields.items():

        if field not in data:
            continue

        value = data[field]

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

    if not updated_data:
        return jsonify({
            "message": "No profile changes provided."
        }), 400

    website = updated_data.get("website")

    if website:

        try:
            parsed = urlparse(website)

            if (
                parsed.scheme not in ["http", "https"]
                or not parsed.hostname
            ):
                raise ValueError()

        except ValueError:
            return jsonify({
                "message": (
                    "Enter a valid website URL starting "
                    "with http:// or https://."
                )
            }), 400

    try:

        for field, value in updated_data.items():

            setattr(employer, field, value)

        db.session.commit()

        return jsonify({
            "message": "Company profile updated successfully.",
            "employer": employer.to_dict()
        }), 200

    except Exception:

        db.session.rollback()

        return jsonify({
            "message": "Unable to update company profile."
        }), 500