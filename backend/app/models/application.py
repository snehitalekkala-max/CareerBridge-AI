from datetime import datetime, timezone

from app.extensions import db


class Application(db.Model):

    __tablename__ = "applications"

    __table_args__ = (
        db.UniqueConstraint(
            "user_id",
            "job_id",
            name="unique_user_job_application"
        ),
    )

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id"),
        nullable=False
    )

    job_id = db.Column(
        db.Integer,
        db.ForeignKey("jobs.id"),
        nullable=False
    )

    cover_letter = db.Column(db.Text)

    status = db.Column(
        db.String(20),
        default="pending",
        nullable=False
    )

    remarks = db.Column(db.Text)

    applied_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc)
    )

    updated_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc)
    )

    user = db.relationship(
        "User",
        backref="applications"
    )

    job = db.relationship(
        "Job",
        backref="applications"
    )

    def to_dict(self):

        employer = (
            self.job.employer
            if self.job else None
        )

        return {
            "id": self.id,
            "user_id": self.user_id,
            "job_id": self.job_id,

            "candidate_name": (
                self.user.name
                if self.user else None
            ),

            "candidate_email": (
                self.user.email
                if self.user else None
            ),

            "candidate_skills": (
                self.user.skills
                if self.user else None
            ),

            "candidate_education": (
                self.user.education
                if self.user else None
            ),

            "candidate_experience": (
                self.user.experience
                if self.user else None
            ),

            "job_title": (
                self.job.title
                if self.job else None
            ),

            "required_skills": (
                self.job.required_skills
                if self.job else None
            ),

            "company_name": (
                employer.company_name
                if employer else None
            ),

            "location": (
                self.job.location
                if self.job else None
            ),

            "work_mode": (
                self.job.work_mode
                if self.job else None
            ),

            "cover_letter": self.cover_letter,
            "status": self.status,
            "remarks": self.remarks,

            "applied_at": (
                self.applied_at.isoformat()
                if self.applied_at else None
            ),

            "updated_at": (
                self.updated_at.isoformat()
                if self.updated_at else None
            )
        }