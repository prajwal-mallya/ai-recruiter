# app.py
# ======
# Flask Application Factory
# Creates and configures the entire Flask app

import os
from flask import Flask
from flask_cors import CORS

from routes.resumes  import resumes_bp
from routes.analysis import analysis_bp
from routes.files    import files_bp
from routes.export   import export_bp
from routes.jobs     import jobs_bp      # ← NEW: job recommendations


def create_app(upload_folder: str = "uploads") -> Flask:
    app = Flask(__name__)

    # ── Config ────────────────────────────────────────────────────
    app.config["UPLOAD_FOLDER"]       = upload_folder
    app.config["MAX_CONTENT_LENGTH"]  = 50 * 1024 * 1024   # 50MB max
    app.config["ALLOWED_EXTENSIONS"]  = {"pdf", "docx", "doc"}

    # ── CORS ──────────────────────────────────────────────────────
    # Allows frontend (localhost:3000) to call our API
    CORS(app, resources={
        r"/*": {
            "origins": [
                "http://localhost:3000",
                "http://127.0.0.1:3000",
            ]
        }
    })

    # ── Create uploads folder ─────────────────────────────────────
    os.makedirs(upload_folder, exist_ok=True)

    # ── Register all blueprints ───────────────────────────────────
    app.register_blueprint(resumes_bp)    # /api/upload-resumes, /api/set-job-description
    app.register_blueprint(analysis_bp)   # /api/analyze, /api/analytics
    app.register_blueprint(files_bp)      # /api/resume/<filename>
    app.register_blueprint(export_bp)     # /api/export-csv, /api/export-json
    app.register_blueprint(jobs_bp)       # /api/jobs  ← NEW

    # ── Health check ──────────────────────────────────────────────
    @app.get("/health")
    def health():
        return {
            "status":  "ok",
            "service": "AI Recruiter API",
            "version": "1.1.0",
            "features": ["resume-ranking", "job-recommendations"]
        }

    # ── Security headers ──────────────────────────────────────────
    @app.after_request
    def add_headers(response):
        response.headers["X-Content-Type-Options"] = "nosniff"
        return response

    return app