"use client"
import { useCallback, useRef, useState } from "react"
import { useApp } from "@/context/AppContext"

export default function UploadPanel() {
  const { files, setFiles, jobDescription, setJobDescription, runAnalysis, loading } = useApp()
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const addFiles = useCallback((incoming: FileList | File[]) => {
    const valid = Array.from(incoming).filter(f =>
      [".pdf",".docx",".doc"].includes("." + f.name.split(".").pop()?.toLowerCase())
    )
    setFiles([...files, ...valid])
  }, [files, setFiles])

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragging(false)
    if (e.dataTransfer.files) addFiles(e.dataTransfer.files)
  }

  const canAnalyze = files.length > 0 && jobDescription.trim().length >= 20 && !loading

  return (
    <div className="space-y-6">

      {/* Section header */}
      <div className="section-header rise-up d-0">
        <h2 className="font-playfair text-lg font-semibold tracking-wide"
          style={{ color: '#FFF8F0' }}>
          Resume Upload
        </h2>
        <div className="flex-1 h-px ml-2"
          style={{ background: 'linear-gradient(90deg, rgba(204,0,0,0.4), transparent)' }} />
      </div>

      {/* Drop zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className="relative cursor-pointer group rise-up d-100"
        style={{
          border: `1px solid ${dragging ? 'rgba(204,0,0,0.6)' : 'rgba(204,0,0,0.18)'}`,
          background: dragging ? 'rgba(204,0,0,0.08)' : 'rgba(204,0,0,0.03)',
          borderRadius: '2px',
          transition: 'all 0.3s ease',
          transform: dragging ? 'scale(1.01)' : 'scale(1)',
        }}>

        {/* Corner accents — gold on hover */}
        {['tl','tr','bl','br'].map(corner => (
          <div key={corner} className="absolute w-5 h-5 transition-all duration-400 group-hover:w-7 group-hover:h-7"
            style={{
              top:    corner.startsWith('t') ? 0 : 'auto',
              bottom: corner.startsWith('b') ? 0 : 'auto',
              left:   corner.endsWith('l') ? 0 : 'auto',
              right:  corner.endsWith('r') ? 0 : 'auto',
              borderTop:    corner.startsWith('t') ? '2px solid rgba(255,215,0,0.4)' : 'none',
              borderBottom: corner.startsWith('b') ? '2px solid rgba(255,215,0,0.4)' : 'none',
              borderLeft:   corner.endsWith('l') ? '2px solid rgba(255,215,0,0.4)' : 'none',
              borderRight:  corner.endsWith('r') ? '2px solid rgba(255,215,0,0.4)' : 'none',
            }} />
        ))}

        <input ref={inputRef} type="file" multiple accept=".pdf,.docx,.doc" className="hidden"
          onChange={e => e.target.files && addFiles(e.target.files)} />

        <div className="flex flex-col items-center gap-4 py-12 px-6 text-center">
          {/* Icon */}
          <div className="relative w-16 h-16 flex items-center justify-center"
            style={{ transition: 'transform 0.3s ease',
              transform: dragging ? 'scale(1.15)' : 'scale(1)' }}>
            <div className="absolute inset-0 rounded-full"
              style={{ border: '1px solid rgba(204,0,0,0.2)',
                animation: 'pulse 3s ease-in-out infinite' }} />
            <div className="absolute inset-3 rounded-full"
              style={{ border: '1px solid rgba(255,215,0,0.15)' }} />
            <svg className="w-7 h-7 relative z-10" fill="none" stroke="currentColor"
              strokeWidth={1.5} viewBox="0 0 24 24"
              style={{ color: dragging ? '#CC0000' : '#6B5040',
                filter: dragging ? 'drop-shadow(0 0 8px rgba(204,0,0,0.6))' : 'none',
                transition: 'all 0.3s ease' }}>
              <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 9l5-5 5 5M12 4v12"
                strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          <div>
            <p className="font-tight font-semibold text-sm tracking-widest uppercase transition-colors duration-300"
              style={{ color: dragging ? '#FFF8F0' : '#C4A882' }}>
              {dragging ? "Release to Upload" : "Drag & Drop Resumes"}
            </p>
            <p className="text-xs mt-1" style={{ color: '#6B5040' }}>
              PDF, DOCX · Multiple files supported
            </p>
          </div>

          <button className="btn-ghost text-[10px] px-6 py-2"
            onClick={e => e.stopPropagation()}>
            Browse Files
          </button>
        </div>
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="space-y-2 rise-up">
          <div className="flex items-center justify-between">
            <span className="text-[10px] tracking-[0.2em] uppercase"
              style={{ color: '#6B5040', fontFamily: "'Inter Tight', sans-serif" }}>
              {files.length} File{files.length > 1 ? 's' : ''} Queued
            </span>
            <button onClick={() => setFiles([])}
              className="text-[10px] tracking-wider uppercase transition-colors"
              style={{ color: '#CC0000', fontFamily: "'Inter Tight', sans-serif" }}
              onMouseEnter={e => (e.currentTarget.style.color = '#FF2244')}
              onMouseLeave={e => (e.currentTarget.style.color = '#CC0000')}>
              Clear All
            </button>
          </div>

          <div className="max-h-36 overflow-y-auto custom-scrollbar space-y-1.5">
            {files.map((f, i) => (
              <div key={i} className="flex items-center justify-between px-3 py-2 group rise-up"
                style={{
                  animationDelay: `${i*50}ms`,
                  background: 'rgba(204,0,0,0.04)',
                  border: '1px solid rgba(204,0,0,0.1)',
                  borderRadius: '2px',
                }}>
                <div className="flex items-center gap-2 min-w-0">
                  <span style={{ color: '#FFD700', fontSize: '10px' }}>◈</span>
                  <span className="text-xs truncate" style={{ color: '#C4A882' }}>{f.name}</span>
                  <span className="text-[10px] flex-shrink-0" style={{ color: '#6B5040' }}>
                    {(f.size/1024).toFixed(0)}KB
                  </span>
                </div>
                <button
                  onClick={() => setFiles(files.filter((_,idx) => idx !== i))}
                  className="text-xs ml-2 opacity-0 group-hover:opacity-100 transition-all"
                  style={{ color: '#CC0000' }}>
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Job description */}
      <div className="space-y-3 rise-up d-200">
        <div className="section-header">
          <h3 className="font-playfair text-base font-semibold" style={{ color: '#FFF8F0' }}>
            Job Description
          </h3>
          <div className="flex-1 h-px ml-2"
            style={{ background: 'linear-gradient(90deg, rgba(255,215,0,0.3), transparent)' }} />
        </div>

        <textarea
          value={jobDescription}
          onChange={e => setJobDescription(e.target.value)}
          rows={6}
          placeholder="We are looking for a Senior Python Engineer with 4+ years of experience in backend development, REST APIs, PostgreSQL, Docker, and AWS..."
          className="input-luxury w-full px-4 py-3.5 text-sm leading-relaxed resize-none"
          style={{ borderRadius: '2px' }}
        />

        <div className="flex items-center justify-between">
          <span className="text-[11px]" style={{
            color: jobDescription.length >= 20 ? '#00D68F' : '#6B5040',
            fontFamily: "'Inter Tight', sans-serif"
          }}>
            {jobDescription.length >= 20 ? '✓ Ready to analyze' :
             jobDescription.length > 0 ? `${20 - jobDescription.length} more characters needed` :
             'Paste your job description above'}
          </span>
          <span className="text-[10px] tracking-wider" style={{ color: '#6B5040' }}>
            {jobDescription.length} chars
          </span>
        </div>
      </div>

      {/* Analyze button */}
      <button
        onClick={runAnalysis}
        disabled={!canAnalyze}
        className="btn-crimson w-full flex items-center justify-center gap-3 rise-up d-300">
        {loading ? (
          <>
            <div className="flex gap-1 items-end">
              {[0,1,2,3].map(i => (
                <div key={i} className="w-0.5 rounded-full"
                  style={{ background: 'var(--gold)',
                    height: `${10 + i*3}px`,
                    animation: `pulse 0.8s ease-in-out ${i*100}ms infinite` }} />
              ))}
            </div>
            Analyzing Candidates...
          </>
        ) : (
          <>
            <span style={{ color: 'var(--gold)' }}>▶</span>
            Analyze {files.length > 0
              ? `${files.length} Resume${files.length > 1 ? 's' : ''}`
              : 'Resumes'}
          </>
        )}
      </button>
    </div>
  )
}
