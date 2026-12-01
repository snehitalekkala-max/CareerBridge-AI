import re

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


SKILL_ALIASES = {
    "js": "javascript",
    "react.js": "react",
    "reactjs": "react",
    "nodejs": "node.js",
    "node js": "node.js",
    "html5": "html",
    "css3": "css",
    "python3": "python",
    "restful api": "rest api",
    "restful apis": "rest api",
    "rest apis": "rest api",
    "ms excel": "microsoft excel",
    "excel": "microsoft excel"
}


def normalize_skills(skills):

    if not skills:
        return []

    if isinstance(skills, str):
        skills = re.split(r"[,;\n|]+", skills)

    if not isinstance(skills, list):
        return []

    normalized = []

    for skill in skills:

        skill = str(skill).strip().lower()

        skill = re.sub(r"\s+", " ", skill)

        skill = SKILL_ALIASES.get(skill, skill)

        if skill and skill not in normalized:
            normalized.append(skill)

    return normalized


def skill_tokenizer(document):

    return [
        skill.strip()
        for skill in document.split("|")
        if skill.strip()
    ]


def calculate_skill_matches(required_skills, candidates):

    required = normalize_skills(required_skills)

    if not required:
        return []

    if not candidates:
        return []

    candidate_skill_lists = [
        normalize_skills(candidate.get("skills"))
        for candidate in candidates
    ]

    documents = [
        "|".join(required)
    ] + [
        "|".join(skills)
        for skills in candidate_skill_lists
    ]

    vectorizer = TfidfVectorizer(
        tokenizer=skill_tokenizer,
        token_pattern=None,
        lowercase=False
    )

    vectors = vectorizer.fit_transform(documents)

    similarity_scores = cosine_similarity(
        vectors[0:1],
        vectors[1:]
    ).flatten()

    required_set = set(required)

    results = []

    for index, candidate in enumerate(candidates):

        candidate_skills = candidate_skill_lists[index]

        candidate_set = set(candidate_skills)

        matched_skills = sorted(
            required_set.intersection(candidate_set)
        )

        missing_skills = sorted(
            required_set.difference(candidate_set)
        )

        additional_skills = sorted(
            candidate_set.difference(required_set)
        )

        similarity_score = round(
            float(similarity_scores[index]) * 100,
            2
        )

        skill_coverage = round(
            len(matched_skills) / len(required) * 100,
            2
        )

        results.append({

            **candidate,

            "similarity_score": similarity_score,

            "skill_coverage": skill_coverage,

            "matched_skills": matched_skills,

            "missing_skills": missing_skills,

            "additional_skills": additional_skills,

            "normalized_skills": candidate_skills,

            "total_required_skills": len(required),

            "total_matched_skills": len(matched_skills),

            "has_skill_data": bool(candidate_skills)

        })

    results.sort(
        key=lambda item: (
            -item["similarity_score"],
            -item["skill_coverage"],
            item["application_id"]
        )
    )

    return results