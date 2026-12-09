from functools import wraps

from flask import jsonify

from flask_jwt_extended import (
    verify_jwt_in_request,
    get_jwt_identity,
    get_jwt
)

from app.extensions import db
from app.models.admin import Admin
from app.models.user import User


def admin_required(function):

    @wraps(function)
    def wrapper(*args, **kwargs):

        verify_jwt_in_request()

        claims = get_jwt()

        if claims.get("role") != "admin":
            return jsonify({
                "message": "Administrator access required"
            }), 403

        try:
            admin_id = int(get_jwt_identity())
        except (TypeError, ValueError):
            return jsonify({
                "message": "Invalid administrator identity"
            }), 401

        admin = db.session.get(Admin, admin_id)

        if (
            not admin
            or not admin.is_active
            or admin.role != "admin"
        ):
            return jsonify({
                "message": "Administrator access denied"
            }), 403

        return function(*args, **kwargs)

    return wrapper
from app.models.employer import Employer


def employer_required(function):

    @wraps(function)
    def wrapper(*args, **kwargs):

        verify_jwt_in_request()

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

        if (
            not employer
            or not employer.is_active
            or employer.role != "employer"
            or employer.verification_status != "approved"
        ):
            return jsonify({
                "message": "Employer access denied."
            }), 403

        return function(*args, **kwargs)

    return wrapper
def user_required(function):

    @wraps(function)
    def wrapper(*args, **kwargs):

        verify_jwt_in_request()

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

        if not user or not user.is_active or user.role != "user":
            return jsonify({
                "message": "Account access denied."
            }), 403

        return function(*args, **kwargs)

    return wrapper