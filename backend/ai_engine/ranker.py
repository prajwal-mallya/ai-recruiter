# ranker.py
# =========
# This is the CORE AI file.
# It takes resume files + a job description,
# runs them through the AI model,
# and returns a ranked list of candidates.

from __future__ import annotations
# Allows type hints to reference classes defined later in the file

from dataclasses import dataclass, field
# dataclass = a decorator that auto-generates __init__, __repr__ etc
# for classes that just hold data (like a struct in C)
# field = used to set default values for dataclass fields

from pathlib import Path
from typing import List

import numpy as np
# numpy = numerical Python
# We use it to work with arrays of numbers (the embeddings)

from sentence_transformers import SentenceTransformer
# This is the AI model class
# SentenceTransformer can convert any text into a list of numbers (embedding)

from sklearn.metrics.pairwise import cosine_similarity
# cosine_similarity compares two embeddings
# Returns a value from 0.0 (completely different) to 1.0 (identical)

from ai_engine.extractor import extract_text, extract_name, extract_skills, generate_summary
# Import all our extraction functions from extractor.py


# ══════════════════════════════════════════════════════════════════
# MODEL LOADING
# ══════════════════════════════════════════════════════════════════

_MODEL_NAME = "all-MiniLM-L6-v2"
# The name of the AI model we're using
# "all-MiniLM-L6-v2" is a small but powerful sentence embedding model
# "MiniLM" = Mini Language Model (fast and efficient)
# "L6" = 6 layers deep
# "v2" = version 2
# It converts text into 384-dimensional vectors (384 numbers)
# It's only ~90MB — small enough to run on a regular laptop

_model = None
# Start with None — we haven't loaded the model yet
# We use "lazy loading" — only load when first needed
# Loading the model takes a few seconds, so we don't want to
# do it at import time (when the server starts)

def _get_model() -> SentenceTransformer:
    global _model
    # "global" means we're modifying the module-level _model variable
    # Without "global", Python would create a LOCAL variable named _model
    # and the module-level one would stay None forever

    if _model is None:
        # Only load the model if it hasn't been loaded yet
        _model = SentenceTransformer(_MODEL_NAME)
        # This downloads the model on first run (~90MB)
        # Then loads it into memory
        # Subsequent calls return the already-loaded model instantly

    return _model
    # Return the loaded model (either just loaded or from before)


# ══════════════════════════════════════════════════════════════════
# DATA CLASS: CandidateResult
# PURPOSE: A structured container for one candidate's results
# ══════════════════════════════════════════════════════════════════

@dataclass
# @dataclass automatically creates:
#   __init__(self, file, name, score, skills, summary, raw_score)
#   __repr__ for printing
# Without @dataclass we'd have to write all that manually

class CandidateResult:
    file:      str         # original filename e.g. "john_doe.pdf"
    name:      str         # extracted name e.g. "John Doe"
    score:     int         # percentage 0-100 e.g. 78
    skills:    List[str]   # list of skills e.g. ["Python", "Flask"]
    summary:   str         # generated summary sentence
    raw_score: float       # raw cosine similarity 0.0-1.0 (for sorting)

    def to_dict(self) -> dict:
        # Convert this object to a plain Python dictionary
        # We need this to send data as JSON to the frontend
        # JSON doesn't understand Python objects — only dicts, lists, strings, numbers
        return {
            "file":    self.file,
            "name":    self.name,
            "score":   self.score,
            "skills":  self.skills,
            "summary": self.summary,
        }
        # Note: raw_score is NOT included
        # The frontend doesn't need it — it's just for internal sorting


# ══════════════════════════════════════════════════════════════════
# MAIN FUNCTION: rank_candidates()
# PURPOSE: The star of the show — ranks all candidates
# ══════════════════════════════════════════════════════════════════

def rank_candidates(resume_paths: list, job_description: str) -> list:
    # resume_paths: list of file paths to resume files
    # job_description: the plain text job description
    # Returns: list of CandidateResult objects, sorted best to worst

    if not resume_paths:
        return []
        # If no files provided, return empty list immediately

    if not job_description.strip():
        raise ValueError("Job description cannot be empty.")
        # .strip() removes whitespace
        # If the JD is empty or just spaces, raise an error

    model = _get_model()
    # Load (or get already-loaded) AI model

    # ── Step 1: Embed the Job Description ─────────────────────────
    jd_embedding = model.encode(
        [job_description],          # list with one item (model expects a list)
        convert_to_numpy=True,      # return as numpy array (needed for cosine_similarity)
        show_progress_bar=False     # don't print a progress bar to the terminal
    )
    # jd_embedding shape: (1, 384)
    # That means: 1 document, 384 numbers per document
    # Think of it as: one row, 384 columns

    results = []
    # Will hold all CandidateResult objects

    # ── Step 2: Process each resume ───────────────────────────────
    for path in resume_paths:
        path = Path(path)       # ensure it's a Path object
        filename = path.name    # just the filename, not full path
        # Path("uploads/john_doe.pdf").name → "john_doe.pdf"

        # Try to extract text from the resume
        try:
            text = extract_text(path)
        except Exception as exc:
            # If extraction fails (corrupted file, image PDF, etc.)
            # Don't crash the whole app — just add an error entry
            results.append(CandidateResult(
                file=filename,
                name="Parse Error",
                score=0,
                skills=[],
                summary=f"Could not parse file: {exc}",
                raw_score=0.0,
            ))
            continue
            # continue = skip to the next resume in the loop

        # Handle empty resume text
        if not text.strip():
            results.append(CandidateResult(
                file=filename,
                name="Empty File",
                score=0,
                skills=[],
                summary="Resume appears to be empty or image-based.",
                raw_score=0.0,
            ))
            continue

        # ── Step 3: Embed this resume ──────────────────────────────
        resume_embedding = model.encode(
            [text],
            convert_to_numpy=True,
            show_progress_bar=False
        )
        # resume_embedding shape: (1, 384)

        # ── Step 4: Calculate similarity score ────────────────────
        raw_score = float(
            cosine_similarity(jd_embedding, resume_embedding)[0][0]
        )
        # cosine_similarity returns a 2D array: [[0.782]]
        # [0][0] gets the single number out of that nested array
        # float() converts numpy float to regular Python float

        score_pct = round(raw_score * 100)
        # Convert 0.782 → 78 (percentage, rounded to nearest integer)

        # ── Step 5: Extract structured info ───────────────────────
        name    = extract_name(text)
        skills  = extract_skills(text)
        summary = generate_summary(text, skills, score_pct)

        # ── Step 6: Store result ───────────────────────────────────
        results.append(CandidateResult(
            file=filename,
            name=name,
            score=score_pct,
            skills=skills,
            summary=summary,
            raw_score=raw_score,
        ))

    # ── Step 7: Sort by score (best first) ────────────────────────
    results.sort(key=lambda r: r.raw_score, reverse=True)
    # lambda r: r.raw_score = anonymous function that returns raw_score
    # Think of it as: "sort by this value"
    # reverse=True = highest first (descending order)

    return results


# ══════════════════════════════════════════════════════════════════
# ANALYTICS FUNCTION: compute_analytics()
# PURPOSE: Calculate summary stats from ranked results
# ══════════════════════════════════════════════════════════════════

def compute_analytics(results: list) -> dict:
    if not results:
        return {}

    scores = [r.score for r in results]
    # List comprehension: get score from every result
    # [78, 61, 45, 23] for example

    top = results[0]
    # First result = highest scored candidate (already sorted)

    # Count how many candidates fall in each score tier
    dist = {
        "Excellent (75+)": 0,
        "Good (55-74)":    0,
        "Moderate (35-54)":0,
        "Low (<35)":       0
    }
    for r in results:
        if r.score >= 75:   dist["Excellent (75+)"] += 1
        elif r.score >= 55: dist["Good (55-74)"]     += 1
        elif r.score >= 35: dist["Moderate (35-54)"] += 1
        else:               dist["Low (<35)"]         += 1

    # Count how often each skill appears across ALL candidates
    skill_freq = {}
    for r in results:
        for skill in r.skills:
            skill_freq[skill] = skill_freq.get(skill, 0) + 1
            # .get(skill, 0) = get value for skill, default to 0 if not found
            # Then add 1 to count this occurrence

    # Keep only top 15 most common skills
    top_skills = dict(
        sorted(skill_freq.items(), key=lambda x: x[1], reverse=True)[:15]
    )
    # sorted(...) sorts the dict items by value (count) descending
    # [:15] takes only top 15
    # dict(...) converts back to a dictionary

    return {
        "total_candidates":   len(results),
        "top_candidate": {
            "name":  top.name,
            "file":  top.file,
            "score": top.score,
        },
        "average_score":      round(sum(scores) / len(scores), 1),
        # sum(scores) / len(scores) = average
        # round(..., 1) = round to 1 decimal place
        "score_distribution": dist,
        "skill_distribution": top_skills,
    }