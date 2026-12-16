# routes/analysis.py
# ==================
# Handles:
#   GET /api/analyze   → run AI ranking, return ranked candidates
#   GET /api/analytics → return summary statistics

from flask import Blueprint, jsonify
from ai_engine import rank_candidates, compute_analytics
from state import state

analysis_bp = Blueprint("analysis", __name__, url_prefix="/api")


# ══════════════════════════════════════════════════════════════════
# ROUTE 1: GET /api/analyze
# ══════════════════════════════════════════════════════════════════

@analysis_bp.get("/analyze")
def analyze():
    # This is the most important route in the whole app!
    # It triggers the entire AI pipeline:
    #   1. Load uploaded resume files from state
    #   2. Load job description from state
    #   3. Run AI ranking (embeddings + cosine similarity)
    #   4. Return ranked candidates as JSON

    # ── Guard checks ──────────────────────────────────────────────
    if not state.uploaded_files:
        return jsonify({"error": "Upload resumes first via /api/upload-resumes"}), 400

    if not state.job_description:
        return jsonify({"error": "Set job description first via /api/set-job-description"}), 400

    # ── Run the AI ────────────────────────────────────────────────
    try:
        state.results = rank_candidates(
            state.uploaded_files,      # list of Path objects to resume files
            state.job_description      # the job description string
        )
        # rank_candidates() is our AI function from ranker.py
        # It:
        #   1. Converts each resume to an embedding (384 numbers)
        #   2. Converts JD to an embedding
        #   3. Computes cosine similarity for each resume
        #   4. Extracts name, skills, generates summary
        #   5. Returns sorted list of CandidateResult objects

    except Exception as exc:
        # If ANYTHING goes wrong in the AI pipeline, catch it
        # and return a helpful error instead of crashing
        return jsonify({"error": f"Analysis failed: {exc}"}), 500
        # 500 = Internal Server Error

    # ── Build response ────────────────────────────────────────────
    return jsonify({
        "total": len(state.results),
        # How many candidates were analyzed

        "candidates": [r.to_dict() for r in state.results],
        # Convert each CandidateResult object to a dictionary
        # [r.to_dict() for r in state.results] is a list comprehension
        # Same as:
        #   result_list = []
        #   for r in state.results:
        #       result_list.append(r.to_dict())
        # But shorter!
        #
        # Each dict looks like:
        # {
        #   "name": "John Doe",
        #   "file": "john.pdf",
        #   "score": 78,
        #   "skills": ["Python", "Flask"],
        #   "summary": "Excellent match..."
        # }
    }), 200


# ══════════════════════════════════════════════════════════════════
# ROUTE 2: GET /api/analytics
# ══════════════════════════════════════════════════════════════════

@analysis_bp.get("/analytics")
def analytics():
    # Returns summary statistics about the analysis
    # Used by the frontend charts/graphs section

    if not state.results:
        return jsonify({"error": "Run /api/analyze first."}), 400

    data = compute_analytics(state.results)
    # compute_analytics() is from ranker.py
    # It calculates:
    #   - total candidates
    #   - top candidate
    #   - average score
    #   - score distribution (how many excellent/good/moderate/low)
    #   - skill frequency (which skills appear most)

    return jsonify(data), 200