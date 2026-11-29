from datetime import datetime, timezone
from werkzeug.security import (
    generate_password_hash,
    check_password_hash
)

from app.extensions import db


class User(db.Model):

    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)

    name = db.Column(db.String(100), nullable=False)

    email = db.Column(
        db.String(150),
        unique=True,
        nullable=False
    )

    password_hash = db.Column(
        db.String(255),
        nullable=False
    )

    phone = db.Column(db.String(20))

    location = db.Column(db.String(150))

    education = db.Column(db.String(200))

    skills = db.Column(db.Text)

    experience = db.Column(db.String(100))

    accessibility_preferences = db.Column(db.Text)

    resume_path = db.Column(db.String(255))

    role = db.Column(
        db.String(20),
        default="user",
        nullable=False
    )

    is_active = db.Column(
        db.Boolean,
        default=True,
        nullable=False
    )

    created_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc)
    )

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(
            self.password_hash,
            password
        )

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "phone": self.phone,
            "location": self.location,
            "education": self.education,
            "skills": self.skills,
            "experience": self.experience,
            "role": self.role,
            "is_active": self.is_active,
            "created_at": (
                self.created_at.isoformat()
                if self.created_at else None
            )
        }