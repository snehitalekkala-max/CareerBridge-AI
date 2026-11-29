import csv
import io

from datetime import datetime, timezone

from flask import Blueprint, jsonify, Response
from sqlalchemy import func

from app.extensions import db
from app.models.user import User
from app.models.employer import Employer
from app.models.job import Job
from app.models.application import Application
from app.utils.decorators import admin_required


admin_reports_bp = Blueprint(
    "admin_reports",
    __name__,
    url_prefix="/api/admin/reports"
)


def get_monthly_growth():

    now = datetime.now(timezone.utc)

    monthly_data = []

    for offset in range(5, -1, -1):

        month_index = (
            now.year * 12 + now.month - 1 - offset
        )

        year, month = divmod(month_index, 12)

        start = datetime(year, month + 1, 1)

        next_year, next_month = divmod(
            month_index + 1, 12
        )

        end = datetime(
            next_year,
            next_month + 1,
            1
        )

        monthly_data.append({
            "month": start.strftime("%b %Y"),

            "users": User.query.filter(
                User.created_at >= start,
                User.created_at < end
            ).count(),

            "employers": Employer.query.filter(
                Employer.created_at >= start,
                Employer.created_at < end
            ).count(),

            "jobs": Job.query.filter(
                Job.created_at >= start,
                Job.created_at < end
            ).count(),

            "applications": Application.query.filter(
                Application.applied_at >= start,
                Application.applied_at < end
            ).count()
        })

    return monthly_data


def get_distribution(model, column):

    rows = (
        db.session.query(
            column,
            func.count(model.id)
        )
        .group_by(column)
        .all()
    )

    return [
        {
            "name": name or "Not specified",
            "value": count
        }
        for name, count in rows
    ]

def get_recent_activities():

    activities = []

    users = User.query.order_by(
        User.created_at.desc()
    ).limit(5).all()

    employers = Employer.query.order_by(
        Employer.created_at.desc()
    ).limit(5).all()

    jobs = Job.query.order_by(
        Job.created_at.desc()
    ).limit(5).all()

    applications = Application.query.order_by(
        Application.applied_at.desc()
    ).limit(5).all()

    for user in users:

        activities.append({
            "type": "user",
            "title": "New user registered",
            "description": user.name,
            "date": user.created_at.isoformat()
        })

    for employer in employers:

        activities.append({
            "type": "employer",
            "title": "New employer registered",
            "description": employer.company_name,
            "date": employer.created_at.isoformat()
        })

    for job in jobs:

        activities.append({
            "type": "job",
            "title": "New job created",
            "description": job.title,
            "date": job.created_at.isoformat()
        })

    for application in applications:

        activities.append({
            "type": "application",
            "title": "New application submitted",
            "description": (
                application.user.name
                + " applied for "
                + application.job.title
            ),
            "date": application.applied_at.isoformat()
        })

    activities.sort(
        key=lambda activity: activity["date"],
        reverse=True
    )

    return activities[:8]
def get_report_data():

    total_users = User.query.count()

    total_employers = Employer.query.count()

    total_jobs = Job.query.count()

    total_applications = Application.query.count()

    selected = Application.query.filter_by(
        status="selected"
    ).count()

    selection_rate = (
        round(
            selected / total_applications * 100,
            2
        )
        if total_applications > 0
        else 0
    )

    return {

        "summary": {

            "total_users": total_users,

            "active_users": User.query.filter_by(
                is_active=True
            ).count(),

            "total_employers": total_employers,

            "approved_employers": Employer.query.filter_by(
                verification_status="approved"
            ).count(),

            "total_jobs": total_jobs,

            "approved_jobs": Job.query.filter_by(
                status="approved"
            ).count(),

            "total_applications": total_applications,

            "selected_candidates": selected,

            "selection_rate": selection_rate

        },

        "monthly_growth": get_monthly_growth(),

        "application_status": get_distribution(
            Application,
            Application.status
        ),

        "employer_status": get_distribution(
            Employer,
            Employer.verification_status
        ),

        "job_status": get_distribution(
            Job,
            Job.status
        ),

        "work_modes": get_distribution(
            Job,
            Job.work_mode
        ),

        "job_types": get_distribution(
            Job,
            Job.job_type
        ),
        "recent_activities": get_recent_activities(),

        "generated_at": datetime.now(
            timezone.utc
        ).isoformat()

    }


# Get analytics report

@admin_reports_bp.route("", methods=["GET"])
@admin_required
def get_reports():

    return jsonify(get_report_data()), 200


# Download CSV report

@admin_reports_bp.route(
    "/download",
    methods=["GET"]
)
@admin_required
def download_report():

    data = get_report_data()

    output = io.StringIO()

    writer = csv.writer(output)

    writer.writerow([
        "CareerBridge AI - Analytics Report"
    ])

    writer.writerow([
        "Generated At",
        data["generated_at"]
    ])

    writer.writerow([])

    writer.writerow(["Metric", "Value"])

    for key, value in data["summary"].items():

        writer.writerow([
            key.replace("_", " ").title(),
            value
        ])

    writer.writerow([])

    writer.writerow(["Monthly Growth"])

    writer.writerow([
        "Month",
        "Users",
        "Employers",
        "Jobs",
        "Applications"
    ])

    for row in data["monthly_growth"]:

        writer.writerow([
            row["month"],
            row["users"],
            row["employers"],
            row["jobs"],
            row["applications"]
        ])

    sections = [
        ("Application Status", "application_status"),
        ("Employer Status", "employer_status"),
        ("Job Status", "job_status"),
        ("Work Modes", "work_modes"),
        ("Job Types", "job_types")
    ]

    for title, key in sections:

        writer.writerow([])
        writer.writerow([title])
        writer.writerow(["Category", "Count"])

        for row in data[key]:

            name = str(row["name"])

            # Prevent spreadsheet formula injection
            if name.lstrip().startswith(
                ("=", "+", "-", "@")
            ):
                name = "'" + name

            writer.writerow([
                name,
                row["value"]
            ])

    return Response(
        output.getvalue(),
        mimetype="text/csv",
        headers={
            "Content-Disposition":
                "attachment; filename=careerbridge_report.csv"
        }
    )