"use client"

// JobRecommendations.tsx
// ======================
// Shows real job listings for a candidate based on their skills.
// Appears when recruiter clicks "Find Jobs" on a candidate row.
//
// Flow:
//   Click "Find Jobs" → calls /api/jobs?skills=Python,Flask,SQL
//                     → shows real Indeed/LinkedIn jobs
//                     → each job has an "Apply Now" link

import { useState } from "react"
import { fetchJobs, type Job } from "@/lib/api"

// ── Props ──────────────────────────────────────────────────────────
interface Props {
  candidateName: string
  skills:        string[]
  onClose:       () => void
}

// ── Helper: format posted date ─────────────────────────────────────
function timeAgo(dateStr: string): string {
  if (!dateStr) return "Recently"
  const diff = Date.now() - new Date(dateStr).getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  if (days === 0) return "Today"
  if (days === 1) return "Yesterday"
  if (days < 7)  return `${days} days ago`
  if (days < 30) return `${Math.floor(days/7)} weeks ago`
  return `${Math.floor(days/30)} months ago`
}

// ── Job Card ───────────────────────────────────────────────────────
function JobCard({ job, index }: { job: Job; index: number }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div
      className="glass-card rounded-sm p-5 rise-up"
      style={{ animationDelay: `${index * 80}ms` }}>

      {/* Top accent line */}
      <div className="absolute top-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(255,215,0,0.3), transparent)' }} />

      <div className="flex items-start gap-4">

        {/* Company logo or placeholder */}
        <div className="flex-shrink-0 w-12 h-12 rounded-sm flex items-center justify-center overflow-hidden"
          style={{ background: 'rgba(204,0,0,0.08)', border: '1px solid rgba(204,0,0,0.15)' }}>
          {job.company_logo ? (
            <img src={job.company_logo} alt={job.company}
              className="w-full h-full object-contain" />
          ) : (
            <span className="font-playfair font-bold text-lg"
              style={{ color: '#CC0000' }}>
              {job.company.charAt(0).toUpperCase()}
            </span>
          )}
        </div>

        {/* Job info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-playfair font-semibold text-sm leading-tight"
                style={{ color: '#FFF8F0' }}>
                {job.title}
              </h3>
              <p className="text-xs mt-0.5 font-semibold"
                style={{ color: '#CC0000' }}>
                {job.company}
              </p>
            </div>

            {/* Remote badge */}
            {job.is_remote && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-sm flex-shrink-0"
                style={{
                  background: 'rgba(0,214,143,0.1)',
                  border: '1px solid rgba(0,214,143,0.25)',
                  color: '#00D68F'
                }}>
                REMOTE
              </span>
            )}
          </div>

          {/* Meta info row */}
          <div className="flex flex-wrap items-center gap-3 mt-2">

            {/* Location */}
            <div className="flex items-center gap-1">
              <svg className="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor"
                strokeWidth={2} viewBox="0 0 24 24" style={{ color: '#6B5040' }}>
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
                <circle cx="12" cy="9" r="2.5"/>
              </svg>
              <span className="text-[11px]" style={{ color: '#6B5040' }}>
                {job.location || "Location not specified"}
              </span>
            </div>

            {/* Employment type */}
            <span className="text-[10px] px-2 py-0.5 rounded-sm"
              style={{
                background: 'rgba(204,0,0,0.08)',
                border: '1px solid rgba(204,0,0,0.15)',
                color: '#C4A882'
              }}>
              {job.employment_type?.replace("_", " ") || "Full Time"}
            </span>

            {/* Posted time */}
            <span className="text-[11px]" style={{ color: '#6B5040' }}>
              {timeAgo(job.posted)}
            </span>
          </div>

          {/* Salary */}
          <div className="mt-2.5 flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor"
              strokeWidth={2} viewBox="0 0 24 24" style={{ color: '#FFD700' }}>
              <line x1="12" y1="1" x2="12" y2="23"/>
              <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
            </svg>
            <span className="text-xs font-semibold gold-shimmer">
              {job.salary}
            </span>
          </div>

          {/* Description (expandable) */}
          {job.description && (
            <div className="mt-2.5">
              <p className="text-[11px] leading-relaxed"
                style={{ color: '#6B5040' }}>
                {expanded ? job.description : job.description.slice(0, 120) + "..."}
              </p>
              <button
                onClick={() => setExpanded(v => !v)}
                className="text-[10px] mt-1 tracking-wide transition-colors"
                style={{ color: '#CC0000', fontFamily: "'Inter Tight', sans-serif" }}>
                {expanded ? "Show less ↑" : "Show more ↓"}
              </button>
            </div>
          )}

          {/* Required skills chips */}
          {job.required_skills && job.required_skills.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-3">
              {job.required_skills.slice(0, 5).map(skill => (
                <span key={skill} className="skill-chip">{skill}</span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Apply button */}
      <div className="mt-4 pt-3 flex justify-end"
        style={{ borderTop: '1px solid rgba(204,0,0,0.08)' }}>
        <a
          href={job.apply_link}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-crimson text-[11px] px-6 py-2 inline-flex items-center gap-2">
          Apply Now
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor"
            strokeWidth={2} viewBox="0 0 24 24">
            <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/>
            <polyline points="15 3 21 3 21 9"/>
            <line x1="10" y1="14" x2="21" y2="3"/>
          </svg>
        </a>
      </div>
    </div>
  )
}

// ── Main Component ─────────────────────────────────────────────────
export default function JobRecommendations({ candidateName, skills, onClose }: Props) {
  const [jobs,    setJobs]    = useState<Job[]>([])
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState<string | null>(null)
  const [fetched, setFetched] = useState(false)
  const [query,   setQuery]   = useState("")

  const loadJobs = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetchJobs(skills)
      setJobs(res.jobs)
      setQuery(res.query)
      setFetched(true)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to fetch jobs")
    } finally {
      setLoading(false)
    }
  }

  return (
    // ── Full screen overlay ──────────────────────────────────────
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>

      {/* Modal */}
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-sm overflow-hidden fade-in"
        style={{ background: '#0A0304', border: '1px solid rgba(204,0,0,0.2)' }}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 flex-shrink-0"
          style={{ borderBottom: '1px solid rgba(204,0,0,0.12)' }}>

          {/* Gold top line */}
          <div className="absolute top-0 left-0 right-0 h-px"
            style={{ background: 'linear-gradient(90deg, transparent, #CC0000 40%, #FFD700 70%, transparent)' }} />

          <div>
            <h2 className="font-playfair text-lg font-semibold" style={{ color: '#FFF8F0' }}>
              Job Recommendations
            </h2>
            <p className="text-xs mt-0.5" style={{ color: '#6B5040' }}>
              For {candidateName} · Based on: {skills.slice(0,3).join(", ")}
            </p>
          </div>

          <button onClick={onClose}
            className="p-2 rounded-sm transition-all btn-ghost text-sm">
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6">

          {/* Initial state — not fetched yet */}
          {!fetched && !loading && (
            <div className="flex flex-col items-center justify-center py-12 text-center">

              {/* Icon */}
              <div className="relative w-20 h-20 mb-5 flex items-center justify-center">
                <div className="absolute inset-0 rotate-45"
                  style={{ border: '1px solid rgba(255,215,0,0.2)' }} />
                <div className="absolute inset-4 rotate-45"
                  style={{ border: '1px solid rgba(204,0,0,0.2)' }} />
                <svg className="w-8 h-8 relative z-10" fill="none" stroke="currentColor"
                  strokeWidth={1.5} viewBox="0 0 24 24" style={{ color: '#CC0000' }}>
                  <rect x="2" y="7" width="20" height="14" rx="2"/>
                  <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/>
                  <line x1="12" y1="12" x2="12" y2="16"/>
                  <line x1="10" y1="14" x2="14" y2="14"/>
                </svg>
              </div>

              <p className="font-playfair text-base mb-2" style={{ color: '#FFF8F0' }}>
                Find Real Jobs for {candidateName.split(" ")[0]}
              </p>
              <p className="text-sm mb-6 max-w-sm leading-relaxed" style={{ color: '#6B5040' }}>
                We'll search Indeed and LinkedIn for real job listings
                matching this candidate's skills right now.
              </p>

              {/* Skills that will be searched */}
              <div className="flex flex-wrap gap-2 justify-center mb-6">
                {skills.slice(0,5).map(s => (
                  <span key={s} className="skill-chip">{s}</span>
                ))}
              </div>

              <button onClick={loadJobs} className="btn-crimson px-8 py-3">
                Search Jobs Now →
              </button>
            </div>
          )}

          {/* Loading state */}
          {loading && (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="flex gap-1 mb-4">
                {[0,1,2,3,4].map(i => (
                  <div key={i} className="w-1 rounded-full"
                    style={{
                      height: `${16 + i*4}px`,
                      background: i % 2 === 0 ? '#CC0000' : '#FFD700',
                      animation: `pulse 0.8s ease-in-out ${i*100}ms infinite`
                    }} />
                ))}
              </div>
              <p className="font-playfair text-base" style={{ color: '#FFF8F0' }}>
                Searching jobs...
              </p>
              <p className="text-xs mt-1" style={{ color: '#6B5040' }}>
                Scanning Indeed, LinkedIn, Glassdoor
              </p>
            </div>
          )}

          {/* Error state */}
          {error && (
            <div className="text-center py-8 rounded-sm p-6"
              style={{ background: 'rgba(255,51,102,0.06)', border: '1px solid rgba(255,51,102,0.2)' }}>
              <p className="text-sm mb-3" style={{ color: '#FF3366' }}>⚠ {error}</p>
              <button onClick={loadJobs} className="btn-ghost text-xs px-4 py-2">
                Try Again
              </button>
            </div>
          )}

          {/* Jobs list */}
          {fetched && !loading && jobs.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs" style={{ color: '#6B5040', fontFamily: "'Inter Tight', sans-serif" }}>
                  Found {jobs.length} jobs for "{query}"
                </p>
                <button onClick={loadJobs}
                  className="text-[10px] tracking-wider transition-colors"
                  style={{ color: '#CC0000', fontFamily: "'Inter Tight', sans-serif" }}>
                  Refresh ↺
                </button>
              </div>
              {jobs.map((job, i) => (
                <JobCard key={i} job={job} index={i} />
              ))}
            </div>
          )}

          {/* No jobs found */}
          {fetched && !loading && jobs.length === 0 && !error && (
            <div className="text-center py-10">
              <p className="font-playfair text-base mb-2" style={{ color: '#6B5040' }}>
                No jobs found right now
              </p>
              <p className="text-xs mb-4" style={{ color: '#3A2010' }}>
                Try again later or broaden the skills
              </p>
              <button onClick={loadJobs} className="btn-ghost text-xs px-4 py-2">
                Search Again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
