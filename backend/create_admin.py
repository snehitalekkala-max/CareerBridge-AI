from getpass import getpass

from app import create_app
from app.extensions import db
from app.models.admin import Admin


app = create_app()


with app.app_context():

    name = "Administrator"
    email = "admin@careerbridge.com"

    existing_admin = Admin.query.filter_by(
        email=email
    ).first()

    if existing_admin:

        print("Admin account already exists.")

    else:

        password = getpass("Enter admin password: ")
        confirm = getpass("Confirm admin password: ")

        if password != confirm:

            print("Passwords do not match.")

        elif len(password) < 8:

            print("Password must contain at least 8 characters.")

        else:

            admin = Admin(
                name=name,
                email=email,
                role="admin"
            )

            admin.set_password(password)

            db.session.add(admin)
            db.session.commit()

            print("Admin account created successfully!")
            print(f"Email: {email}")