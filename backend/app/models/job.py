from datetime import datetime, timezone
from app.extensions import db


class Job(db.Model):

    __tablename__ = "jobs"

    id = db.Column(db.Integer, primary_key=True)

    employer_id = db.Column(
        db.Integer,
        db.ForeignKey("employers.id"),
        nullable=False
    )

    title = db.Column(
        db.String(150),
        nullable=False
    )

    description = db.Column(
        db.Text,
        nullable=False
    )

    location = db.Column(db.String(150))

    job_type = db.Column(db.String(50))

    work_mode = db.Column(db.String(50))

    salary = db.Column(db.String(100))

    required_skills = db.Column(db.Text)

    qualification = db.Column(db.String(200))

    experience = db.Column(db.String(100))

    vacancies = db.Column(
        db.Integer,
        default=1
    )

    accessibility_facilities = db.Column(db.Text)

    accommodations = db.Column(db.Text)

    application_deadline = db.Column(db.Date)

    status = db.Column(
        db.String(20),
        default="pending",
        nullable=False
    )

    rejection_reason = db.Column(db.Text)

    is_active = db.Column(
        db.Boolean,
        default=True,
        nullable=False
    )

    created_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc)
    )

    employer = db.relationship(
        "Employer",
        backref="jobs"
    )

    def to_dict(self):

        return {
            "id": self.id,
            "employer_id": self.employer_id,
            "company_name": (
                self.employer.company_name
                if self.employer else None
            ),
            "title": self.title,
            "description": self.description,
            "location": self.location,
            "job_type": self.job_type,
            "work_mode": self.work_mode,
            "salary": self.salary,
            "required_skills": self.required_skills,
            "qualification": self.qualification,
            "experience": self.experience,
            "vacancies": self.vacancies,
            "accessibility_facilities": self.accessibility_facilities,
            "accommodations": self.accommodations,
            "status": self.status,
            "rejection_reason": self.rejection_reason,
            "is_active": self.is_active,
            "application_deadline": (
                self.application_deadline.isoformat()
                if self.application_deadline else None
            ),
            "created_at": (
                self.created_at.isoformat()
                if self.created_at else None
            )
        }