"use client"
import { useState } from "react"
import { useApp } from "@/context/AppContext"

const NAV = [
  { id: "dashboard",  label: "Dashboard",  sub: "Overview"  },
  { id: "upload",     label: "Upload",      sub: "Resumes"   },
  { id: "candidates", label: "Candidates",  sub: "Rankings"  },
  { id: "analytics",  label: "Analytics",   sub: "Insights"  },
]

export default function Sidebar() {
  const [active, setActive] = useState("dashboard")
  const { candidates, files } = useApp()

  // Smooth scroll to the section with that ID
  const handleNav = (id: string) => {
    setActive(id)
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }

  return (
    <aside className="hidden lg:flex flex-col w-72 min-h-screen relative z-10
      border-r border-[rgba(204,0,0,0.12)] slide-left"
      style={{ background: 'rgba(10,3,4,0.97)', backdropFilter: 'blur(30px)' }}>

      {/* Top gradient line */}
      <div className="absolute top-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, #FFD700, #CC0000, transparent)' }} />

      {/* Branding */}
      <div className="px-7 py-7 border-b border-[rgba(204,0,0,0.1)]">
        <div className="flex items-center gap-4">
          <div className="relative w-12 h-12 flex-shrink-0">
            <div className="absolute inset-0 border border-[rgba(255,215,0,0.3)] rotate-45 glow-gold" />
            <div className="absolute inset-2 border border-[rgba(204,0,0,0.4)] rotate-45" />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-playfair font-bold text-sm gold-shimmer">AI</span>
            </div>
          </div>
          <div>
            <p className="font-playfair font-bold text-base tracking-wide" style={{ color: '#FFF8F0' }}>
              AI Recruiter
            </p>
            <p className="text-[10px] tracking-[0.3em] uppercase mt-0.5" style={{ color: '#6B5040' }}>
              Premium Intelligence
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        <p className="px-3 mb-4 text-[9px] tracking-[0.35em] uppercase"
          style={{ color: '#6B5040', fontFamily: "'Inter Tight', sans-serif" }}>
          Navigation
        </p>

        {NAV.map((item, i) => (
          <button
            key={item.id}
            onClick={() => handleNav(item.id)}
            className="relative w-full flex items-center justify-between px-4 py-3.5
              rounded-sm cursor-pointer group overflow-hidden slide-left
              transition-all duration-300 text-left"
            style={{
              animationDelay: `${i * 80}ms`,
              background: active === item.id
                ? 'linear-gradient(135deg, rgba(204,0,0,0.15), rgba(204,0,0,0.05))'
                : 'transparent',
              border: active === item.id
                ? '1px solid rgba(204,0,0,0.3)'
                : '1px solid transparent',
            }}>

            {/* Active left bar */}
            {active === item.id && (
              <div className="absolute left-0 top-0 bottom-0 w-0.5 glow-red"
                style={{ background: 'linear-gradient(#CC0000, #FFD700)' }} />
            )}

            {/* Hover sweep */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100
              transition-opacity duration-300 pointer-events-none"
              style={{ background: 'linear-gradient(135deg, rgba(204,0,0,0.08), transparent)' }} />

            <div>
              <p className="font-tight font-semibold text-sm tracking-wide transition-colors duration-300"
                style={{ color: active === item.id ? '#FFF8F0' : '#6B5040' }}>
                {item.label}
              </p>
              <p className="text-[10px] tracking-wide mt-0.5"
                style={{ color: active === item.id ? '#CC0000' : '#3A2010' }}>
                {item.sub}
              </p>
            </div>

            {active === item.id && (
              <div className="w-1.5 h-1.5 rounded-full glow-red flex-shrink-0"
                style={{ background: '#FFD700' }} />
            )}
          </button>
        ))}
      </nav>

      {/* Session stats */}
      <div className="px-5 py-5 border-t border-[rgba(204,0,0,0.1)] space-y-3">
        <p className="text-[9px] tracking-[0.35em] uppercase" style={{ color: '#6B5040' }}>
          Session Status
        </p>
        <StatRow label="Resumes Loaded"    value={files.length} />
        <StatRow label="Candidates Ranked" value={candidates.length} isGold />
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(255,215,0,0.3), transparent)' }} />
    </aside>
  )
}

function StatRow({ label, value, isGold }: { label: string; value: number; isGold?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs" style={{ color: '#6B5040', fontFamily: "'Inter Tight', sans-serif" }}>
        {label}
      </span>
      <span className="text-xs font-bold px-2.5 py-1 rounded-sm border"
        style={{
          color: value > 0 ? (isGold ? '#FFD700' : '#CC0000') : '#3A2010',
          background: value > 0 ? (isGold ? 'rgba(255,215,0,0.08)' : 'rgba(204,0,0,0.1)') : 'rgba(255,255,255,0.02)',
          borderColor: value > 0 ? (isGold ? 'rgba(255,215,0,0.2)' : 'rgba(204,0,0,0.2)') : 'rgba(255,255,255,0.04)',
          fontFamily: "'Inter Tight', sans-serif",
        }}>
        {value}
      </span>
    </div>
  )
}
