"use client"
import { useApp } from "@/context/AppContext"

export default function AnalyticsPanel() {
  const { analytics, candidates, loading } = useApp()

  if (loading) return (
    <div className="space-y-3">
      {[...Array(3)].map((_,i) => <div key={i} className="skeleton h-24 rounded-sm" />)}
    </div>
  )

  if (!analytics || candidates.length === 0) return (
    <div className="text-center py-12">
      <p className="font-playfair text-base" style={{ color: '#6B5040' }}>
        Run analysis to see insights
      </p>
    </div>
  )

  const skillEntries = Object.entries(analytics.skill_distribution).slice(0, 10)
  const maxSkill = Math.max(...skillEntries.map(([,v]) => v), 1)
  const distEntries = Object.entries(analytics.score_distribution)

  return (
    <div className="space-y-6 rise-up">
      <div className="section-header">
        <h2 className="font-playfair text-lg font-semibold" style={{ color: '#FFF8F0' }}>
          Analytics
        </h2>
        <div className="flex-1 h-px ml-2"
          style={{ background: 'linear-gradient(90deg, rgba(255,215,0,0.3), transparent)' }} />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Score distribution */}
        <div className="glass-card rounded-sm p-5 space-y-3">
          <h3 className="text-[10px] tracking-[0.2em] uppercase"
            style={{ color: '#6B5040', fontFamily: "'Inter Tight', sans-serif" }}>
            Score Distribution
          </h3>
          {distEntries.map(([label, count]) => {
            const pct = Math.round((count / analytics.total_candidates) * 100)
            const color = label.includes("Excellent") ? "#00D68F"
              : label.includes("Good") ? "#FFD700"
              : label.includes("Moderate") ? "#FFB800" : "#FF3366"
            return (
              <div key={label} className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs" style={{ color: '#C4A882' }}>{label}</span>
                  <span className="text-xs font-bold" style={{ color, fontFamily: "'Inter Tight', sans-serif" }}>
                    {count}
                  </span>
                </div>
                <div className="h-1.5 rounded-full" style={{ background: 'rgba(204,0,0,0.1)' }}>
                  <div className="h-full rounded-full score-bar-fill"
                    style={{ width: `${pct}%`, background: color, boxShadow: `0 0 8px ${color}60` }} />
                </div>
              </div>
            )
          })}
        </div>

        {/* Score comparison */}
        <div className="glass-card rounded-sm p-5 space-y-3">
          <h3 className="text-[10px] tracking-[0.2em] uppercase"
            style={{ color: '#6B5040', fontFamily: "'Inter Tight', sans-serif" }}>
            Score Comparison
          </h3>
          {candidates.slice(0,7).map(c => {
            const { color } = getScoreColor(c.score)
            return (
              <div key={c.file} className="flex items-center gap-3">
                <span className="text-xs w-20 truncate flex-shrink-0" style={{ color: '#C4A882' }}>
                  {c.name.split(" ")[0]}
                </span>
                <div className="flex-1 h-1.5 rounded-full" style={{ background: 'rgba(204,0,0,0.1)' }}>
                  <div className="h-full rounded-full score-bar-fill"
                    style={{ width: `${c.score}%`, background: color, boxShadow: `0 0 6px ${color}50` }} />
                </div>
                <span className="text-xs font-bold w-9 text-right tabular-nums flex-shrink-0"
                  style={{ color, fontFamily: "'Inter Tight', sans-serif" }}>
                  {c.score}%
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Skill distribution */}
      <div className="glass-card rounded-sm p-5 space-y-3">
        <h3 className="text-[10px] tracking-[0.2em] uppercase"
          style={{ color: '#6B5040', fontFamily: "'Inter Tight', sans-serif" }}>
          Top Skills Detected
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {skillEntries.map(([skill, count]) => (
            <div key={skill} className="flex items-center gap-3">
              <span className="text-xs font-semibold w-28 flex-shrink-0 truncate"
                style={{ color: '#FFF8F0' }}>
                {skill}
              </span>
              <div className="flex-1 h-1.5 rounded-full" style={{ background: 'rgba(255,215,0,0.08)' }}>
                <div className="h-full rounded-full score-bar-fill"
                  style={{
                    width: `${(count/maxSkill)*100}%`,
                    background: 'linear-gradient(90deg, #CC0000, #FFD700)',
                    boxShadow: '0 0 8px rgba(255,215,0,0.3)'
                  }} />
              </div>
              <span className="text-[10px] font-bold w-4 text-right tabular-nums flex-shrink-0"
                style={{ color: '#FFD700', fontFamily: "'Inter Tight', sans-serif" }}>
                {count}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function getScoreColor(score: number) {
  if (score >= 75) return { color: "#00D68F" }
  if (score >= 55) return { color: "#FFD700" }
  if (score >= 35) return { color: "#FFB800" }
  return { color: "#FF3366" }
}
