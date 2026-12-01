from flask import Blueprint, jsonify, request
from flask_jwt_extended import (
    create_access_token,
    jwt_required,
    get_jwt_identity,
    get_jwt
)
from sqlalchemy.exc import IntegrityError
import re

from app.extensions import db
from app.models.employer import Employer
from flask_jwt_extended import get_jwt_identity
from app.utils.decorators import employer_required


employer_auth_bp = Blueprint(
    "employer_auth",
    __name__,
    url_prefix="/api/employer"
)


# Employer Registration

@employer_auth_bp.route("/register", methods=["POST"])
def register():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "message": "Invalid request data."
        }), 400

    fields = {
        "company_name": 150,
        "contact_name": 100,
        "email": 150,
        "phone": 20,
        "location": 150,
        "industry": 100,
        "website": 255,
        "company_size": 100,
        "description": 5000,
        "accessibility_facilities": 5000
    }

    values = {}

    for field, max_length in fields.items():

        value = data.get(field, "")

        if not isinstance(value, str):
            return jsonify({
                "message": f"Invalid {field}."
            }), 400

        value = value.strip()

        if len(value) > max_length:
            return jsonify({
                "message": f"{field} exceeds the allowed length."
            }), 400

        values[field] = value

    required_fields = [
        "company_name",
        "contact_name",
        "email",
        "phone",
        "location",
        "industry"
    ]

    for field in required_fields:

        if not values[field]:
            return jsonify({
                "message": f"{field.replace('_', ' ').title()} is required."
            }), 400

    email = values["email"].lower()

    password = data.get("password", "")
    confirm_password = data.get("confirm_password", "")

    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        return jsonify({
            "message": "Enter a valid email address."
        }), 400

    if not isinstance(password, str) or not isinstance(
        confirm_password, str
    ):
        return jsonify({
            "message": "Invalid password."
        }), 400

    if len(password) < 8 or len(password) > 128:
        return jsonify({
            "message": "Password must contain 8 to 128 characters."
        }), 400

    if password != confirm_password:
        return jsonify({
            "message": "Passwords do not match."
        }), 400

    existing_employer = Employer.query.filter_by(
        email=email
    ).first()

    if existing_employer:
        return jsonify({
            "message": "An employer account with this email already exists."
        }), 409

    values["email"] = email

    employer = Employer(
        **values,
        verification_status="pending",
        role="employer",
        is_active=True
    )

    employer.set_password(password)

    try:

        db.session.add(employer)
        db.session.commit()

    except IntegrityError:

        db.session.rollback()

        return jsonify({
            "message": "Unable to register. Email may already exist."
        }), 409

    return jsonify({
        "message": (
            "Registration successful. "
            "Your account is awaiting administrator verification."
        ),
        "employer": employer.to_dict()
    }), 201


# Employer Login

@employer_auth_bp.route("/login", methods=["POST"])
def login():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "message": "Invalid request data."
        }), 400

    email = data.get("email", "")
    password = data.get("password", "")

    if not isinstance(email, str) or not isinstance(password, str):
        return jsonify({
            "message": "Invalid login credentials."
        }), 400

    email = email.strip().lower()

    if not email or not password:
        return jsonify({
            "message": "Email and password are required."
        }), 400

    employer = Employer.query.filter_by(
        email=email
    ).first()

    if not employer or not employer.check_password(password):
        return jsonify({
            "message": "Invalid email or password."
        }), 401

    if not employer.is_active or employer.role != "employer":
        return jsonify({
            "message": "Your account is inactive. Contact the administrator."
        }), 403

    if employer.verification_status == "pending":
        return jsonify({
            "message": "Your account is awaiting administrator verification.",
            "verification_status": "pending"
        }), 403

    if employer.verification_status == "rejected":
        return jsonify({
            "message": "Your employer registration has been rejected.",
            "verification_status": "rejected",
            "rejection_reason": employer.rejection_reason
        }), 403

    if employer.verification_status != "approved":
        return jsonify({
            "message": "Your account is not approved."
        }), 403

    access_token = create_access_token(
        identity=str(employer.id),
        additional_claims={
            "role": "employer"
        }
    )

    return jsonify({
        "message": "Login successful.",
        "access_token": access_token,
        "employer": employer.to_dict()
    }), 200


# Employer Profile

@employer_auth_bp.route("/profile", methods=["GET"])
@jwt_required()
def profile():

    if get_jwt().get("role") != "employer":
        return jsonify({
            "message": "Employer access required."
        }), 403

    try:
        employer_id = int(get_jwt_identity())

    except (TypeError, ValueError):
        return jsonify({
            "message": "Invalid employer identity."
        }), 401

    employer = db.session.get(
        Employer,
        employer_id
    )

    if not employer:
        return jsonify({
            "message": "Employer not found."
        }), 404

    if (
        not employer.is_active
        or employer.role != "employer"
        or employer.verification_status != "approved"
    ):
        return jsonify({
            "message": "Employer access denied."
        }), 403

    return jsonify({
        "employer": employer.to_dict()
    }), 200
@employer_auth_bp.route("/change-password", methods=["PATCH"])
@employer_required
def change_employer_password():

    employer_id = int(get_jwt_identity())
    employer = db.session.get(Employer, employer_id)

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "message": "Invalid request data."
        }), 400

    current_password = data.get("current_password", "")
    new_password = data.get("new_password", "")
    confirm_password = data.get("confirm_password", "")

    if not all(isinstance(value, str) for value in [
        current_password,
        new_password,
        confirm_password
    ]):
        return jsonify({
            "message": "Invalid password data."
        }), 400

    if not current_password or not new_password or not confirm_password:
        return jsonify({
            "message": "All password fields are required."
        }), 400

    if not employer.check_password(current_password):
        return jsonify({
            "message": "Current password is incorrect."
        }), 400

    if len(new_password) < 8 or len(new_password) > 128:
        return jsonify({
            "message": "Password must contain 8 to 128 characters."
        }), 400

    if new_password != confirm_password:
        return jsonify({
            "message": "New passwords do not match."
        }), 400

    if current_password == new_password:
        return jsonify({
            "message": "New password must be different from current password."
        }), 400

    employer.set_password(new_password)

    db.session.commit()

    return jsonify({
        "message": "Password changed successfully. Please log in again."
    }), 200