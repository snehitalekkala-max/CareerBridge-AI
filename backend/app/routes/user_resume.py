
import os
from io import BytesIO
from pathlib import Path
from uuid import uuid4

from flask import (
    Blueprint,
    request,
    jsonify,
    current_app,
    send_file
)

from flask_jwt_extended import get_jwt_identity

from pypdf import PdfReader

from app.extensions import db
from app.models.user import User
from app.utils.decorators import user_required


user_resume_bp = Blueprint(
    "user_resume",
    __name__,
    url_prefix="/api/user"
)

MAX_FILE_SIZE = 5 * 1024 * 1024


# Resume storage directory

def get_resume_folder():

    folder = Path(current_app.instance_path) / "resumes"

    folder.mkdir(parents=True, exist_ok=True)

    return folder.resolve()


# Safely retrieve a resume path

def get_resume_file(user):

    if not user.resume_path:
        return None

    folder = get_resume_folder()

    path = (folder / user.resume_path).resolve()

    if path.parent != folder:
        return None

    if not path.name.startswith(f"user_{user.id}_"):
        return None

    if path.suffix.lower() != ".pdf":
        return None

    if not path.is_file():
        return None

    return path


# Resume information

def get_resume_information(user):

    path = get_resume_file(user)

    if not path:

        return {
            "uploaded": False,
            "filename": None,
            "file_size": 0,
            "page_count": 0
        }

    try:

        reader = PdfReader(path)

        page_count = len(reader.pages)

    except Exception:

        page_count = None

    return {
        "uploaded": True,
        "filename": "Resume.pdf",
        "file_size": path.stat().st_size,
        "page_count": page_count
    }


# Get Resume Details

@user_resume_bp.route("/resume", methods=["GET"])
@user_required
def get_resume():

    user_id = int(get_jwt_identity())

    user = db.session.get(User, user_id)

    return jsonify({
        "resume": get_resume_information(user)
    }), 200


# Upload or Replace Resume

@user_resume_bp.route("/resume", methods=["POST"])
@user_required
def upload_resume():

    user_id = int(get_jwt_identity())

    user = db.session.get(User, user_id)

    if "resume" not in request.files:

        return jsonify({
            "message": "Please select a resume file."
        }), 400

    file = request.files["resume"]

    if not file.filename:

        return jsonify({
            "message": "No file selected."
        }), 400

    if not file.filename.lower().endswith(".pdf"):

        return jsonify({
            "message": "Only PDF resume files are allowed."
        }), 400

    content = file.stream.read(MAX_FILE_SIZE + 1)

    if not content:

        return jsonify({
            "message": "The selected file is empty."
        }), 400

    if len(content) > MAX_FILE_SIZE:

        return jsonify({
            "message": "Resume size must not exceed 5 MB."
        }), 400

    if not content.startswith(b"%PDF-"):

        return jsonify({
            "message": "The selected file is not a valid PDF."
        }), 400

    # Validate PDF structure

    try:

        reader = PdfReader(BytesIO(content))

        if reader.is_encrypted:

            return jsonify({
                "message": "Password-protected PDFs are not supported."
            }), 400

        page_count = len(reader.pages)

        if page_count == 0:

            return jsonify({
                "message": "The PDF does not contain any pages."
            }), 400

        if page_count > 20:

            return jsonify({
                "message": "Resume must contain no more than 20 pages."
            }), 400

    except Exception:

        return jsonify({
            "message": "The PDF is damaged or cannot be read."
        }), 400

    folder = get_resume_folder()

    old_path = get_resume_file(user)

    filename = f"user_{user.id}_{uuid4().hex}.pdf"

    new_path = folder / filename

    try:

        with new_path.open("xb") as output:
            output.write(content)

        user.resume_path = filename

        db.session.commit()

    except Exception:

        db.session.rollback()

        try:
            new_path.unlink(missing_ok=True)
        except OSError:
            current_app.logger.exception(
                "Resume cleanup failed."
            )

        current_app.logger.exception(
            "Resume upload failed."
        )

        return jsonify({
            "message": "Unable to save the resume."
        }), 500

    # Delete previous resume only after successful save

    if old_path and old_path != new_path:

        try:
            old_path.unlink(missing_ok=True)
        except OSError:
            current_app.logger.exception(
                "Previous resume cleanup failed."
            )

    return jsonify({

        "message": (
            "Resume replaced successfully."
            if old_path
            else "Resume uploaded successfully."
        ),

        "resume": get_resume_information(user)

    }), 200


# Preview Resume

@user_resume_bp.route("/resume/view", methods=["GET"])
@user_required
def view_resume():

    user_id = int(get_jwt_identity())

    user = db.session.get(User, user_id)

    path = get_resume_file(user)

    if not path:

        return jsonify({
            "message": "Resume not found."
        }), 404

    response = send_file(
        path,
        mimetype="application/pdf",
        as_attachment=False,
        download_name="Resume.pdf",
        conditional=False
    )

    response.headers["Cache-Control"] = "no-store"
    response.headers["X-Content-Type-Options"] = "nosniff"

    return response


# Download Resume

@user_resume_bp.route("/resume/download", methods=["GET"])
@user_required
def download_resume():

    user_id = int(get_jwt_identity())

    user = db.session.get(User, user_id)

    path = get_resume_file(user)

    if not path:

        return jsonify({
            "message": "Resume not found."
        }), 404

    response = send_file(
        path,
        mimetype="application/pdf",
        as_attachment=True,
        download_name="Resume.pdf",
        conditional=False
    )

    response.headers["Cache-Control"] = "no-store"
    response.headers["X-Content-Type-Options"] = "nosniff"

    return response


# Delete Resume

@user_resume_bp.route("/resume", methods=["DELETE"])
@user_required
def delete_resume():

    user_id = int(get_jwt_identity())

    user = db.session.get(User, user_id)

    path = get_resume_file(user)

    try:

        user.resume_path = None

        db.session.commit()

    except Exception:

        db.session.rollback()

        return jsonify({
            "message": "Unable to remove resume."
        }), 500

    if path:

        try:

            path.unlink(missing_ok=True)

        except OSError:

            current_app.logger.exception(
                "Resume file cleanup failed."
            )

            return jsonify({
                "message": "Resume removed from profile, but file cleanup failed. Contact the administrator.",
                "resume": get_resume_information(user)
            }), 200

    return jsonify({
        "message": "Resume deleted successfully.",
        "resume": get_resume_information(user)
    }), 200


# Extract Resume Text for Future AI Analysis

@user_resume_bp.route("/resume/extract", methods=["GET"])
@user_required
def extract_resume_text():

    user_id = int(get_jwt_identity())

    user = db.session.get(User, user_id)

    path = get_resume_file(user)

    if not path:

        return jsonify({
            "message": "Please upload your resume first."
        }), 404

    try:

        reader = PdfReader(path)

        extracted_text = "\n".join(
            page.extract_text() or ""
            for page in reader.pages
        ).strip()

        if not extracted_text:

            return jsonify({
                "message": "No readable text found. Please upload a text-based PDF resume."
            }), 422

        return jsonify({
            "message": "Resume text extracted successfully.",
            "text": extracted_text[:50000],
            "page_count": len(reader.pages),
            "word_count": len(extracted_text.split()),
            "truncated": len(extracted_text) > 50000
        }), 200

    except Exception:

        return jsonify({
            "message": "Unable to extract text from this resume."
        }), 400
