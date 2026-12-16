# ai_engine/__init__.py
# =====================
# Makes ai_engine a Python package.
# Exports the main functions so routes can use them easily.

from ai_engine.ranker import rank_candidates, compute_analytics, CandidateResult
from ai_engine.extractor import extract_text, extract_name, extract_skills, generate_summary

__all__ = [
    "rank_candidates",      # Main function: takes files + JD, returns ranked list
    "compute_analytics",    # Takes ranked list, returns stats
    "CandidateResult",      # The data class for one candidate's result
    "extract_text",         # Reads PDF/DOCX and returns plain text
    "extract_name",         # Guesses candidate name from resume text
    "extract_skills",       # Finds known skills in resume text
    "generate_summary",     # Creates a 1-2 sentence summary
]