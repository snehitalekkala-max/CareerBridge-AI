from app import create_app
from app.extensions import db

from app.models.employer import Employer
from app.models.user import User
from app.models.job import Job
from app.models.application import Application


app = create_app()

with app.app_context():

    employer = Employer.query.filter_by(
        email="hr@techbridge.example",
        verification_status="approved",
        is_active=True
    ).first()

    if not employer:
        print("Approved TechBridge employer not found.")

    else:

        job = Job.query.filter_by(
            employer_id=employer.id,
            title="Python Developer",
            status="approved",
            is_active=True
        ).first()

        if not job:
            print("Approved Python Developer job not found.")

        else:

            users = User.query.filter(
                User.is_active.is_(True),
                User.email.like("%@example.com")
            ).limit(3).all()

            print(f"Eligible demo users: {len(users)}")

            created = 0

            for user in users:

                existing = Application.query.filter_by(
                    user_id=user.id,
                    job_id=job.id
                ).first()

                if existing:
                    continue

                application = Application(
                    user_id=user.id,
                    job_id=job.id,
                    cover_letter=(
                        "This is a demonstration application "
                        "for the Python Developer position."
                    ),
                    status="pending"
                )

                db.session.add(application)

                created += 1

            db.session.commit()

            print(f"{created} sample applications created.")