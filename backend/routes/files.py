# routes/files.py
# ===============
# Handles:
#   GET /api/resume/<filename> → serve resume file for browser preview

import os
from pathlib import Path
from flask import Blueprint, send_from_directory, jsonify, current_app

files_bp = Blueprint("files", __name__, url_prefix="/api")


@files_bp.get("/resume/<path:filename>")
def get_resume(filename: str):
    # <path:filename> is a URL parameter
    # "path:" means it can contain slashes
    # Example: GET /api/resume/john_doe.pdf
    #          filename = "john_doe.pdf"

    upload_dir = os.path.abspath(current_app.config["UPLOAD_FOLDER"])
    # os.path.abspath() converts relative path to absolute path
    # "uploads" → "C:\Users\...\backend\uploads"
    # We need the absolute path for send_from_directory()

    file_path = Path(upload_dir) / filename

    if not file_path.exists():
        return jsonify({"error": f"File '{filename}' not found."}), 404
        # 404 = Not Found

    suffix = file_path.suffix.lower()

    if suffix == ".pdf":
        mimetype = "application/pdf"
        as_attachment = False
        # as_attachment=False = show file INLINE in browser
        # PDF files can be displayed directly in the browser tab
    else:
        mimetype = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        as_attachment = True
        # as_attachment=True = trigger a file DOWNLOAD
        # Word files can't be previewed in browser, so we download them

    return send_from_directory(
        upload_dir,          # folder to serve from
        filename,            # filename to serve
        mimetype=mimetype,   # tells browser what type of file this is
        as_attachment=as_attachment,
    )
    # send_from_directory() is a Flask function that safely serves files
    # It automatically prevents directory traversal attacks
    # (someone can't request "../../../passwords.txt")