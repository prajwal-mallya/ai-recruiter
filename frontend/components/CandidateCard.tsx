"use client"

import { useState } from "react"
import { useApp } from "@/context/AppContext"
import { resumePreviewUrl, type Candidate } from "@/lib/api"
import JobRecommendations from "@/components/JobRecommendations"

function getScore(score: number) {
  if (score >= 75) return { color: "#00D68F", label: "Excellent" }
  if (score >= 55) return { color: "#FFD700", label: "Good"      }
  if (score >= 35) return { color: "#FFB800", label: "Moderate"  }
  return              { color: "#FF3366", label: "Low"       }
}

function ScoreRing({ score }: { score: number }) {
  const { color } = getScore(score)
  const r    = 22
  const circ = 2 * Math.PI * r
  return (
    <div className="relative w-14 h-14 flex-shrink-0">
      <svg className="w-14 h-14 -rotate-90" viewBox="0 0 52 52">
        <circle cx="26" cy="26" r={r} fill="none"
          stroke="rgba(204,0,0,0.1)" strokeWidth="3" />
        <circle cx="26" cy="26" r={r} fill="none"
          stroke={color} strokeWidth="3"
          strokeDasharray={`${(score / 100) * circ} ${circ}`}
          strokeLinecap="round"
          className="score-bar-fill"
          style={{ filter: `drop-shadow(0 0 4px ${color})` }} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-xs font-bold"
        style={{ color, fontFamily: "'Inter Tight', sans-serif" }}>
        {score}%
      </span>
    </div>
  )
}

export default function CandidateCardList() {
  const { candidates, loading, selectedCandidate, setSelectedCandidate } = useApp()
  const [jobCandidate, setJobCandidate] = useState<Candidate | null>(null)

  if (loading || candidates.length === 0) return null

  return (
    <>
      {/* Job modal */}
      {jobCandidate && (
        <JobRecommendations
          candidateName={jobCandidate.name}
          skills={jobCandidate.skills}
          onClose={() => setJobCandidate(null)}
        />
      )}

      <div className="space-y-3 lg:hidden">
        <div className="section-header mb-4">
          <h2 className="font-playfair text-lg font-semibold" style={{ color: '#FFF8F0' }}>
            Rankings
          </h2>
          <span className="text-xs ml-2" style={{ color: '#6B5040' }}>
            {candidates.length} candidates
          </span>
        </div>

        {[...candidates]
          .sort((a, b) => b.score - a.score)
          .map((c, i) => {
            const isSelected = selectedCandidate?.file === c.file
            return (
              <div
                key={c.file}
                onClick={() => setSelectedCandidate(isSelected ? null : c)}
                className="glass-card rounded-sm p-4 cursor-pointer rise-up"
                style={{
                  animationDelay: `${i * 60}ms`,
                  border: `1px solid ${isSelected
                    ? 'rgba(204,0,0,0.4)'
                    : 'rgba(204,0,0,0.12)'}`,
                  background: isSelected ? 'rgba(204,0,0,0.08)' : undefined,
                }}>

                <div className="flex items-start gap-3">
                  <ScoreRing score={c.score} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-playfair font-semibold text-sm truncate"
                        style={{ color: '#FFF8F0' }}>
                        {c.name}
                      </p>
                      <span className="text-[10px] flex-shrink-0" style={{ color: '#6B5040' }}>
                        #{i + 1}
                      </span>
                    </div>
                    <p className="text-xs mt-0.5 line-clamp-2" style={{ color: '#6B5040' }}>
                      {c.summary}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {c.skills.slice(0, 4).map(s => (
                        <span key={s} className="skill-chip">{s}</span>
                      ))}
                      {c.skills.length > 4 && (
                        <span className="text-[10px]" style={{ color: '#6B5040' }}>
                          +{c.skills.length - 4}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="mt-3 pt-3 flex items-center justify-end gap-2"
                  style={{ borderTop: '1px solid rgba(204,0,0,0.08)' }}>

                  {/* View Resume */}
                  <a
                    href={resumePreviewUrl(c.file)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={e => e.stopPropagation()}
                    className="btn-ghost text-[10px] px-4 py-1.5">
                    View Resume
                  </a>

                  {/* Find Jobs */}
                  <button
                    onClick={e => { e.stopPropagation(); setJobCandidate(c) }}
                    className="text-[10px] px-4 py-1.5 rounded-sm font-semibold
                      tracking-wide uppercase transition-all duration-300"
                    style={{
                      background: 'rgba(255,215,0,0.08)',
                      border:     '1px solid rgba(255,215,0,0.25)',
                      color:      '#FFD700',
                      fontFamily: "'Inter Tight', sans-serif",
                    }}>
                    Find Jobs →
                  </button>
                </div>
              </div>
            )
          })}
      </div>
    </>
  )
}
