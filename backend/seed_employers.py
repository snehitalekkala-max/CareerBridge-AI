import secrets

from app import create_app
from app.extensions import db
from app.models.employer import Employer


app = create_app()


sample_employers = [
    {
        "company_name": "Demo Tech Solutions",
        "contact_name": "Demo Recruiter One",
        "email": "tech@example.com",
        "location": "Hyderabad",
        "industry": "Information Technology",
        "company_size": "100-500 Employees",
        "description": "Software development and IT services.",
        "accessibility_facilities": (
            "Wheelchair accessibility, Remote work, "
            "Flexible working hours"
        ),
        "verification_status": "approved"
    },
    {
        "company_name": "Demo Digital Innovations",
        "contact_name": "Demo Recruiter Two",
        "email": "digital@example.com",
        "location": "Visakhapatnam",
        "industry": "Software Development",
        "company_size": "50-100 Employees",
        "description": "Web and mobile application development.",
        "accessibility_facilities": (
            "Assistive technology, Flexible schedules"
        ),
        "verification_status": "pending"
    },
    {
        "company_name": "Demo Smart Analytics",
        "contact_name": "Demo Recruiter Three",
        "email": "analytics@example.com",
        "location": "Bangalore",
        "industry": "Data Analytics",
        "company_size": "100-500 Employees",
        "description": "Business intelligence and data analytics.",
        "accessibility_facilities": (
            "Remote work, Accessible workstations"
        ),
        "verification_status": "approved"
    },
    {
        "company_name": "Demo Future Careers",
        "contact_name": "Demo Recruiter Four",
        "email": "careers@example.com",
        "location": "Kakinada",
        "industry": "Recruitment",
        "company_size": "10-50 Employees",
        "description": "Recruitment and career development services.",
        "accessibility_facilities": "Flexible working hours",
        "verification_status": "rejected",
        "rejection_reason": "Sample incomplete company information."
    },
    {
        "company_name": "Demo Inclusive Technologies",
        "contact_name": "Demo Recruiter Five",
        "email": "inclusive@example.com",
        "location": "Chennai",
        "industry": "Assistive Technology",
        "company_size": "50-100 Employees",
        "description": "Accessible technology solutions.",
        "accessibility_facilities": (
            "Screen reader support, Accessible workplace"
        ),
        "verification_status": "pending"
    }
]


with app.app_context():

    for data in sample_employers:

        existing = Employer.query.filter_by(
            email=data["email"]
        ).first()

        if not existing:

            employer = Employer(**data)

            employer.set_password(
                secrets.token_urlsafe(24)
            )

            db.session.add(employer)

    db.session.commit()

    print("Sample employers created successfully!")