from datetime import date, timedelta

from app import create_app
from app.extensions import db
from app.models.job import Job
from app.models.employer import Employer


app = create_app()


sample_jobs = [
    {
        "title": "Frontend Developer",
        "description": "Develop responsive and accessible web applications.",
        "location": "Hyderabad",
        "job_type": "Full-time",
        "work_mode": "Remote",
        "salary": "4-6 LPA",
        "required_skills": "HTML, CSS, JavaScript, React",
        "qualification": "Bachelor's Degree",
        "experience": "0-2 years",
        "vacancies": 3,
        "accessibility_facilities": "Screen reader support, Flexible hours",
        "accommodations": "Accessible interview process",
        "status": "approved"
    },
    {
        "title": "Data Analyst",
        "description": "Analyze datasets and prepare business reports.",
        "location": "Bangalore",
        "job_type": "Full-time",
        "work_mode": "Hybrid",
        "salary": "5-7 LPA",
        "required_skills": "Python, SQL, Excel, Pandas",
        "qualification": "Bachelor's Degree",
        "experience": "0-2 years",
        "vacancies": 2,
        "accessibility_facilities": "Accessible workstations",
        "accommodations": "Flexible working arrangements",
        "status": "pending"
    },
    {
        "title": "Content Writer",
        "description": "Create and edit digital content.",
        "location": "Hyderabad",
        "job_type": "Part-time",
        "work_mode": "Remote",
        "salary": "2-4 LPA",
        "required_skills": "Communication, Writing, SEO",
        "qualification": "Any Degree",
        "experience": "Fresher",
        "vacancies": 4,
        "accessibility_facilities": "Remote work, Assistive software",
        "accommodations": "Flexible schedules",
        "status": "approved"
    },
    {
        "title": "Python Developer",
        "description": "Build backend applications and REST APIs.",
        "location": "Bangalore",
        "job_type": "Full-time",
        "work_mode": "Hybrid",
        "salary": "4-8 LPA",
        "required_skills": "Python, Flask, SQL, REST API",
        "qualification": "B.Tech or equivalent",
        "experience": "0-2 years",
        "vacancies": 2,
        "accessibility_facilities": "Accessible workplace",
        "accommodations": "Assistive technology",
        "status": "pending"
    },
    {
        "title": "Customer Support Executive",
        "description": "Provide customer support through digital channels.",
        "location": "Hyderabad",
        "job_type": "Full-time",
        "work_mode": "Remote",
        "salary": "3-4 LPA",
        "required_skills": "Communication, Email, Computer Skills",
        "qualification": "Any Degree",
        "experience": "Fresher",
        "vacancies": 5,
        "accessibility_facilities": "Remote work",
        "accommodations": "Accessible communication tools",
        "status": "rejected",
        "rejection_reason": "Sample incomplete job information."
    }
]


with app.app_context():

    employers = Employer.query.filter_by(
        verification_status="approved",
        is_active=True
    ).all()

    if not employers:

        print("No active and approved employers found.")

    else:

        for index, data in enumerate(sample_jobs):

            employer = employers[
                index % len(employers)
            ]

            existing = Job.query.filter_by(
                title=data["title"],
                employer_id=employer.id
            ).first()

            if not existing:

                job = Job(
                    **data,
                    employer_id=employer.id,
                    application_deadline=(
                        date.today() + timedelta(days=30)
                    )
                )

                db.session.add(job)

        db.session.commit()

        print("Sample jobs created successfully!")