"use client"
import { useState, useEffect } from "react"
import { useApp } from "@/context/AppContext"

export default function Navbar() {
  const { loading, error, clearError, candidates } = useApp()
  const [time, setTime] = useState("")
  const [date, setDate] = useState("")

  useEffect(() => {
    const tick = () => {
      const now = new Date()
      setTime(now.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" }))
      setDate(now.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }))
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <header className="relative z-20 fade-in"
      style={{ background: 'rgba(10,3,4,0.95)', backdropFilter: 'blur(30px)',
        borderBottom: '1px solid rgba(204,0,0,0.1)' }}>

      {/* Top gradient line */}
      <div className="absolute top-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, #CC0000 30%, #FFD700 70%, transparent)' }} />

      <div className="flex items-center justify-between px-6 py-3.5">

        {/* Left */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-[11px] tracking-widest uppercase"
            style={{ fontFamily: "'Inter Tight', sans-serif" }}>
            <span style={{ color: '#3A2010' }}>System</span>
            <span style={{ color: '#3A2010' }}>/</span>
            <span className="text-glow-red" style={{ color: '#CC0000' }}>Dashboard</span>
          </div>

          {/* Processing indicator */}
          {loading && (
            <div className="flex items-center gap-2 fade-in">
              <div className="flex gap-0.5">
                {[0,1,2,3].map(i => (
                  <div key={i} className="w-0.5 rounded-full"
                    style={{
                      height: `${8 + i*3}px`,
                      background: '#CC0000',
                      animation: `pulse 1s ease-in-out ${i*120}ms infinite`,
                    }} />
                ))}
              </div>
              <span className="text-[10px] tracking-[0.2em] uppercase"
                style={{ color: '#CC0000', fontFamily: "'Inter Tight', sans-serif" }}>
                Analyzing
              </span>
            </div>
          )}
        </div>

        {/* Right */}
        <div className="flex items-center gap-5">

          {/* Date + time */}
          <div className="hidden md:flex flex-col items-end">
            <span className="text-[10px] tracking-wider" style={{ color: '#6B5040' }}>{date}</span>
            <span className="text-[11px] font-bold tracking-widest"
              style={{ color: '#FFD700', fontFamily: "'Inter Tight', sans-serif" }}>
              {time}
            </span>
          </div>

          {/* Gold divider */}
          <div className="hidden md:block w-px h-6"
            style={{ background: 'linear-gradient(transparent, rgba(255,215,0,0.3), transparent)' }} />

          {/* Candidates badge */}
          {candidates.length > 0 && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-sm fade-in"
              style={{ background: 'rgba(204,0,0,0.1)', border: '1px solid rgba(204,0,0,0.25)' }}>
              <div className="w-1.5 h-1.5 rounded-full"
                style={{ background: '#FFD700', boxShadow: '0 0 6px #FFD700' }} />
              <span className="text-[10px] font-bold tracking-wider uppercase"
                style={{ color: '#FFD700', fontFamily: "'Inter Tight', sans-serif" }}>
                {candidates.length} Ranked
              </span>
            </div>
          )}

          {/* Live status */}
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full"
              style={{ background: '#00D68F', boxShadow: '0 0 8px #00D68F',
                animation: 'pulse 2s ease-in-out infinite' }} />
            <span className="text-[10px] tracking-wider" style={{ color: '#6B5040' }}>LIVE</span>
          </div>

          {/* Avatar */}
          <div className="relative w-9 h-9">
            <div className="absolute inset-0 rounded-sm glow-gold"
              style={{ border: '1px solid rgba(255,215,0,0.35)' }} />
            <div className="absolute inset-0 flex items-center justify-center
              font-playfair font-bold text-sm gold-shimmer">
              HR
            </div>
          </div>
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div className="flex items-center justify-between px-6 py-2.5 fade-in"
          style={{ background: 'rgba(255,51,102,0.07)', borderTop: '1px solid rgba(255,51,102,0.2)' }}>
          <div className="flex items-center gap-2">
            <span style={{ color: '#FF3366' }}>⚠</span>
            <p className="text-xs" style={{ color: '#FF3366', fontFamily: "'Inter Tight', sans-serif" }}>
              {error}
            </p>
          </div>
          <button onClick={clearError} className="btn-ghost text-[10px] px-3 py-1"
            style={{ color: '#FF3366', borderColor: 'rgba(255,51,102,0.3)' }}>
            Dismiss
          </button>
        </div>
      )}
    </header>
  )
}
