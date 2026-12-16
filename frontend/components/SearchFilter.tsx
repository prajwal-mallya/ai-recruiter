"use client"
import { useState, useMemo } from "react"
import { type Candidate } from "@/lib/api"

type ScoreFilter = "all" | "excellent" | "good" | "moderate" | "low"

export interface FilterState {
  query: string
  scoreFilter: ScoreFilter
  setQuery: (q: string) => void
  setScoreFilter: (f: ScoreFilter) => void
  filtered: Candidate[]
}

export function useFilter(candidates: Candidate[]): FilterState {
  const [query, setQuery] = useState("")
  const [scoreFilter, setScoreFilter] = useState<ScoreFilter>("all")

  const filtered = useMemo(() => {
    let list = [...candidates]
    if (query.trim()) {
      const q = query.toLowerCase()
      list = list.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.file.toLowerCase().includes(q) ||
        c.skills.some(s => s.toLowerCase().includes(q))
      )
    }
    if (scoreFilter !== "all") {
      list = list.filter(c => {
        if (scoreFilter === "excellent") return c.score >= 75
        if (scoreFilter === "good")      return c.score >= 55 && c.score < 75
        if (scoreFilter === "moderate")  return c.score >= 35 && c.score < 55
        if (scoreFilter === "low")       return c.score < 35
        return true
      })
    }
    return list
  }, [candidates, query, scoreFilter])

  return { query, scoreFilter, setQuery, setScoreFilter, filtered }
}

const FILTERS: { value: ScoreFilter; label: string; color: string }[] = [
  { value: "all",       label: "All",       color: "#FFF8F0" },
  { value: "excellent", label: "Excellent", color: "#00D68F" },
  { value: "good",      label: "Good",      color: "#FFD700" },
  { value: "moderate",  label: "Moderate",  color: "#FFB800" },
  { value: "low",       label: "Low",       color: "#FF3366" },
]

export default function SearchFilter({ filterState, totalCount }:
  { filterState: FilterState; totalCount: number }) {
  const { query, scoreFilter, setQuery, setScoreFilter, filtered } = filterState

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      {/* Search */}
      <div className="relative flex-1">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5"
          fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"
          style={{ color: '#6B5040' }}>
          <circle cx="11" cy="11" r="8"/>
          <path d="M21 21l-4.35-4.35" strokeLinecap="round"/>
        </svg>
        <input
          type="text" value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search by name, file, or skill..."
          className="input-luxury w-full pl-9 pr-4 py-2 text-xs rounded-sm"
        />
        {query && (
          <button onClick={() => setQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs transition-colors"
            style={{ color: '#6B5040' }}
            onMouseEnter={e => (e.currentTarget.style.color = '#CC0000')}
            onMouseLeave={e => (e.currentTarget.style.color = '#6B5040')}>
            ✕
          </button>
        )}
      </div>

      {/* Score filters */}
      <div className="flex items-center gap-1 p-1 rounded-sm flex-shrink-0"
        style={{ background: 'rgba(204,0,0,0.05)', border: '1px solid rgba(204,0,0,0.12)' }}>
        {FILTERS.map(f => (
          <button key={f.value} onClick={() => setScoreFilter(f.value)}
            className="px-3 py-1 rounded-sm text-[10px] font-semibold tracking-wide transition-all duration-200"
            style={{
              fontFamily: "'Inter Tight', sans-serif",
              color: scoreFilter === f.value ? f.color : '#6B5040',
              background: scoreFilter === f.value ? `${f.color}15` : 'transparent',
              border: scoreFilter === f.value ? `1px solid ${f.color}30` : '1px solid transparent',
            }}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Count */}
      <div className="hidden sm:flex items-center flex-shrink-0">
        <span className="text-[10px]" style={{ color: '#6B5040', fontFamily: "'Inter Tight', sans-serif" }}>
          {filtered.length} / {totalCount}
        </span>
      </div>
    </div>
  )
}
