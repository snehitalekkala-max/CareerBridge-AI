from datetime import datetime, timezone
from werkzeug.security import (
    generate_password_hash,
    check_password_hash
)

from app.extensions import db


class Employer(db.Model):

    __tablename__ = "employers"

    id = db.Column(db.Integer, primary_key=True)

    company_name = db.Column(
        db.String(150),
        nullable=False
    )

    contact_name = db.Column(
        db.String(100),
        nullable=False
    )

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

    industry = db.Column(db.String(100))

    website = db.Column(db.String(255))

    company_size = db.Column(db.String(100))

    description = db.Column(db.Text)

    accessibility_facilities = db.Column(db.Text)

    verification_status = db.Column(
        db.String(20),
        default="pending",
        nullable=False
    )

    rejection_reason = db.Column(db.Text)

    role = db.Column(
        db.String(20),
        default="employer",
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
        self.password_hash = generate_password_hash(
            password
        )

    def check_password(self, password):
        return check_password_hash(
            self.password_hash,
            password
        )

    def to_dict(self):
        return {
            "id": self.id,
            "company_name": self.company_name,
            "contact_name": self.contact_name,
            "email": self.email,
            "phone": self.phone,
            "location": self.location,
            "industry": self.industry,
            "website": self.website,
            "company_size": self.company_size,
            "description": self.description,
            "accessibility_facilities": self.accessibility_facilities,
            "verification_status": self.verification_status,
            "rejection_reason": self.rejection_reason,
            "role": self.role,
            "is_active": self.is_active,
            "created_at": (
                self.created_at.isoformat()
                if self.created_at else None
            )
        }