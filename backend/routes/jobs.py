# routes/jobs.py
# ==============
# GET /api/jobs?skills=Python,Flask,SQL&candidate=John Doe
#
# Searches JSearch API (Indeed + LinkedIn data) for real job listings
# based on the candidate's extracted skills.
# Returns top 5 most relevant jobs with title, company, salary, apply link.

import os
import requests
from flask import Blueprint, request, jsonify
from dotenv import load_dotenv

# Load .env file so we can read RAPIDAPI_KEY
load_dotenv()

jobs_bp = Blueprint("jobs", __name__, url_prefix="/api")

# ── JSearch API config ────────────────────────────────────────────
RAPIDAPI_KEY  = os.getenv("RAPIDAPI_KEY", "")
RAPIDAPI_HOST = "jsearch.p.rapidapi.com"
JSEARCH_URL   = "https://jsearch.p.rapidapi.com/search"


@jobs_bp.get("/jobs")
def get_jobs():
    """
    GET /api/jobs?skills=Python,Flask,SQL&location=India

    Takes a candidate's skills and finds real job listings.

    Query params:
      skills   = comma-separated skills  e.g. "Python,Flask,SQL"
      location = job location            e.g. "India" (default: "India")
      page     = page number             e.g. 1 (default: 1)

    Returns list of job objects:
    [
      {
        "title":        "Senior Python Developer",
        "company":      "Google",
        "location":     "Bangalore, India",
        "salary":       "$80,000 - $120,000",
        "apply_link":   "https://...",
        "posted":       "3 days ago",
        "employment_type": "FULLTIME"
      }
    ]
    """

    # ── Validate API key ──────────────────────────────────────────
    if not RAPIDAPI_KEY:
        return jsonify({
            "error": "RAPIDAPI_KEY not set in .env file.",
            "jobs":  []
        }), 500

    # ── Read query parameters ─────────────────────────────────────
    skills_raw = request.args.get("skills", "")
    location   = request.args.get("location", "India")
    page       = request.args.get("page", "1")

    if not skills_raw:
        return jsonify({"error": "No skills provided.", "jobs": []}), 400

    # ── Build search query ────────────────────────────────────────
    # Take top 3 skills to build a focused search query
    # e.g. skills = "Python,Flask,SQL,Docker,AWS"
    # query = "Python Flask developer"
    skills_list = [s.strip() for s in skills_raw.split(",") if s.strip()]
    top_skills  = skills_list[:3]
    query       = " ".join(top_skills) + " developer"
    # e.g. "Python Flask SQL developer"

    # ── Call JSearch API ──────────────────────────────────────────
    headers = {
        "X-RapidAPI-Key":  RAPIDAPI_KEY,
        "X-RapidAPI-Host": RAPIDAPI_HOST,
        "Content-Type":    "application/json",
    }

    params = {
        "query":              query,
        "page":               page,
        "num_pages":          "1",
        "country":            "in",        # India jobs
        "date_posted":        "month",     # posted in last month
        "employment_types":   "FULLTIME",  # full time jobs only
    }

    try:
        response = requests.get(
            JSEARCH_URL,
            headers=headers,
            params=params,
            timeout=10   # don't wait more than 10 seconds
        )

        # Check if API call succeeded
        if response.status_code != 200:
            return jsonify({
                "error":  f"JSearch API error: {response.status_code}",
                "detail": response.text,
                "jobs":   []
            }), 502

        data = response.json()

        # ── Parse and clean the jobs ──────────────────────────────
        raw_jobs = data.get("data", [])
        jobs     = []

        for job in raw_jobs[:5]:   # only top 5 jobs
            # Extract salary info
            # JSearch gives min/max salary separately
            min_sal = job.get("job_min_salary")
            max_sal = job.get("job_max_salary")
            sal_cur = job.get("job_salary_currency", "USD")
            sal_per = job.get("job_salary_period", "")

            if min_sal and max_sal:
                salary = f"{sal_cur} {int(min_sal):,} – {int(max_sal):,} / {sal_per}"
            elif min_sal:
                salary = f"{sal_cur} {int(min_sal):,}+ / {sal_per}"
            else:
                salary = "Salary not disclosed"

            # Build clean job object
            jobs.append({
                "title":            job.get("job_title", "Unknown Title"),
                "company":          job.get("employer_name", "Unknown Company"),
                "company_logo":     job.get("employer_logo", ""),
                "location":         job.get("job_city", "") + ", " + job.get("job_country", ""),
                "salary":           salary,
                "apply_link":       job.get("job_apply_link", "#"),
                "posted":           job.get("job_posted_at_datetime_utc", ""),
                "employment_type":  job.get("job_employment_type", "FULLTIME"),
                "description":      (job.get("job_description", "")[:200] + "...")
                                    if job.get("job_description") else "",
                "required_skills":  job.get("job_required_skills", []) or [],
                "is_remote":        job.get("job_is_remote", False),
            })

        return jsonify({
            "total":  len(jobs),
            "query":  query,
            "jobs":   jobs,
        }), 200

    except requests.exceptions.Timeout:
        return jsonify({
            "error": "Job search timed out. Please try again.",
            "jobs":  []
        }), 504

    except requests.exceptions.ConnectionError:
        return jsonify({
            "error": "Cannot connect to job search service.",
            "jobs":  []
        }), 503

    except Exception as exc:
        return jsonify({
            "error": f"Unexpected error: {str(exc)}",
            "jobs":  []
        }), 500