"use client"
import { useEffect, useState } from "react"
import { useApp } from "@/context/AppContext"

function AnimatedNumber({ target }: { target: number }) {
  const [current, setCurrent] = useState(0)
  useEffect(() => {
    let start = 0
    const step = target / 30
    const id = setInterval(() => {
      start += step
      if (start >= target) { setCurrent(target); clearInterval(id) }
      else setCurrent(Math.floor(start))
    }, 30)
    return () => clearInterval(id)
  }, [target])
  return <>{current}</>
}

export default function StatsBar() {
  const { analytics, candidates } = useApp()
  if (!analytics || candidates.length === 0) return null

  const topSkill = Object.entries(analytics.skill_distribution)[0]?.[0] ?? "—"
  const top = analytics.top_candidate

  const stats = [
    { label: "Candidates Screened", value: analytics.total_candidates,    suffix: "",  color: "#CC0000",  gold: false },
    { label: "Average Match Score", value: analytics.average_score,        suffix: "%", color: "#FFD700",  gold: true  },
    { label: "Top Candidate",       value: top.score,                      suffix: "%", color: "#FFF8F0",  gold: false, sub: top.name },
    { label: "Most Common Skill",   value: 0,                              suffix: "",  color: "#C4A882",  gold: false, text: topSkill },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((s, i) => (
        <div key={s.label} className="glass-card rounded-sm p-5 rise-up"
          style={{ animationDelay: `${i * 100}ms` }}>

          {/* Top accent line */}
          <div className="absolute top-0 left-0 right-0 h-px"
            style={{ background: `linear-gradient(90deg, transparent, ${s.color}50, transparent)` }} />

          <p className="text-[10px] tracking-[0.2em] uppercase mb-3"
            style={{ color: '#6B5040', fontFamily: "'Inter Tight', sans-serif" }}>
            {s.label}
          </p>

          {s.text ? (
            <p className="font-playfair font-bold text-xl leading-none truncate"
              style={{ color: s.color }}>
              {s.text}
            </p>
          ) : (
            <p className={`font-tight font-bold text-2xl leading-none ${s.gold ? "gold-shimmer" : ""}`}
              style={{ color: s.gold ? undefined : s.color,
                textShadow: s.gold ? undefined : `0 0 20px ${s.color}60` }}>
              <AnimatedNumber target={s.value} />{s.suffix}
            </p>
          )}

          {s.sub && (
            <p className="text-xs mt-1.5 truncate" style={{ color: '#6B5040' }}>{s.sub}</p>
          )}

          {/* Bottom glow */}
          <div className="absolute bottom-0 left-0 right-0 h-12 pointer-events-none"
            style={{ background: `radial-gradient(ellipse at 50% 100%, ${s.color}07, transparent)` }} />
        </div>
      ))}
    </div>
  )
}
