
# CareerBridge AI

### AI Powered Inclusive Employment Platform for Persons with Disabilities

**Bridging Talent and Opportunity**

![React](https://img.shields.io/badge/React-Frontend-61DAFB)
![Python](https://img.shields.io/badge/Python-Backend-3776AB)
![Flask](https://img.shields.io/badge/Flask-REST_API-black)
![SQLite](https://img.shields.io/badge/SQLite-Database-003B57)
![Machine Learning](https://img.shields.io/badge/Machine_Learning-Scikit_Learn-orange)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-Styling-06B6D4)

## Project Overview

CareerBridge AI is an AI-powered inclusive employment platform designed to bridge the gap between persons with disabilities and employment opportunities.

The platform connects job seekers with employers through an accessible digital environment that supports skill-based job recommendations, resume analysis, recruitment management and application tracking.

The system promotes equal employment opportunities by evaluating candidates based on their skills and professional qualifications rather than their disabilities.

## Objectives

- Promote inclusive and accessible employment opportunities.
- Connect qualified job seekers with suitable employers.
- Provide AI-powered job recommendations.
- Analyze resumes and identify relevant skills.
- Support skill-based candidate matching.
- Simplify recruitment and application management.
- Improve digital accessibility and user experience.

## System Modules

### 1. Job Seeker Portal

- User registration and secure login
- Personalized dashboard
- Profile and skills management
- Optional accessibility preferences
- Resume upload, preview and download
- Job search and advanced filtering
- Job application submission
- AI-powered job recommendations
- Resume analysis and improvement suggestions
- Application status tracking
- Account settings and password management

### 2. Employer Portal

- Employer registration and authentication
- Company profile management
- Employer dashboard
- Job posting and management
- Workplace accessibility information
- Applicant management
- Candidate shortlisting and selection
- AI-powered candidate skill matching
- Recruitment analytics
- Report downloading
- Account settings and password management

### 3. Admin Portal

- Secure administrator authentication
- Administrative dashboard
- Job seeker management
- Employer verification and approval
- Job posting approval and rejection
- Application monitoring
- Account activation and deactivation
- Platform reports and analytics
- CSV report generation
- Administrator account settings

## Artificial Intelligence Features

### AI Job Recommendations

The recommendation system analyzes job seeker skills and compares them with available job requirements using Natural Language Processing and machine learning techniques.

Techniques used:

- TF-IDF Vectorization
- Cosine Similarity
- Text preprocessing
- Skill-based matching
- Recommendation ranking

### AI Candidate Skill Matching

Employers can evaluate applicants based on the similarity between candidate skills and job requirements.

The system provides:

- Candidate matching scores
- Required skill coverage
- Matching skill identification
- Candidate ranking
- Recruitment decision support

### Resume Analysis

The resume analysis module extracts information from PDF resumes and evaluates their content.

Features include:

- PDF text extraction
- Skill identification
- Resume section detection
- Resume completeness evaluation
- Improvement recommendations

Disability information and accessibility preferences are not used to reduce candidate matching scores.

AI matching scores are advisory and do not represent hiring probabilities.

## Accessibility Features

CareerBridge AI includes accessibility features designed to support diverse user needs.

- Adjustable font size
- High contrast mode
- Text-to-speech functionality
- Keyboard navigation
- Visible focus indicators
- Skip-to-content navigation
- Responsive user interface
- Reduced motion support
- Optional workplace accommodation preferences

## Technology Stack

| Category | Technologies |
|----------|-------------|
| Frontend | React.js, JavaScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Backend | Python, Flask |
| Database | SQLite |
| ORM | SQLAlchemy |
| Authentication | JSON Web Tokens (JWT) |
| Machine Learning | Scikit-learn |
| NLP | TF-IDF, Cosine Similarity |
| Resume Processing | PyPDF |
| Data Processing | Pandas, NumPy |
| API Communication | Axios, REST API |
| Data Visualization | Recharts |
| Icons | Lucide React, React Icons |
| Version Control | Git, GitHub |
| Development Environment | Visual Studio Code |

## System Architecture

```mermaid
flowchart TD
    A[Job Seeker] --> D[React Frontend]
    B[Employer] --> D
    C[Administrator] --> D
    D --> E[Flask REST API]
    E --> F[Authentication and Authorization]
    E --> G[AI and NLP Services]
    E --> H[SQLAlchemy ORM]
    G --> I[Job Recommendations]
    G --> J[Candidate Skill Matching]
    G --> K[Resume Analysis]
    H --> L[(SQLite Database)]
```

## Project Structure

```text
CareerBridge-AI/
│
├── backend/
│   ├── app/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── __init__.py
│   │   ├── config.py
│   │   └── extensions.py
│   ├── create_admin.py
│   ├── requirements.txt
│   └── run.py
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/
│   │   │   ├── employer/
│   │   │   └── user/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── employer/
│   │   │   └── user/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Python
- Node.js and npm
- Git
- Visual Studio Code (optional)

### 1. Clone the Repository

```bash
git clone https://github.com/snehitalekkala-max/CareerBridge-AI.git
cd CareerBridge-AI
```

### 2. Backend Setup

Navigate to the backend directory:

```powershell
cd backend
```

Create a virtual environment:

```powershell
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```powershell
pip install -r requirements.txt
```

Generate a secure JWT secret key:

```powershell
python -c "import secrets; print(secrets.token_hex(32))"
```

Create a `.env` file inside the backend directory:

```env
JWT_SECRET_KEY=your_generated_secret_key
DATABASE_URL=sqlite:///careerbridge.db
```

Replace the placeholder with the generated secret key.

Create the administrator account:

```powershell
python create_admin.py
```

Start the Flask backend:

```powershell
python run.py
```

Backend URL:

```text
http://127.0.0.1:5000
```

### 3. Frontend Setup

Open a separate terminal from the project root:

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Frontend URL:

```text
http://localhost:5173
```

### 4. Production Build

```powershell
npm.cmd run build
```

Preview the production build locally:

```powershell
npm.cmd run preview -- --port 5173 --strictPort
```

Keep the Flask backend running while testing the frontend.

## Application Workflow

1. Job seekers register and complete their profiles.
2. Employers register their companies.
3. Administrators verify and approve employers.
4. Approved employers create job postings.
5. Administrators review and approve job postings.
6. Job seekers search for available jobs.
7. The AI recommendation system suggests relevant opportunities.
8. Job seekers upload resumes and submit applications.
9. Employers review applicants using skill-matching insights.
10. Employers update application statuses.
11. Job seekers track their recruitment progress.

## Database Design

The system uses SQLite with SQLAlchemy ORM.

Main database entities:

- Administrators
- Users
- Employers
- Jobs
- Applications

Database relationships support employer job postings, candidate applications and recruitment management.

## Security Features

- Password hashing
- JWT-based authentication
- Role-based authorization
- Protected API endpoints
- Account status verification
- Input validation
- Duplicate application prevention
- Restricted resume file access
- Environment-based secret management
- File upload validation

Sensitive configuration files, local database records and uploaded resumes should not be committed to GitHub.

## Testing

The application has undergone manual functional testing covering:

- User registration and authentication
- Employer verification
- Job posting and approval
- Profile management
- Job application submission
- AI job recommendations
- Candidate skill matching
- Resume upload and analysis
- Application status updates
- Password management
- Accessibility controls
- Frontend production build and local preview

## Current Limitations

- AI recommendations depend on the quality of available skill information.
- Resume analysis supports text-based PDF documents.
- Scanned PDF resumes may require OCR support.
- AI matching scores are advisory and require human review.
- Existing JWT access tokens remain valid until expiration.
- Accessibility features require further formal WCAG compliance evaluation.
- Additional security and scalability testing is required before public deployment.

## Future Enhancements

- Advanced semantic job matching
- Multilingual accessibility support
- OCR-based resume processing
- Interview scheduling
- Email and application notifications
- Personalized career guidance
- Skill development recommendations
- Server-side token revocation
- Cloud deployment
- Advanced recruitment analytics
- Improved frontend performance through code splitting

## Expected Outcomes

CareerBridge AI provides an inclusive digital recruitment environment that helps job seekers discover suitable employment opportunities while enabling employers to identify candidates based on relevant skills and qualifications.

The platform aims to reduce employment barriers, improve recruitment efficiency and encourage equal employment opportunities through accessible technology and artificial intelligence.

## Conclusion

CareerBridge AI demonstrates how artificial intelligence, machine learning and full-stack web development can be combined to support inclusive employment.

By integrating accessible interfaces, skill-based recommendations, resume analysis and recruitment management, the platform provides a foundation for a more inclusive and equitable employment ecosystem.

## Developer

**Snehita**

GitHub: [snehitalekkala-max](https://github.com/snehitalekkala-max)

## Project Status

Core development completed.

Developed as an academic project to promote inclusive employment through artificial intelligence and accessible web technologies.

---

**CareerBridge AI — Bridging Talent and Opportunity**
