# AI Recruiter — AI-Powered Resume Screening Platform

An AI-powered resume screening platform that parses PDF/DOCX resumes, extracts candidate skills, and ranks candidates against a job description using semantic embeddings — so recruiters can shortlist faster.

## Tech Stack
- **Frontend:** Next.js, React, TypeScript, Tailwind CSS
- **Backend:** Python, Flask
- **AI/ML:** Sentence-Transformers (all-MiniLM-L6-v2 embeddings), scikit-learn cosine similarity, NLP
- **Parsing:** PyPDF2, python-docx

## Features
- Upload and parse resumes in PDF and DOCX formats
- Extract candidate skills and details automatically
- Rank candidates by semantic similarity to the job description
- Analytics dashboard and candidate search/filter
- Export results to CSV/JSON
- Job recommendations based on candidate profile

## How to Run

### Backend (Flask API — runs on port 5000)
```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
python run.py
```

### Frontend (Next.js — runs on port 3000)
```bash
cd frontend
npm install
npm run dev
```

Then open http://localhost:3000 in your browser.

## Author
**Prajwal Mallya** — Final-year Information Science & Engineering student, NIE Mysuru
Portfolio: https://prajwal-portfolio-chi.vercel.app
