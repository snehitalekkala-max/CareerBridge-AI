
import csv
import io

from datetime import datetime, timezone

from flask import Blueprint, jsonify, Response
from flask_jwt_extended import get_jwt_identity

from app.models.job import Job
from app.models.application import Application
from app.utils.decorators import employer_required


employer_analytics_bp = Blueprint(
    "employer_analytics",
    __name__,
    url_prefix="/api/employer/analytics"
)


def get_analytics_data(employer_id):

    jobs = Job.query.filter_by(
        employer_id=employer_id
    ).all()

    applications = Application.query.join(Job).filter(
        Job.employer_id == employer_id
    ).all()

    total_jobs = len(jobs)
    total_applications = len(applications)

    pending = sum(
        a.status == "pending" for a in applications
    )

    shortlisted = sum(
        a.status == "shortlisted" for a in applications
    )

    selected = sum(
        a.status == "selected" for a in applications
    )

    rejected = sum(
        a.status == "rejected" for a in applications
    )

    active_jobs = sum(
        j.status == "approved" and j.is_active
        for j in jobs
    )

    selection_rate = (
        round(selected / total_applications * 100, 2)
        if total_applications else 0
    )

    shortlist_rate = (
        round(shortlisted / total_applications * 100, 2)
        if total_applications else 0
    )

    # Monthly recruitment trends

    monthly_trends = []

    now = datetime.now(timezone.utc)

    for offset in range(5, -1, -1):

        month_index = (
            now.year * 12 + now.month - 1 - offset
        )

        year, month = divmod(month_index, 12)
        month += 1

        monthly_jobs = sum(
            j.created_at is not None
            and j.created_at.year == year
            and j.created_at.month == month
            for j in jobs
        )

        monthly_applications = sum(
            a.applied_at is not None
            and a.applied_at.year == year
            and a.applied_at.month == month
            for a in applications
        )

        monthly_trends.append({
            "month": datetime(
                year, month, 1
            ).strftime("%b %Y"),
            "jobs": monthly_jobs,
            "applications": monthly_applications
        })

    # Application status distribution

    application_status = [
        {"name": "Pending", "value": pending},
        {"name": "Shortlisted", "value": shortlisted},
        {"name": "Selected", "value": selected},
        {"name": "Rejected", "value": rejected}
    ]

    # Job approval distribution

    job_status = [
        {
            "name": "Approved",
            "value": sum(
                j.status == "approved" for j in jobs
            )
        },
        {
            "name": "Pending",
            "value": sum(
                j.status == "pending" for j in jobs
            )
        },
        {
            "name": "Rejected",
            "value": sum(
                j.status == "rejected" for j in jobs
            )
        }
    ]

    # Job-wise application analysis

    job_analysis = []

    for job in jobs:

        job_applications = [
            a for a in applications
            if a.job_id == job.id
        ]

        job_selected = sum(
            a.status == "selected"
            for a in job_applications
        )

        job_analysis.append({
            "id": job.id,
            "title": job.title,
            "status": job.status,
            "vacancies": job.vacancies,
            "applications": len(job_applications),
            "pending": sum(
                a.status == "pending"
                for a in job_applications
            ),
            "shortlisted": sum(
                a.status == "shortlisted"
                for a in job_applications
            ),
            "selected": job_selected,
            "rejected": sum(
                a.status == "rejected"
                for a in job_applications
            ),
            "selection_rate": (
                round(
                    job_selected /
                    len(job_applications) * 100, 2
                )
                if job_applications else 0
            )
        })

    job_analysis.sort(
        key=lambda job: job["applications"],
        reverse=True
    )

    return {
        "summary": {
            "total_jobs": total_jobs,
            "active_jobs": active_jobs,
            "total_applications": total_applications,
            "pending": pending,
            "shortlisted": shortlisted,
            "selected": selected,
            "rejected": rejected,
            "selection_rate": selection_rate,
            "shortlist_rate": shortlist_rate
        },
        "monthly_trends": monthly_trends,
        "application_status": application_status,
        "job_status": job_status,
        "job_analysis": job_analysis,
        "generated_at": datetime.now(
            timezone.utc
        ).isoformat()
    }


@employer_analytics_bp.route("", methods=["GET"])
@employer_required
def get_analytics():

    employer_id = int(get_jwt_identity())

    return jsonify(
        get_analytics_data(employer_id)
    ), 200


@employer_analytics_bp.route(
    "/download",
    methods=["GET"]
)
@employer_required
def download_analytics():

    employer_id = int(get_jwt_identity())

    data = get_analytics_data(employer_id)

    output = io.StringIO()
    writer = csv.writer(output)

    def safe_cell(value):
        if isinstance(value, str):
            if value.lstrip().startswith(
                ("=", "+", "-", "@")
            ) or value.startswith(("\t", "\r", "\n")):
                return "'" + value
        return value

    writer.writerow([
        "CareerBridge AI - Recruitment Report"
    ])

    writer.writerow([
        "Generated At",
        data["generated_at"]
    ])

    writer.writerow([])
    writer.writerow(["Recruitment Summary"])
    writer.writerow(["Metric", "Value"])

    for key, value in data["summary"].items():

        writer.writerow([
            key.replace("_", " ").title(),
            value
        ])

    writer.writerow([])
    writer.writerow(["Monthly Recruitment Trends"])

    writer.writerow([
        "Month", "Jobs", "Applications"
    ])

    for item in data["monthly_trends"]:

        writer.writerow([
            item["month"],
            item["jobs"],
            item["applications"]
        ])

    writer.writerow([])
    writer.writerow(["Application Status"])

    writer.writerow(["Status", "Count"])

    for item in data["application_status"]:

        writer.writerow([
            item["name"],
            item["value"]
        ])

    writer.writerow([])
    writer.writerow(["Job Approval Status"])
    writer.writerow(["Status", "Count"])

    for item in data["job_status"]:

        writer.writerow([
            item["name"],
            item["value"]
        ])

    writer.writerow([])
    writer.writerow(["Job-wise Recruitment Analysis"])

    writer.writerow([
        "Job Title",
        "Approval Status",
        "Vacancies",
        "Applications",
        "Pending",
        "Shortlisted",
        "Selected",
        "Rejected",
        "Selection Rate (%)"
    ])

    for job in data["job_analysis"]:

        writer.writerow([
            safe_cell(job["title"]),
            job["status"],
            job["vacancies"],
            job["applications"],
            job["pending"],
            job["shortlisted"],
            job["selected"],
            job["rejected"],
            job["selection_rate"]
        ])

    return Response(
        "\ufeff" + output.getvalue(),
        mimetype="text/csv",
        headers={
            "Content-Disposition":
                "attachment; filename=recruitment_report.csv"
        }
    )
