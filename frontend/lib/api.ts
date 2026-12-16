/**
 * lib/api.ts
 * ==========
 * Typed API client for the Flask backend.
 * All fetch calls are centralized here — no fetch() scattered through components.
 */

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

// ── Types ────────────────────────────────────────────────────────────────────

export interface Candidate {
  file: string;
  name: string;
  score: number;        // 0-100
  skills: string[];
  summary: string;
}

export interface AnalyzeResponse {
  total: number;
  candidates: Candidate[];
}

export interface Analytics {
  total_candidates: number;
  top_candidate: { name: string; file: string; score: number };
  average_score: number;
  score_distribution: Record<string, number>;
  skill_distribution: Record<string, number>;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

async function handleResponse<T>(res: Response): Promise<T> {
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error ?? `HTTP ${res.status}`);
  }
  return json as T;
}

// ── API functions ─────────────────────────────────────────────────────────────

/** Upload an array of File objects */
export async function uploadResumes(files: File[]): Promise<{ message: string; files: string[] }> {
  const form = new FormData();
  files.forEach((f) => form.append("resumes", f));
  const res = await fetch(`${BASE_URL}/upload-resumes`, { method: "POST", body: form });
  return handleResponse(res);
}

/** Set the active job description */
export async function setJobDescription(jd: string): Promise<{ message: string }> {
  const res = await fetch(`${BASE_URL}/set-job-description`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ job_description: jd }),
  });
  return handleResponse(res);
}

/** Run analysis — returns ranked candidates */
export async function analyze(): Promise<AnalyzeResponse> {
  const res = await fetch(`${BASE_URL}/analyze`);
  return handleResponse(res);
}

/** Fetch aggregate analytics after analysis */
export async function fetchAnalytics(): Promise<Analytics> {
  const res = await fetch(`${BASE_URL}/analytics`);
  return handleResponse(res);
}

/** URL to preview/download a resume file */
export function resumePreviewUrl(filename: string): string {
  return `${BASE_URL}/resume/${encodeURIComponent(filename)}`;
}

/** URL to download results as CSV from the backend */
export function exportCsvUrl(): string {
  return `${BASE_URL}/export-csv`;
}

/** URL to download results as JSON from the backend */
export function exportJsonUrl(): string {
  return `${BASE_URL}/export-json`;
}

// ── Job Recommendations ───────────────────────────────────────────

export interface Job {
  title:           string
  company:         string
  company_logo:    string
  location:        string
  salary:          string
  apply_link:      string
  posted:          string
  employment_type: string
  description:     string
  required_skills: string[]
  is_remote:       boolean
}

export interface JobsResponse {
  total: number
  query: string
  jobs:  Job[]
}

export async function fetchJobs(skills: string[], location = "India"): Promise<JobsResponse> {
  // skills = ["Python", "Flask", "SQL"]
  // We join them into "Python,Flask,SQL" for the query param
  const skillsParam = skills.slice(0, 5).join(",")
  const url = `${BASE_URL}/jobs?skills=${encodeURIComponent(skillsParam)}&location=${encodeURIComponent(location)}`
  const res = await fetch(url)
  return handleResponse<JobsResponse>(res)
}