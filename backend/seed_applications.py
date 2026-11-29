from app import create_app
from app.extensions import db

from app.models.application import Application
from app.models.user import User
from app.models.job import Job
from app.models.employer import Employer


app = create_app()


with app.app_context():

    users = User.query.filter_by(
        is_active=True
    ).order_by(User.id).all()

    jobs = (
        Job.query
        .join(Employer)
        .filter(
            Job.status == "approved",
            Job.is_active.is_(True),
            Employer.is_active.is_(True),
            Employer.verification_status == "approved"
        )
        .order_by(Job.id)
        .all()
    )

    if not users or not jobs:

        print(
            "Active users and approved jobs are required."
        )

    else:

        statuses = [
            "pending",
            "shortlisted",
            "selected",
            "rejected",
            "pending",
            "shortlisted"
        ]

        count = 0

        for user in users:

            for job in jobs:

                if count >= 6:
                    break

                existing = Application.query.filter_by(
                    user_id=user.id,
                    job_id=job.id
                ).first()

                status = statuses[count]

                if not existing:

                    application = Application(
                        user_id=user.id,
                        job_id=job.id,

                        cover_letter=(
                            "I am interested in this opportunity "
                            "and would like to contribute my skills "
                            "to your organization."
                        ),

                        status=status,

                        remarks=(
                            "Sample application did not meet "
                            "the required job qualifications."
                            if status == "rejected"
                            else None
                        )
                    )

                    db.session.add(application)

                count += 1

            if count >= 6:
                break

        db.session.commit()

        print("Sample applications created successfully!")
        print(
            "Total applications:",
            Application.query.count()
        )