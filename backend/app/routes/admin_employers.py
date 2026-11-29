from flask import Blueprint, request, jsonify
from sqlalchemy import or_

from app.extensions import db
from app.models.employer import Employer
from app.utils.decorators import admin_required


admin_employers_bp = Blueprint(
    "admin_employers",
    __name__,
    url_prefix="/api/admin/employers"
)


# Get all employers

@admin_employers_bp.route("", methods=["GET"])
@admin_required
def get_employers():

    search = request.args.get("search", "").strip()
    status = request.args.get("status", "all")

    query = Employer.query

    if search:
        query = query.filter(
            or_(
                Employer.company_name.ilike(f"%{search}%"),
                Employer.email.ilike(f"%{search}%"),
                Employer.industry.ilike(f"%{search}%"),
                Employer.location.ilike(f"%{search}%")
            )
        )

    if status in ["pending", "approved", "rejected"]:

        query = query.filter_by(
            verification_status=status
        )

    elif status == "inactive":

        query = query.filter_by(is_active=False)

    employers = query.order_by(
        Employer.created_at.desc()
    ).all()

    return jsonify({
        "employers": [
            employer.to_dict()
            for employer in employers
        ],
        "total": Employer.query.count(),
        "pending": Employer.query.filter_by(
            verification_status="pending"
        ).count(),
        "approved": Employer.query.filter_by(
            verification_status="approved"
        ).count(),
        "rejected": Employer.query.filter_by(
            verification_status="rejected"
        ).count()
    }), 200


# Get individual employer profile

@admin_employers_bp.route(
    "/<int:employer_id>",
    methods=["GET"]
)
@admin_required
def get_employer(employer_id):

    employer = db.session.get(
        Employer,
        employer_id
    )

    if not employer:
        return jsonify({
            "message": "Employer not found"
        }), 404

    return jsonify({
        "employer": employer.to_dict()
    }), 200


# Approve or reject employer

@admin_employers_bp.route(
    "/<int:employer_id>/verify",
    methods=["PATCH"]
)
@admin_required
def verify_employer(employer_id):

    employer = db.session.get(
        Employer,
        employer_id
    )

    if not employer:
        return jsonify({
            "message": "Employer not found"
        }), 404

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "message": "Invalid request"
        }), 400

    status = data.get("verification_status")

    if status not in ["approved", "rejected"]:
        return jsonify({
            "message": "Invalid verification status"
        }), 400

    if status == "rejected":

        reason = data.get("rejection_reason", "")

        if not isinstance(reason, str) or not reason.strip():
            return jsonify({
                "message": "Rejection reason is required"
            }), 400

        if len(reason.strip()) > 1000:
            return jsonify({
                "message": "Rejection reason is too long"
            }), 400

        employer.rejection_reason = reason.strip()

    else:

        employer.rejection_reason = None

    employer.verification_status = status

    db.session.commit()

    return jsonify({
        "message": f"Employer {status} successfully",
        "employer": employer.to_dict()
    }), 200


# Activate or deactivate employer

@admin_employers_bp.route(
    "/<int:employer_id>/status",
    methods=["PATCH"]
)
@admin_required
def update_employer_status(employer_id):

    employer = db.session.get(
        Employer,
        employer_id
    )

    if not employer:
        return jsonify({
            "message": "Employer not found"
        }), 404

    data = request.get_json(silent=True)

    if (
        not isinstance(data, dict)
        or not isinstance(data.get("is_active"), bool)
    ):
        return jsonify({
            "message": "Invalid account status"
        }), 400

    employer.is_active = data["is_active"]

    db.session.commit()

    return jsonify({
        "message": "Employer account status updated successfully",
        "employer": employer.to_dict()
    }), 200