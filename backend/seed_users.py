import secrets

from app import create_app
from app.extensions import db
from app.models.user import User


app = create_app()

sample_users = [
    {
        "name": "Demo User One",
        "email": "demo1@example.com",
        "location": "Hyderabad",
        "education": "B.Tech Computer Science",
        "skills": "Python, Flask, SQL",
        "experience": "Fresher",
        "is_active": True
    },
    {
        "name": "Demo User Two",
        "email": "demo2@example.com",
        "location": "Visakhapatnam",
        "education": "B.Sc Computer Science",
        "skills": "React, JavaScript, HTML",
        "experience": "1 Year",
        "is_active": True
    },
    {
        "name": "Demo User Three",
        "email": "demo3@example.com",
        "location": "Bangalore",
        "education": "B.Tech Information Technology",
        "skills": "Python, Excel, Data Analysis",
        "experience": "2 Years",
        "is_active": False
    },
    {
        "name": "Demo User Four",
        "email": "demo4@example.com",
        "location": "Kakinada",
        "education": "BCA",
        "skills": "Java, SQL, HTML",
        "experience": "Fresher",
        "is_active": True
    }
]


with app.app_context():

    for data in sample_users:

        existing_user = User.query.filter_by(
            email=data["email"]
        ).first()

        if not existing_user:

            user = User(**data)

            user.set_password(
                secrets.token_urlsafe(24)
            )

            db.session.add(user)

    db.session.commit()

    print("Sample users created successfully!")