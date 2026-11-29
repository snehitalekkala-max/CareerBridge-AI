from flask import Blueprint, request, jsonify

from flask_jwt_extended import (
    create_access_token,
    jwt_required,
    get_jwt_identity,
    get_jwt
)

from app.models.admin import Admin
from app.extensions import db


admin_bp = Blueprint(
    "admin",
    __name__,
    url_prefix="/api/admin"
)


# Admin Login

@admin_bp.route("/login", methods=["POST"])
def admin_login():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "message": "Invalid request"
        }), 400

    email = data.get("email", "")
    password = data.get("password", "")

    if not isinstance(email, str) or not isinstance(password, str):
        return jsonify({
            "message": "Invalid email or password"
        }), 400

    email = email.strip().lower()

    if not email or not password:

        return jsonify({
            "message": "Email and password are required"
        }), 400

    admin = Admin.query.filter_by(
        email=email
    ).first()

    if not admin or not admin.check_password(password):

        return jsonify({
            "message": "Invalid email or password"
        }), 401

    if not admin.is_active or admin.role != "admin":

        return jsonify({
            "message": "Administrator access denied"
        }), 403

    access_token = create_access_token(
        identity=str(admin.id),
        additional_claims={
            "role": admin.role
        }
    )

    return jsonify({
        "message": "Admin login successful",
        "access_token": access_token,
        "admin": admin.to_dict()
    }), 200


# Get Admin Profile

@admin_bp.route("/profile", methods=["GET"])
@jwt_required()
def admin_profile():

    claims = get_jwt()

    if claims.get("role") != "admin":

        return jsonify({
            "message": "Administrator access required"
        }), 403

    admin_id = get_jwt_identity()

    admin = db.session.get(Admin, int(admin_id))

    if not admin or not admin.is_active or admin.role != "admin":

        return jsonify({
            "message": "Administrator access denied"
        }), 403

    return jsonify({
        "admin": admin.to_dict()
    }), 200