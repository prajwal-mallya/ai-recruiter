# routes/resumes.py
# =================
# Handles:
#   POST /api/upload-resumes      → recruiter uploads PDF/DOCX files
#   POST /api/set-job-description → recruiter pastes job description

import os
from pathlib import Path
from flask import Blueprint, request, jsonify, current_app
from werkzeug.utils import secure_filename
from state import state

# ── What is a Blueprint? ───────────────────────────────────────────
# A Blueprint is like a mini-app inside the main app
# It groups related routes together in one file
# Instead of putting ALL routes in app.py (messy!),
# we create separate blueprints and register them in app.py

resumes_bp = Blueprint("resumes", __name__, url_prefix="/api")
# "resumes"     = name of this blueprint (must be unique)
# __name__      = current file/module name
# url_prefix    = all routes in this blueprint start with /api
#                 so "/upload-resumes" becomes "/api/upload-resumes"


# ── Helper Function ────────────────────────────────────────────────

def _allowed(filename: str) -> bool:
    # Check if uploaded file has an allowed extension
    # We only accept: .pdf, .docx, .doc

    ext = Path(filename).suffix.lower().lstrip(".")
    # Path("resume.PDF").suffix = ".PDF"
    # .lower()                  = ".pdf"
    # .lstrip(".")               = "pdf"

    return ext in current_app.config["ALLOWED_EXTENSIONS"]
    # current_app = the running Flask app
    # config["ALLOWED_EXTENSIONS"] = {"pdf", "docx", "doc"}
    # "pdf" in {"pdf", "docx", "doc"} = True ✅
    # "exe" in {"pdf", "docx", "doc"} = False ❌


# ══════════════════════════════════════════════════════════════════
# ROUTE 1: POST /api/upload-resumes
# ══════════════════════════════════════════════════════════════════

@resumes_bp.post("/upload-resumes")
def upload_resumes():
    # @resumes_bp.post("/upload-resumes")
    # This DECORATOR does two things:
    #   1. Registers this function as a route handler
    #   2. Says: only respond to POST requests at /api/upload-resumes
    #
    # When the frontend sends files here, this function runs

    # ── Check files were actually sent ────────────────────────────
    if "resumes" not in request.files:
        return jsonify({"error": "No files found. Use key 'resumes'."}), 400
        # request.files = dictionary of all uploaded files
        # If no key called "resumes" exists → bad request
        # jsonify() converts a Python dict to a JSON response
        # 400 = HTTP "Bad Request" status code
        # Think of status codes like emoji reactions:
        #   200 = ✅ OK
        #   400 = ❌ Bad Request (your fault)
        #   404 = 🔍 Not Found
        #   500 = 💥 Server Error (our fault)

    files = request.files.getlist("resumes")
    # .getlist() gets ALL files uploaded with the key "resumes"
    # Even if only 1 file sent, returns a list: [file1]
    # If 3 files sent: [file1, file2, file3]

    if not files or all(f.filename == "" for f in files):
        return jsonify({"error": "No files selected."}), 400
        # all(condition for item in list)
        # = True if condition is True for EVERY item
        # If all filenames are empty → user submitted without selecting files

    saved = []    # filenames successfully saved
    errors = []   # filenames that failed

    # Get upload directory from app config
    upload_dir = Path(current_app.config["UPLOAD_FOLDER"])
    upload_dir.mkdir(parents=True, exist_ok=True)
    # Create the uploads/ folder if it doesn't exist
    # parents=True  = create parent folders too if needed
    # exist_ok=True = don't crash if folder already exists

    # Clear old session data so fresh results are generated
    state.uploaded_files = []
    state.results = []

    # ── Process each uploaded file ────────────────────────────────
    for file in files:
        # Loop through every file the user uploaded

        if file.filename == "":
            continue
            # "continue" skips to next loop iteration
            # Skip files with no name

        if not _allowed(file.filename):
            errors.append(f"{file.filename}: not allowed (use PDF/DOCX)")
            continue
            # Skip files with wrong type, record the error

        safe_name = secure_filename(file.filename)
        # secure_filename() sanitizes the filename
        # Removes dangerous characters that could be used for attacks
        # "../../etc/passwd" → "etc_passwd" (safe!)
        # "John's Resume (v2).pdf" → "Johns_Resume_v2_.pdf"

        dest = upload_dir / safe_name
        # Build the full destination path
        # Path("uploads") / "resume.pdf" = Path("uploads/resume.pdf")

        file.save(str(dest))
        # Actually write the file to disk at the destination path
        # str(dest) converts Path object to string

        state.uploaded_files.append(dest)
        # Remember this file path in our shared state
        # So /api/analyze can find it later

        saved.append(safe_name)
        # Remember the filename for the response

    if not saved:
        return jsonify({"error": "No valid files saved.", "details": errors}), 400

    # ── Success response ──────────────────────────────────────────
    return jsonify({
        "message": f"{len(saved)} resume(s) uploaded successfully.",
        # f-string: f"..." lets you put variables inside strings
        # len(saved) = number of files saved
        # Result: "3 resume(s) uploaded successfully."
        "files": saved,     # list of saved filenames
        "errors": errors,   # list of any errors (usually empty)
    }), 200
    # 200 = HTTP "OK" — everything worked!


# ══════════════════════════════════════════════════════════════════
# ROUTE 2: POST /api/set-job-description
# ══════════════════════════════════════════════════════════════════

@resumes_bp.post("/set-job-description")
def set_job_description():
    # Frontend sends: { "job_description": "We are looking for..." }
    # We save it to state so /analyze can use it

    data = request.get_json(silent=True)
    # get_json() parses the request body as JSON
    # silent=True = return None if body isn't valid JSON
    #               instead of crashing with an error

    if not data or "job_description" not in data:
        return jsonify({"error": "Send JSON with key 'job_description'."}), 400

    jd = data["job_description"].strip()
    # Get the text value and remove spaces from start/end
    # "  We are looking for a Python dev  " → "We are looking for a Python dev"

    if len(jd) < 20:
        return jsonify({"error": "Job description too short (min 20 chars)."}), 400
        # Enforce minimum length
        # A 5-word JD won't give the AI enough context to rank properly

    state.job_description = jd
    # Save to our shared state object
    # Now any other route can access it via: state.job_description

    state.results = []
    # Clear old results — JD changed, so old rankings are invalid

    return jsonify({
        "message": "Job description saved!",
        "length": len(jd)
    }), 200