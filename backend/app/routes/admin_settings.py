from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity

from app.extensions import db
from app.models.admin import Admin
from app.utils.decorators import admin_required


admin_settings_bp = Blueprint(
    "admin_settings",
    __name__,
    url_prefix="/api/admin/settings"
)


# Get administrator profile

@admin_settings_bp.route("/profile", methods=["GET"])
@admin_required
def get_profile():

    admin = db.session.get(
        Admin,
        int(get_jwt_identity())
    )

    return jsonify({
        "admin": admin.to_dict(),
        "created_at": admin.created_at.isoformat()
    }), 200


# Update administrator profile

@admin_settings_bp.route("/profile", methods=["PUT"])
@admin_required
def update_profile():

    admin = db.session.get(
        Admin,
        int(get_jwt_identity())
    )

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "message": "Invalid request data."
        }), 400

    name = data.get("name", "")

    if not isinstance(name, str):
        return jsonify({
            "message": "Invalid name."
        }), 400

    name = name.strip()

    if len(name) < 2 or len(name) > 100:
        return jsonify({
            "message": "Name must contain 2 to 100 characters."
        }), 400

    admin.name = name

    db.session.commit()

    return jsonify({
        "message": "Profile updated successfully.",
        "admin": admin.to_dict()
    }), 200


# Change administrator password

@admin_settings_bp.route("/change-password", methods=["PUT"])
@admin_required
def change_password():

    admin = db.session.get(
        Admin,
        int(get_jwt_identity())
    )

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "message": "Invalid request data."
        }), 400

    current_password = data.get("current_password", "")
    new_password = data.get("new_password", "")
    confirm_password = data.get("confirm_password", "")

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

    if not all([
        current_password,
        new_password,
        confirm_password
    ]):
        return jsonify({
            "message": "All password fields are required."
        }), 400

    if not admin.check_password(current_password):
        return jsonify({
            "message": "Current password is incorrect."
        }), 400

    if len(new_password) < 8 or len(new_password) > 128:
        return jsonify({
            "message": "New password must contain 8 to 128 characters."
        }), 400

    if new_password != confirm_password:
        return jsonify({
            "message": "New passwords do not match."
        }), 400

    if current_password == new_password:
        return jsonify({
            "message": "New password must be different from the current password."
        }), 400

    admin.set_password(new_password)

    db.session.commit()

    return jsonify({
        "message": "Password changed successfully. Please login again."
    }), 200