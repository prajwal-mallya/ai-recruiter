# routes/export.py
# ================
# Handles:
#   GET /api/export-csv  → download results as .csv file
#   GET /api/export-json → download results as .json file

import csv
import io
import json
import datetime
from flask import Blueprint, Response, jsonify
from state import state

export_bp = Blueprint("export", __name__, url_prefix="/api")


@export_bp.get("/export-csv")
def export_csv():
    if not state.results:
        return jsonify({"error": "No results to export. Run /api/analyze first."}), 400

    output = io.StringIO()
    # io.StringIO() creates an in-memory text buffer
    # Like a temporary file that exists only in RAM
    # We write CSV text to it, then send it as a download
    # No actual file is created on disk!

    writer = csv.writer(output)
    # csv.writer handles all the CSV formatting:
    # - adding commas between values
    # - wrapping strings in quotes if they contain commas
    # - handling special characters

    # Write header row
    writer.writerow(["Rank", "Name", "File", "Score (%)", "Skills", "Summary"])

    # Write one row per candidate
    for i, r in enumerate(state.results, start=1):
        # enumerate() gives us: (1, result1), (2, result2), (3, result3)...
        # start=1 means ranking starts at 1 not 0
        writer.writerow([
            i,                        # rank number
            r.name,                   # "John Doe"
            r.file,                   # "john.pdf"
            r.score,                  # 78
            ", ".join(r.skills),      # "Python, Flask, SQL"
            r.summary,                # "Excellent match..."
        ])

    csv_content = output.getvalue()
    # Get everything we wrote as one big string
    output.close()

    return Response(
        csv_content,
        mimetype="text/csv",
        # Tells browser this is a CSV file
        headers={
            "Content-Disposition": "attachment; filename=candidate-rankings.csv"
            # "attachment" = download this file (don't display it)
            # "filename=..." = suggest this filename for the download
        }
    )


@export_bp.get("/export-json")
def export_json():
    if not state.results:
        return jsonify({"error": "No results to export."}), 400

    data = {
        "exported_at": datetime.datetime.utcnow().isoformat() + "Z",
        # Current time in ISO format: "2024-03-27T10:30:00Z"
        # The "Z" means UTC timezone
        "total": len(state.results),
        "candidates": [r.to_dict() for r in state.results],
    }

    return Response(
        json.dumps(data, indent=2),
        # json.dumps() converts Python dict to JSON string
        # indent=2 makes it pretty-printed (human readable)
        mimetype="application/json",
        headers={
            "Content-Disposition": "attachment; filename=candidate-rankings.json"
        }
    )