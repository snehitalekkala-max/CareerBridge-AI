from flask import Blueprint, request, jsonify
from sqlalchemy import or_

from app.extensions import db
from app.models.user import User
from app.utils.decorators import admin_required


admin_users_bp = Blueprint(
    "admin_users",
    __name__,
    url_prefix="/api/admin/users"
)


# Get all users

@admin_users_bp.route("", methods=["GET"])
@admin_required
def get_users():

    search = request.args.get("search", "").strip()
    status = request.args.get("status", "all")

    query = User.query

    if search:
        query = query.filter(
            or_(
                User.name.ilike(f"%{search}%"),
                User.email.ilike(f"%{search}%"),
                User.skills.ilike(f"%{search}%")
            )
        )

    if status == "active":
        query = query.filter_by(is_active=True)

    elif status == "inactive":
        query = query.filter_by(is_active=False)

    users = query.order_by(
        User.created_at.desc()
    ).all()

    return jsonify({
        "users": [user.to_dict() for user in users],
        "total": User.query.count(),
        "active": User.query.filter_by(
            is_active=True
        ).count(),
        "inactive": User.query.filter_by(
            is_active=False
        ).count()
    }), 200


# Get individual user

@admin_users_bp.route("/<int:user_id>", methods=["GET"])
@admin_required
def get_user(user_id):

    user = db.session.get(User, user_id)

    if not user:
        return jsonify({
            "message": "User not found"
        }), 404

    return jsonify({
        "user": user.to_dict()
    }), 200


# Activate or deactivate user

@admin_users_bp.route(
    "/<int:user_id>/status",
    methods=["PATCH"]
)
@admin_required
def update_user_status(user_id):

    user = db.session.get(User, user_id)

    if not user:
        return jsonify({
            "message": "User not found"
        }), 404

    data = request.get_json(silent=True)

    if (
        not isinstance(data, dict)
        or not isinstance(data.get("is_active"), bool)
    ):
        return jsonify({
            "message": "A valid account status is required"
        }), 400

    user.is_active = data["is_active"]

    db.session.commit()

    return jsonify({
        "message": "User status updated successfully",
        "user": user.to_dict()
    }), 200