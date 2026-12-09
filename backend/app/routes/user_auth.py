
import re

from flask import Blueprint, request, jsonify
from app.utils.decorators import user_required
from flask_jwt_extended import (
    create_access_token,
    jwt_required,
    get_jwt_identity,
    get_jwt
)

from sqlalchemy.exc import IntegrityError

from app.extensions import db
from app.models.user import User

user_auth_bp = Blueprint(
    "user_auth",
    __name__,
    url_prefix="/api/user"
)

# Job Seeker Registration

@user_auth_bp.route("/register", methods=["POST"])
def register_user():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "message": "Invalid request data."
        }), 400

    fields = [
        "name",
        "email",
        "password",
        "confirm_password",
        "phone",
        "location",
        "education",
        "skills",
        "experience"
    ]

    for field in fields:
        if not isinstance(data.get(field, ""), str):
            return jsonify({
                "message": f"Invalid value for {field}."
            }), 400

    name = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    confirm_password = data.get("confirm_password", "")

    phone = data.get("phone", "").strip()
    location = data.get("location", "").strip()
    education = data.get("education", "").strip()
    skills = data.get("skills", "").strip()
    experience = data.get("experience", "").strip()

    if not all([name, email, password, confirm_password]):
        return jsonify({
            "message": "Please fill in all required fields."
        }), 400

    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        return jsonify({
            "message": "Please enter a valid email address."
        }), 400

    limits = {
        "name": (name, 100),
        "email": (email, 150),
        "phone": (phone, 20),
        "location": (location, 150),
        "education": (education, 200),
        "skills": (skills, 5000),
        "experience": (experience, 100)
    }

    for field, (value, maximum) in limits.items():
        if len(value) > maximum:
            return jsonify({
                "message": f"{field.capitalize()} is too long."
            }), 400

    if not 8 <= len(password) <= 128:
        return jsonify({
            "message": "Password must contain 8 to 128 characters."
        }), 400

    if password != confirm_password:
        return jsonify({
            "message": "Passwords do not match."
        }), 400

    existing_user = User.query.filter_by(
        email=email
    ).first()

    if existing_user:
        return jsonify({
            "message": "An account with this email already exists."
        }), 409

    user = User(
        name=name,
        email=email,
        phone=phone,
        location=location,
        education=education,
        skills=skills,
        experience=experience,
        role="user",
        is_active=True
    )

    user.set_password(password)

    try:

        db.session.add(user)
        db.session.commit()

    except IntegrityError:

        db.session.rollback()

        return jsonify({
            "message": "Unable to register. Email may already exist."
        }), 409

    return jsonify({
        "message": "Job seeker registration successful.",
        "user": user.to_dict()
    }), 201

# Job Seeker Login

@user_auth_bp.route("/login", methods=["POST"])
def login_user():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "message": "Invalid request data."
        }), 400

    email = data.get("email", "")
    password = data.get("password", "")

    if not isinstance(email, str) or not isinstance(password, str):
        return jsonify({
            "message": "Invalid login details."
        }), 400

    email = email.strip().lower()

    if not email or not password:
        return jsonify({
            "message": "Email and password are required."
        }), 400

    if len(email) > 150 or len(password) > 128:
        return jsonify({
            "message": "Invalid login details."
        }), 400

    user = User.query.filter_by(
        email=email
    ).first()

    if not user or not user.check_password(password):
        return jsonify({
            "message": "Invalid email or password."
        }), 401

    if not user.is_active:
        return jsonify({
            "message": "Your account is inactive. Please contact the administrator."
        }), 403

    if user.role != "user":
        return jsonify({
            "message": "Job seeker access required."
        }), 403

    access_token = create_access_token(
        identity=str(user.id),
        additional_claims={
            "role": "user"
        }
    )

    return jsonify({
        "message": "Login successful.",
        "access_token": access_token,
        "user": user.to_dict()
    }), 200

# Get Job Seeker Profile

@user_auth_bp.route("/profile", methods=["GET"])
@jwt_required()
def get_user_profile():

    claims = get_jwt()

    if claims.get("role") != "user":
        return jsonify({
            "message": "Job seeker access required."
        }), 403

    try:

        user_id = int(get_jwt_identity())

    except (ValueError, TypeError):

        return jsonify({
            "message": "Invalid user identity."
        }), 401

    user = db.session.get(User, user_id)

    if not user:
        return jsonify({
            "message": "User account not found."
        }), 404

    if not user.is_active or user.role != "user":
        return jsonify({
            "message": "Account access denied."
        }), 403

    return jsonify({
        "user": user.to_dict()
    }), 200



# Change Job Seeker Password

@user_auth_bp.route("/change-password", methods=["PATCH"])
@user_required
def change_user_password():

    user_id = int(get_jwt_identity())

    user = db.session.get(User, user_id)

    data = request.get_json(silent=True)

    if not isinstance(data, dict):

        return jsonify({
            "message": "Invalid request data."
        }), 400

    current_password = data.get(
        "current_password", ""
    )

    new_password = data.get(
        "new_password", ""
    )

    confirm_password = data.get(
        "confirm_password", ""
    )

    # Validate password field types

    if not all(
        isinstance(value, str)
        for value in [
            current_password,
            new_password,
            confirm_password
        ]
    ):

        return jsonify({
            "message": "Invalid password data."
        }), 400

    # Check required fields

    if not all([
        current_password,
        new_password,
        confirm_password
    ]):

        return jsonify({
            "message": "All password fields are required."
        }), 400

    # Validate password lengths

    if len(current_password) > 128:

        return jsonify({
            "message": "Invalid current password."
        }), 400

    if not 8 <= len(new_password) <= 128:

        return jsonify({
            "message": "Password must contain 8 to 128 characters."
        }), 400

    # Verify current password

    if not user.check_password(current_password):

        return jsonify({
            "message": "Current password is incorrect."
        }), 400

    # Verify password confirmation

    if new_password != confirm_password:

        return jsonify({
            "message": "New passwords do not match."
        }), 400

    # Prevent reuse of current password

    if current_password == new_password:

        return jsonify({
            "message": "New password must be different from your current password."
        }), 400

    # Update password securely

    try:

        user.set_password(new_password)

        db.session.commit()

    except Exception:

        db.session.rollback()

        return jsonify({
            "message": "Unable to update password. Please try again."
        }), 500

    return jsonify({
        "message": "Password changed successfully. Please log in again."
    }), 200
