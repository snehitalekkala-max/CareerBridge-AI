# CareerBridge AI

### Bridging Talent and Opportunity

AI Powered Inclusive Employment Platform for Persons with Disabilities.

## About the Project

CareerBridge AI is an inclusive employment platform designed to bridge the gap between persons with disabilities and employers offering accessible and inclusive job opportunities.

The platform aims to leverage artificial intelligence to provide personalized job recommendations, resume analysis, skill-based matching and accessible recruitment services.

It promotes equal employment opportunities by focusing on candidates' skills, qualifications and professional capabilities.

## Project Objectives

- Promote equal and inclusive employment opportunities.
- Connect job seekers with inclusive employers.
- Provide accessible and user-friendly interfaces.
- Recommend suitable jobs using artificial intelligence.
- Simplify recruitment and application management.
- Ensure secure authentication and data management.

## Key Features

### Admin Portal

- Secure administrator authentication
- Administrative dashboard
- User management
- Employer management
- Employer approval and rejection
- Account activation and deactivation
- Search and filtering
- Employer profile verification

### Job Seeker Portal (Planned)

- User registration and authentication
- Personal profile management
- Resume uploading and analysis
- AI-powered job recommendations
- Job search and filtering
- Application tracking

### Employer Portal (Planned)

- Employer registration and authentication
- Company profile management
- Inclusive job posting
- Candidate management
- Application review
- Accessibility and accommodation information

### Accessibility Features

- Adjustable font size
- High-contrast mode
- Text-to-speech support
- Keyboard navigation support
- Responsive user interface

### Artificial Intelligence Features (Planned)

- Skill-based job matching
- Resume analysis
- Personalized job recommendations
- TF-IDF vectorization
- Cosine similarity
- Skill gap identification

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS |
| Backend | Python, Flask |
| Database | SQLite |
| ORM | Flask-SQLAlchemy |
| Authentication | JWT |
| Machine Learning (Planned) | Scikit-learn |
| Data Processing | Pandas, NumPy |
| Resume Processing (Planned) | PyPDF |
| Data Visualization | Recharts |
| API Communication | Axios, REST API |
| Version Control | Git and GitHub |

## System Architecture

The platform follows a modular client-server architecture. The React frontend communicates with the Flask backend through REST APIs. The backend manages authentication, business logic and database operations using SQLite.

## Project Structure

```text
CareerBridge-AI/
├── backend/
│   ├── app/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── config.py
│   │   └── extensions.py
│   ├── create_admin.py
│   ├── seed_users.py
│   ├── seed_employers.py
│   ├── requirements.txt
│   └── run.py
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── styles/
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/snehitalekkala-max/CareerBridge-AI.git
cd CareerBridge-AI
```

### 2. Backend Setup

```powershell
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Generate a secure JWT secret key:

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

Create a `.env` file inside the backend folder:

```env
JWT_SECRET_KEY=your_generated_secret_key
DATABASE_URL=sqlite:///careerbridge.db
```

Replace the placeholder with the generated secret key.

Create an administrator account:

```bash
python create_admin.py
```

Optionally, populate the database with fictional sample records:

```bash
python seed_users.py
python seed_employers.py
```

Start the backend server:

```bash
python run.py
```

Backend URL: http://127.0.0.1:5000

### 3. Frontend Setup

Open another terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: http://localhost:5173

## Security Features

- JWT-based authentication
- Password hashing
- Role-based access control
- Protected administrator APIs
- Account status management
- Environment-based secret configuration
- Exclusion of sensitive files from version control

## Development Status

| Module | Status |
|---|---|
| Homepage | Completed |
| Accessibility Features | Completed |
| Admin Authentication | Completed |
| Admin Dashboard UI | Completed |
| Manage Users | Completed |
| Manage Employers | Completed |
| Manage Jobs | Pending |
| Manage Applications | Pending |
| Reports and Analytics | Pending |
| Employer Portal | Pending |
| Job Seeker Portal | Pending |
| AI Job Recommendation | Pending |
| AI Resume Analysis | Pending |

## Future Enhancements

- Intelligent job recommendation engine
- AI-powered resume analysis
- Personalized skill development recommendations
- Accessible interview scheduling
- Multilingual support
- Email notifications
- Advanced recruitment analytics
- Cloud deployment

## Ethical AI and Inclusivity

CareerBridge AI aims to promote fair and inclusive recruitment. Job recommendations will focus on relevant skills, qualifications and experience rather than using disability status to reduce a candidate's employability score.

Accessibility preferences and accommodation requirements should be handled respectfully and securely.

## Conclusion

CareerBridge AI aims to create an accessible, intelligent and inclusive employment ecosystem that empowers persons with disabilities and helps employers discover qualified talent.

---

**CareerBridge AI — Bridging Talent and Opportunity**

Developed as an academic project.