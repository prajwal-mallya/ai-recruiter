# state.py
# ========
# Shared in-memory state for the application.
#
# WHY DO WE NEED THIS?
# HTTP is "stateless" — each request knows nothing about previous requests.
# When the frontend calls /upload-resumes, then later calls /analyze,
# the /analyze route needs to know what files were uploaded.
# We store that information here, in memory, so all routes can access it.
#
# ⚠️ IMPORTANT: This resets every time the server restarts.
# In production, you'd use a database (PostgreSQL) or Redis instead.

from __future__ import annotations
# This allows us to use type hints that reference the class before it's defined
# e.g., "list[CandidateResult]" before CandidateResult is fully loaded

from pathlib import Path
# pathlib is Python's modern way of working with file paths
# Path objects are smarter than plain strings:
#   Path("uploads") / "resume.pdf"  →  "uploads/resume.pdf"
# Works on Windows AND Mac/Linux automatically

from ai_engine import CandidateResult
# Import our CandidateResult dataclass from the ai_engine package
# (We'll build this in Lesson 3)


class AppState:
    # A CLASS is a blueprint for creating objects
    # Think of a class like a cookie cutter, and an object as the cookie

    def __init__(self) -> None:
        # __init__ is the CONSTRUCTOR — it runs when we create an AppState object
        # "self" refers to the object being created
        # "-> None" means this function returns nothing

        self.uploaded_files: list[Path] = []
        # Stores the file paths of uploaded resumes
        # e.g., [Path("uploads/john.pdf"), Path("uploads/jane.docx")]
        # list[Path] = a list where each item is a Path object
        # = [] means start with an empty list

        self.job_description: str = ""
        # Stores the job description text the recruiter typed
        # str = it's a string
        # = "" means start with empty string

        self.results: list[CandidateResult] = []
        # Stores the ranked results after analysis
        # Each item is a CandidateResult object (name, score, skills, summary)
        # = [] means start empty (no analysis done yet)

        self.upload_folder: str = "uploads"
        # The folder name where files are saved
        # Stored here so all routes can access it

    def reset(self) -> None:
        # A method to clear all data
        # Useful if we want to start a fresh screening session
        self.uploaded_files  = []
        self.job_description = ""
        self.results         = []


# Create ONE instance of AppState
# This is the SINGLETON pattern — only one whiteboard exists
# All routes import THIS same object, so they all share the same data
state = AppState()

# HOW THIS WORKS:
# routes/resumes.py does:   from state import state
#                           state.uploaded_files = [...]
#
# routes/analysis.py does:  from state import state
#                           files = state.uploaded_files  ← sees the same data!
#
# They both import the SAME object, so changes in one are visible in the other


