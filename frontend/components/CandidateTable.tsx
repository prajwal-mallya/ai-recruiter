"use client"

import { useState } from "react"
import { useApp } from "@/context/AppContext"
import { useToast } from "@/context/ToastContext"
import { resumePreviewUrl, type Candidate } from "@/lib/api"
import SearchFilter, { useFilter } from "@/components/SearchFilter"
import JobRecommendations from "@/components/JobRecommendations"

// ── Score helpers ──────────────────────────────────────────────────
function getScore(score: number) {
  if (score >= 75) return { color: "#00D68F", label: "Excellent", bar: "bar-excellent" }
  if (score >= 55) return { color: "#FFD700", label: "Good",      bar: "bar-good"      }
  if (score >= 35) return { color: "#FFB800", label: "Moderate",  bar: "bar-moderate"  }
  return              { color: "#FF3366", label: "Low",       bar: "bar-low"       }
}

// ── CSV Export ─────────────────────────────────────────────────────
function exportCSV(candidates: Candidate[]) {
  const rows = [
    ["Rank", "Name", "File", "Score (%)", "Skills", "Summary"],
    ...candidates.map((c, i) => [
      i + 1,
      `"${c.name}"`,
      `"${c.file}"`,
      c.score,
      `"${c.skills.join(", ")}"`,
      `"${c.summary.replace(/"/g, "'")}"`
    ])
  ]
  const blob = new Blob([rows.map(r => r.join(",")).join("\n")], { type: "text/csv" })
  const a    = document.createElement("a")
  a.href     = URL.createObjectURL(blob)
  a.download = `ai-recruiter-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(a.href)
}

// ── Main Component ─────────────────────────────────────────────────
export default function CandidateTable() {
  const { candidates, selectedCandidate, setSelectedCandidate, loading } = useApp()
  const { toast }     = useToast()
  const [sortDir, setSortDir] = useState<"desc" | "asc">("desc")
  const filterState   = useFilter(candidates)

  // ── Job modal state ──────────────────────────────────────────────
  const [jobCandidate, setJobCandidate] = useState<Candidate | null>(null)

  // ── Loading skeleton ─────────────────────────────────────────────
  if (loading) return (
    <div className="space-y-3">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="skeleton h-16 rounded-sm"
          style={{ opacity: 1 - i * 0.15 }} />
      ))}
    </div>
  )

  // ── Empty state ──────────────────────────────────────────────────
  if (candidates.length === 0) return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="relative w-16 h-16 mb-4">
        <div className="absolute inset-0 rotate-45"
          style={{ border: '1px solid rgba(204,0,0,0.2)' }} />
        <div className="absolute inset-3 rotate-45"
          style={{ border: '1px solid rgba(255,215,0,0.1)' }} />
      </div>
      <p className="font-playfair text-base" style={{ color: '#6B5040' }}>
        No candidates yet
      </p>
      <p className="text-xs mt-1" style={{ color: '#3A2010' }}>
        Upload resumes and click Analyze
      </p>
    </div>
  )

  const sorted = [...filterState.filtered].sort((a, b) =>
    sortDir === "desc" ? b.score - a.score : a.score - b.score
  )

  return (
    <>
      {/* ── Job Recommendations Modal ── */}
      {jobCandidate && (
        <JobRecommendations
          candidateName={jobCandidate.name}
          skills={jobCandidate.skills}
          onClose={() => setJobCandidate(null)}
        />
      )}

      <div className="space-y-4 rise-up">

        {/* Header row */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="section-header">
            <h2 className="font-playfair text-lg font-semibold" style={{ color: '#FFF8F0' }}>
              Candidate Rankings
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSortDir(d => d === "desc" ? "asc" : "desc")}
              className="btn-ghost text-[10px] px-3 py-1.5">
              {sortDir === "desc" ? "↓ Highest First" : "↑ Lowest First"}
            </button>
            <button
              onClick={() => {
                exportCSV([...candidates].sort((a, b) => b.score - a.score))
                toast.success(`Exported ${candidates.length} candidates to CSV`)
              }}
              className="btn-ghost text-[10px] px-3 py-1.5">
              ↓ Export CSV
            </button>
          </div>
        </div>

        {/* Search + filter */}
        <SearchFilter filterState={filterState} totalCount={candidates.length} />

        {/* No results after filter */}
        {sorted.length === 0 ? (
          <div className="text-center py-10 rounded-sm"
            style={{ border: '1px solid rgba(204,0,0,0.1)', background: 'rgba(204,0,0,0.03)' }}>
            <p className="text-sm" style={{ color: '#6B5040' }}>
              No candidates match your filter
            </p>
            <button
              onClick={() => { filterState.setQuery(""); filterState.setScoreFilter("all") }}
              className="text-xs mt-2 tracking-wider uppercase transition-colors"
              style={{ color: '#CC0000', fontFamily: "'Inter Tight', sans-serif" }}>
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-sm"
            style={{ border: '1px solid rgba(204,0,0,0.12)' }}>
            <table className="w-full text-sm">
              <thead>
                <tr style={{
                  background: 'rgba(204,0,0,0.06)',
                  borderBottom: '1px solid rgba(204,0,0,0.12)'
                }}>
                  {["#", "Candidate", "Score", "Skills", "Actions"].map(h => (
                    <th key={h}
                      className="text-left px-4 py-3 text-[10px] font-bold tracking-[0.15em] uppercase"
                      style={{ color: '#6B5040', fontFamily: "'Inter Tight', sans-serif" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'rgba(204,0,0,0.06)' }}>
                {sorted.map((c, i) => (
                  <CandidateRow
                    key={c.file}
                    candidate={c}
                    rank={i + 1}
                    isSelected={selectedCandidate?.file === c.file}
                    onSelect={() =>
                      setSelectedCandidate(selectedCandidate?.file === c.file ? null : c)
                    }
                    onFindJobs={() => setJobCandidate(c)}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}

// ── Candidate Row ──────────────────────────────────────────────────
function CandidateRow({
  candidate: c,
  rank,
  isSelected,
  onSelect,
  onFindJobs,
}: {
  candidate:  Candidate
  rank:       number
  isSelected: boolean
  onSelect:   () => void
  onFindJobs: () => void
}) {
  const [showAll, setShowAll] = useState(false)
  const s     = getScore(c.score)
  const isTop = rank === 1

  return (
    <tr
      onClick={onSelect}
      className={`trow fade-in ${isSelected ? "active" : ""}`}
      style={{ animationDelay: `${rank * 50}ms` }}>

      {/* Rank */}
      <td className="px-4 py-3 w-10">
        {isTop
          ? <span className="gold-shimmer font-playfair font-bold text-base">★</span>
          : <span className="text-xs font-mono" style={{ color: '#6B5040' }}>{rank}</span>
        }
      </td>

      {/* Name + summary */}
      <td className="px-4 py-3 max-w-xs">
        <p className="font-playfair font-semibold text-sm" style={{ color: '#FFF8F0' }}>
          {c.name}
        </p>
        <p className="text-[11px] mt-0.5 truncate" style={{ color: '#6B5040' }}
          title={c.summary}>
          {c.summary}
        </p>
        <p className="text-[10px] mt-0.5 truncate" style={{ color: '#3A2010' }}>
          {c.file}
        </p>
      </td>

      {/* Score */}
      <td className="px-4 py-3 w-44">
        <div className="space-y-1.5">
          <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-sm"
            style={{
              color:       s.color,
              background: `${s.color}15`,
              border:     `1px solid ${s.color}30`
            }}>
            {s.label}
          </span>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1 rounded-full" style={{ background: 'rgba(204,0,0,0.1)' }}>
              <div className={`h-full rounded-full score-bar-fill ${s.bar}`}
                style={{ width: `${c.score}%` }} />
            </div>
            <span className="text-xs font-bold tabular-nums w-8 text-right"
              style={{ color: s.color }}>
              {c.score}%
            </span>
          </div>
        </div>
      </td>

      {/* Skills */}
      <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
        <div className="flex flex-wrap gap-1 max-w-xs">
          {(showAll ? c.skills : c.skills.slice(0, 4)).map(sk => (
            <span key={sk} className="skill-chip">{sk}</span>
          ))}
          {c.skills.length > 4 && (
            <button
              onClick={() => setShowAll(v => !v)}
              className="text-[10px] transition-colors px-1"
              style={{ color: '#CC0000', fontFamily: "'Inter Tight', sans-serif" }}>
              {showAll ? "less" : `+${c.skills.length - 4}`}
            </button>
          )}
        </div>
      </td>

      {/* ── Actions — View Resume + Find Jobs ── */}
      <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-2 flex-wrap">

          {/* View Resume */}
          <a
            href={resumePreviewUrl(c.file)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost text-[10px] px-3 py-1.5 inline-flex items-center gap-1.5">
            <svg className="w-3 h-3" fill="none" stroke="currentColor"
              strokeWidth={2} viewBox="0 0 24 24">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
            View
          </a>

          {/* ── Find Jobs button ── */}
          <button
            onClick={onFindJobs}
            className="text-[10px] px-3 py-1.5 rounded-sm inline-flex items-center gap-1.5
              font-semibold tracking-wide uppercase transition-all duration-300"
            style={{
              background:  'rgba(255,215,0,0.08)',
              border:      '1px solid rgba(255,215,0,0.25)',
              color:       '#FFD700',
              fontFamily:  "'Inter Tight', sans-serif",
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'rgba(255,215,0,0.15)'
              e.currentTarget.style.borderColor = 'rgba(255,215,0,0.5)'
              e.currentTarget.style.boxShadow = '0 0 12px rgba(255,215,0,0.2)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'rgba(255,215,0,0.08)'
              e.currentTarget.style.borderColor = 'rgba(255,215,0,0.25)'
              e.currentTarget.style.boxShadow = 'none'
            }}>
            {/* Briefcase icon */}
            <svg className="w-3 h-3" fill="none" stroke="currentColor"
              strokeWidth={2} viewBox="0 0 24 24" style={{ color: '#FFD700' }}>
              <rect x="2" y="7" width="20" height="14" rx="2"/>
              <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/>
              <line x1="12" y1="12" x2="12" y2="16"/>
              <line x1="10" y1="14" x2="14" y2="14"/>
            </svg>
            Find Jobs
          </button>
        </div>
      </td>
    </tr>
  )
}
