"use client"
import { useApp } from "@/context/AppContext"
import { resumePreviewUrl } from "@/lib/api"

function getScoreColor(score: number) {
  if (score >= 75) return "#00D68F"
  if (score >= 55) return "#FFD700"
  if (score >= 35) return "#FFB800"
  return "#FF3366"
}

export default function ResumePreview() {
  const { selectedCandidate, setSelectedCandidate } = useApp()

  if (!selectedCandidate) return (
    <div className="hidden xl:flex flex-col items-center justify-center h-full text-center p-8
      borderColor: 'rgba(204,0,0,0.1)'"
      style={{ borderColor: 'rgba(204,0,0,0.1)', background: 'rgba(10,3,4,0.6)', minHeight: '400px' }}>
      <div className="relative w-16 h-16 mb-4">
        <div className="absolute inset-0 rotate-45"
          style={{ border: '1px solid rgba(204,0,0,0.15)' }} />
        <div className="absolute inset-3 rotate-45"
          style={{ border: '1px solid rgba(255,215,0,0.1)' }} />
        <div className="absolute inset-0 flex items-center justify-center">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.3}
            viewBox="0 0 24 24" style={{ color: '#3A2010' }}>
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
          </svg>
        </div>
      </div>
      <p className="font-playfair text-sm" style={{ color: '#3A2010' }}>No Resume Selected</p>
      <p className="text-xs mt-1" style={{ color: '#2E1A10' }}>Click a candidate to preview</p>
    </div>
  )

  const { file, name, score, skills, summary } = selectedCandidate
  const isPDF = file.toLowerCase().endsWith(".pdf")
  const color = getScoreColor(score)

  return (
    <div className="hidden xl:flex flex-col border-l min-h-0 overflow-hidden w-80 2xl:w-96"
      style={{ borderColor: 'rgba(204,0,0,0.1)', background: 'rgba(10,3,4,0.8)' }}>

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b flex-shrink-0"
        style={{ borderColor: 'rgba(204,0,0,0.1)' }}>
        <div className="min-w-0">
          <p className="font-playfair font-semibold text-sm truncate" style={{ color: '#FFF8F0' }}>
            {name}
          </p>
          <p className="text-[10px] truncate mt-0.5" style={{ color: '#6B5040' }}>{file}</p>
        </div>
        <button onClick={() => setSelectedCandidate(null)}
          className="ml-3 flex-shrink-0 p-1.5 rounded-sm transition-all"
          style={{ color: '#6B5040', border: '1px solid rgba(204,0,0,0.15)' }}
          onMouseEnter={e => (e.currentTarget.style.color = '#CC0000')}
          onMouseLeave={e => (e.currentTarget.style.color = '#6B5040')}>
          ✕
        </button>
      </div>

      {/* Score */}
      <div className="px-4 py-4 border-b flex-shrink-0"
        style={{ borderColor: 'rgba(204,0,0,0.1)' }}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] tracking-wider uppercase"
            style={{ color: '#6B5040', fontFamily: "'Inter Tight', sans-serif" }}>
            Match Score
          </span>
          <span className="text-sm font-bold" style={{ color, fontFamily: "'Inter Tight', sans-serif" }}>
            {score}%
          </span>
        </div>
        <div className="h-1.5 rounded-full" style={{ background: 'rgba(204,0,0,0.1)' }}>
          <div className="h-full rounded-full score-bar-fill"
            style={{ width: `${score}%`, background: color, boxShadow: `0 0 10px ${color}60` }} />
        </div>
        <p className="text-[11px] mt-2.5 leading-relaxed" style={{ color: '#6B5040' }}>{summary}</p>
      </div>

      {/* Skills */}
      <div className="px-4 py-4 border-b flex-shrink-0"
        style={{ borderColor: 'rgba(204,0,0,0.1)' }}>
        <p className="text-[10px] tracking-wider uppercase mb-2.5"
          style={{ color: '#6B5040', fontFamily: "'Inter Tight', sans-serif" }}>
          Skills Detected
        </p>
        <div className="flex flex-wrap gap-1.5">
          {skills.map(s => <span key={s} className="skill-chip">{s}</span>)}
        </div>
      </div>

      {/* Document */}
      <div className="flex-1 overflow-hidden flex flex-col min-h-0">
        {isPDF ? (
          <iframe src={resumePreviewUrl(file)} className="flex-1 w-full border-0"
            title={`Resume: ${name}`} style={{ background: '#fff' }} />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 p-6 text-center">
            <div className="relative w-14 h-14">
              <div className="absolute inset-0 rotate-45"
                style={{ border: '1px solid rgba(204,0,0,0.2)' }} />
              <div className="absolute inset-0 flex items-center justify-center">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.5}
                  viewBox="0 0 24 24" style={{ color: '#CC0000' }}>
                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                </svg>
              </div>
            </div>
            <div>
              <p className="font-playfair text-sm" style={{ color: '#C4A882' }}>Word Document</p>
              <p className="text-xs mt-1" style={{ color: '#6B5040' }}>
                DOCX files can&apos;t preview inline
              </p>
            </div>
            <a href={resumePreviewUrl(file)} download={file}
              className="btn-ghost text-[10px] px-5 py-2 inline-flex items-center gap-2">
              ↓ Download to View
            </a>
          </div>
        )}
      </div>
    </div>
  )
}
