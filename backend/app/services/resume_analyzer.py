
import re
import unicodedata

from pypdf import PdfReader


# Technical skill dictionary

SKILL_CATEGORIES = {

    "Programming Languages": [
        "Python",
        "Java",
        "JavaScript",
        "TypeScript",
        "C",
        "C++",
        "C#",
        "PHP",
        "Ruby",
        "Go",
        "Kotlin",
        "Swift",
        "R"
    ],

    "Frontend Development": [
        "HTML",
        "HTML5",
        "CSS",
        "CSS3",
        "React",
        "Angular",
        "Vue.js",
        "Bootstrap",
        "Tailwind CSS",
        "Next.js",
        "Vite"
    ],

    "Backend Development": [
        "Flask",
        "Django",
        "FastAPI",
        "Node.js",
        "Express.js",
        "Spring Boot",
        "REST API",
        "GraphQL",
        "SQLAlchemy"
    ],

    "Database Technologies": [
        "SQL",
        "MySQL",
        "SQLite",
        "PostgreSQL",
        "MongoDB",
        "Oracle",
        "Redis",
        "Firebase"
    ],

    "AI and Machine Learning": [
        "Machine Learning",
        "Deep Learning",
        "Artificial Intelligence",
        "Natural Language Processing",
        "NLP",
        "Computer Vision",
        "Scikit-learn",
        "TensorFlow",
        "PyTorch",
        "Keras",
        "NumPy",
        "Pandas",
        "Matplotlib",
        "OpenCV",
        "TF-IDF",
        "Cosine Similarity"
    ],

    "Cloud and DevOps": [
        "AWS",
        "Azure",
        "Google Cloud",
        "Docker",
        "Kubernetes",
        "Jenkins",
        "Linux",
        "CI/CD"
    ],

    "Tools and Technologies": [
        "Git",
        "GitHub",
        "VS Code",
        "Postman",
        "Figma",
        "Power BI",
        "Tableau",
        "Microsoft Excel",
        "Jupyter Notebook",
        "Selenium"
    ],

    "Professional Skills": [
        "Communication",
        "Teamwork",
        "Problem Solving",
        "Leadership",
        "Time Management",
        "Critical Thinking",
        "Adaptability",
        "Project Management"
    ]

}


# Common skill aliases

SKILL_ALIASES = {

    "React": ["React.js", "ReactJS"],

    "Node.js": ["NodeJS", "Node JS"],

    "Vue.js": ["VueJS", "Vue JS"],

    "Express.js": ["ExpressJS", "Express JS"],

    "Next.js": ["NextJS", "Next JS"],

    "Scikit-learn": ["sklearn", "scikit learn"],

    "Tailwind CSS": ["TailwindCSS", "Tailwind"],

    "REST API": ["REST APIs", "RESTful API"],

    "Problem Solving": ["Problem-Solving"],

    "JavaScript": ["Java Script"],

    "PostgreSQL": ["Postgres"]

}


# Normalize text

def normalize_text(text):

    text = unicodedata.normalize("NFKC", text)

    text = text.replace("\u00a0", " ")

    text = re.sub(r"[ \t]+", " ", text)

    return text.strip()


# Match complete skill names

def contains_skill(text, skill):

    pattern = (
        r"(?<![\w+#])"
        + re.escape(skill)
        + r"(?![\w+#])"
    )

    return bool(
        re.search(
            pattern,
            text,
            re.IGNORECASE
        )
    )


# Extract text from PDF

def extract_pdf_text(path):

    reader = PdfReader(path)

    if reader.is_encrypted:
        raise ValueError(
            "Password-protected PDFs are not supported."
        )

    if not 1 <= len(reader.pages) <= 20:
        raise ValueError(
            "Resume must contain between 1 and 20 pages."
        )

    text = "\n".join(
        page.extract_text() or ""
        for page in reader.pages
    )

    text = normalize_text(text)

    if not text:
        raise ValueError(
            "No readable text found. "
            "Please upload a text-based PDF resume."
        )

    if len(text) > 100000:
        raise ValueError(
            "Resume contains too much text to analyze."
        )

    return {
        "text": text,
        "page_count": len(reader.pages),
        "word_count": len(text.split())
    }


# Detect skills by category

def detect_skills(text):

    detected_skills = set()

    categorized_skills = {}

    for category, skills in SKILL_CATEGORIES.items():

        found = []

        for skill in skills:

            names = [
                skill,
                *SKILL_ALIASES.get(skill, [])
            ]

            # Reduce false positives for short languages
            # such as C, R and Go.

            if skill in {"C", "R", "Go"}:

                pattern = (
                    r"(?<![\w+#])"
                    + re.escape(skill)
                    + r"(?![\w+#])"
                )

                matched = bool(
                    re.search(pattern, text)
                )

            else:

                matched = any(
                    contains_skill(text, name)
                    for name in names
                )

            if matched:

                found.append(skill)

                detected_skills.add(skill)

        if found:

            categorized_skills[category] = sorted(found)

    return (
        sorted(detected_skills),
        categorized_skills
    )


# Identify resume section headings

def has_section(text, headings):

    pattern = (
        r"^\s*(?:"
        + "|".join(
            re.escape(heading)
            for heading in headings
        )
        + r")\s*:?\s*$"
    )

    return bool(
        re.search(
            pattern,
            text,
            re.IGNORECASE | re.MULTILINE
        )
    )


# Analyze resume sections

def analyze_sections(text, detected_skills):

    email_found = bool(
        re.search(
            r"\b[A-Za-z0-9._%+-]+"
            r"@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b",
            text
        )
    )

    phone_found = bool(
        re.search(
            r"(?<!\d)(?:\+91[\s-]?)?"
            r"[6-9]\d{4}[\s-]?\d{5}(?!\d)",
            text
        )
    )

    sections = [

        {
            "name": "Contact Information",
            "detected": email_found or phone_found,
            "weight": 20,
            "optional": False,
            "suggestion": (
                "Include a professional email address "
                "or contact number."
            )
        },

        {
            "name": "Professional Summary",
            "detected": has_section(
                text,
                [
                    "Summary",
                    "Professional Summary",
                    "Career Objective",
                    "Objective",
                    "Profile",
                    "About Me"
                ]
            ),
            "weight": 15,
            "optional": False,
            "suggestion": (
                "Add a short professional summary "
                "describing your skills and career goals."
            )
        },

        {
            "name": "Education",
            "detected": has_section(
                text,
                [
                    "Education",
                    "Academic Background",
                    "Academic Qualifications",
                    "Educational Qualifications"
                ]
            ),
            "weight": 20,
            "optional": False,
            "suggestion": (
                "Include your educational qualifications "
                "and relevant academic achievements."
            )
        },

        {
            "name": "Technical Skills",
            "detected": bool(detected_skills) or has_section(
                text,
                [
                    "Skills",
                    "Technical Skills",
                    "Core Competencies",
                    "Technical Expertise"
                ]
            ),
            "weight": 25,
            "optional": False,
            "suggestion": (
                "Add a clear skills section containing "
                "your relevant professional skills."
            )
        },

        {
            "name": "Experience",
            "detected": has_section(
                text,
                [
                    "Experience",
                    "Work Experience",
                    "Professional Experience",
                    "Internships",
                    "Internship",
                    "Employment History"
                ]
            ),
            "weight": 0,
            "optional": True,
            "suggestion": (
                "Include relevant work experience or "
                "internships if available."
            )
        },

        {
            "name": "Projects",
            "detected": has_section(
                text,
                [
                    "Projects",
                    "Academic Projects",
                    "Personal Projects",
                    "Project Experience"
                ]
            ),
            "weight": 0,
            "optional": True,
            "suggestion": (
                "Include relevant academic or personal "
                "projects if available."
            )
        },

        {
            "name": "Certifications",
            "detected": has_section(
                text,
                [
                    "Certifications",
                    "Certificates",
                    "Courses",
                    "Training and Certifications"
                ]
            ),
            "weight": 0,
            "optional": True,
            "suggestion": (
                "Mention relevant certifications "
                "or training if available."
            )
        }

    ]

    return sections


# Normalize profile skills for comparison

def normalize_profile_skills(value):

    if not value:
        return []

    return sorted({
        skill.strip()
        for skill in re.split(r"[,;\n]+", value)
        if skill.strip()
    })


def canonical_skill(skill):

    value = skill.strip().casefold()

    for canonical, aliases in SKILL_ALIASES.items():

        names = [canonical, *aliases]

        if value in {
            name.casefold()
            for name in names
        }:

            return canonical.casefold()

    return value


# Complete resume analysis

def analyze_resume(path, profile_skills=""):

    extracted = extract_pdf_text(path)

    text = extracted["text"]

    detected_skills, categorized_skills = detect_skills(
        text
    )

    sections = analyze_sections(
        text,
        detected_skills
    )

    # Calculate document completeness.
    # Optional sections do not reduce the score.

    total_weight = sum(
        section["weight"]
        for section in sections
    )

    detected_weight = sum(
        section["weight"]
        for section in sections
        if section["detected"]
    )

    completeness_score = round(
        detected_weight / total_weight * 100
    )

    profile_skill_list = normalize_profile_skills(
        profile_skills
    )

    profile_skill_set = {
        canonical_skill(skill)
        for skill in profile_skill_list
    }

    resume_skill_set = {
        canonical_skill(skill)
        for skill in detected_skills
    }

    matched_skills = [
        skill
        for skill in detected_skills
        if canonical_skill(skill) in profile_skill_set
    ]

    new_skills = [
        skill
        for skill in detected_skills
        if canonical_skill(skill) not in profile_skill_set
    ]

    profile_only_skills = [
        skill
        for skill in profile_skill_list
        if canonical_skill(skill) not in resume_skill_set
    ]


    # Generate improvement suggestions

    suggestions = []

    for section in sections:

        if not section["detected"]:

            suggestions.append({
                "category": section["name"],
                "message": section["suggestion"],
                "priority": (
                    "Optional"
                    if section["optional"]
                    else "Recommended"
                )
            })

    if new_skills:

        suggestions.append({
            "category": "Profile Skills",
            "message": (
                "Review the newly detected skills and "
                "add only those you genuinely possess "
                "to your professional profile."
            ),
            "priority": "Recommended"
        })

    if profile_only_skills:

        suggestions.append({
            "category": "Skill Consistency",
            "message": (
                "Review skills listed in your profile "
                "but not detected in your resume. "
                "Include them if relevant and accurate."
            ),
            "priority": "Optional"
        })

    if extracted["word_count"] < 100:

        suggestions.append({
            "category": "Resume Content",
            "message": (
                "Consider adding more detail about "
                "your qualifications and achievements."
            ),
            "priority": "Optional"
        })

    if extracted["page_count"] > 3:

        suggestions.append({
            "category": "Resume Length",
            "message": (
                "Consider keeping your resume concise "
                "and focused on relevant information."
            ),
            "priority": "Optional"
        })

    suggestions.append({
        "category": "Achievements",
        "message": (
            "Where appropriate, describe project results "
            "and achievements using specific examples."
        ),
        "priority": "Optional"
    })


    return {

        "algorithm": (
            "PDF Text Extraction and "
            "Rule-Based NLP Skill Detection"
        ),

        "completeness_score": completeness_score,

        "page_count": extracted["page_count"],

        "word_count": extracted["word_count"],

        "total_detected_skills": len(detected_skills),

        "detected_skills": detected_skills,

        "categorized_skills": categorized_skills,

        "profile_skills": profile_skill_list,

        "matched_skills": matched_skills,

        "new_skills": new_skills,

        "profile_only_skills": profile_only_skills,

        "sections": sections,

        "sections_detected": sum(
            1 for section in sections
            if section["detected"]
        ),

        "total_sections": len(sections),

        "suggestions": suggestions,

        "total_suggestions": len(suggestions),

        "disclaimer": (
            "This analysis uses automated text and "
            "keyword detection. Results may be incomplete. "
            "The completeness score is not an employability "
            "score or a hiring decision."
        )

    }
