"use client"

import Sidebar           from "@/components/Sidebar"
import Navbar            from "@/components/Navbar"
import UploadPanel       from "@/components/UploadPanel"
import CandidateTable    from "@/components/CandidateTable"
import CandidateCardList from "@/components/CandidateCard"
import AnalyticsPanel    from "@/components/AnalyticsPanel"
import ResumePreview     from "@/components/ResumePreview"
import StatsBar          from "@/components/StatsBar"
import { useApp }        from "@/context/AppContext"

export default function DashboardPage() {
  const { candidates } = useApp()

  return (
    <>
      {/* Animated ember background */}
      <div className="ember-bg" />
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      <div className="flex h-screen overflow-hidden relative z-10"
        style={{ background: 'rgba(10,3,4,0.6)' }}>

        {/* Sidebar */}
        <Sidebar />

        {/* Main column */}
        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          <Navbar />

          <div className="flex flex-1 min-h-0 overflow-hidden">

            {/* ── Scrollable body ── */}
            <main className="flex-1 overflow-y-auto" id="main-scroll">
              <div className="max-w-5xl mx-auto px-4 md:px-6 py-6 space-y-8">

                {/* ── SECTION: dashboard ── */}
                <section id="dashboard">
                  {candidates.length === 0 && <WelcomeBanner />}
                  <div className="mt-4">
                    <StatsBar />
                  </div>
                </section>

                {/* ── SECTION: upload ── */}
                <section id="upload" className="glass-card rounded-sm p-6 rise-up d-200">
                  <UploadPanel />
                </section>

                {/* ── SECTION: candidates ── */}
                {candidates.length > 0 && (
                  <section id="candidates">
                    {/* Desktop table */}
                    <div className="hidden lg:block glass-card rounded-sm p-6 rise-up d-100">
                      <CandidateTable />
                    </div>
                    {/* Mobile cards */}
                    <div className="rise-up lg:hidden">
                      <CandidateCardList />
                    </div>
                  </section>
                )}

                {/* ── SECTION: analytics ── */}
                {candidates.length > 0 && (
                  <section id="analytics" className="glass-card rounded-sm p-6 rise-up d-200">
                    <AnalyticsPanel />
                  </section>
                )}

              </div>
            </main>

            {/* Preview panel */}
            <ResumePreview />
          </div>
        </div>
      </div>
    </>
  )
}

function WelcomeBanner() {
  // Smooth scroll helper
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <div className="curtain-wipe relative overflow-hidden rounded-sm p-8"
      style={{
        background: 'linear-gradient(135deg, rgba(204,0,0,0.08) 0%, rgba(255,215,0,0.03) 50%, transparent 100%)',
        border: '1px solid rgba(204,0,0,0.2)',
      }}>

      {/* Gold top border */}
      <div className="absolute top-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, #CC0000 40%, #FFD700 70%, transparent)' }} />

      {/* Corner accent */}
      <div className="absolute top-0 right-0 w-12 h-12">
        <div className="absolute top-0 right-0 w-6 h-6"
          style={{ borderTop: '1px solid rgba(255,215,0,0.3)', borderRight: '1px solid rgba(255,215,0,0.3)' }} />
      </div>
      <div className="absolute bottom-0 left-0 w-12 h-12">
        <div className="absolute bottom-0 left-0 w-6 h-6"
          style={{ borderBottom: '1px solid rgba(204,0,0,0.2)', borderLeft: '1px solid rgba(204,0,0,0.2)' }} />
      </div>

      <div className="flex items-start gap-6">
        {/* Emblem */}
        <div className="flex-shrink-0 relative w-16 h-16 hidden md:flex items-center justify-center">
          <div className="absolute inset-0 rotate-45 glow-gold"
            style={{ border: '1px solid rgba(255,215,0,0.3)' }} />
          <div className="absolute inset-3 rotate-45"
            style={{ border: '1px solid rgba(204,0,0,0.3)' }} />
          <span className="font-playfair font-bold text-xl gold-shimmer relative z-10">AI</span>
        </div>

        <div className="flex-1">
          <h1 className="font-playfair text-2xl font-bold mb-2" style={{ color: '#FFF8F0' }}>
            Welcome to AI Recruiter
          </h1>
          <p className="text-sm leading-relaxed max-w-2xl" style={{ color: '#C4A882' }}>
            Upload candidate resumes and paste your job description.
            Our AI engine will semantically rank candidates, extract key skills,
            and generate precision match summaries — instantly.
          </p>

          {/* Steps — clicking them scrolls to the right section */}
          <div className="flex flex-wrap gap-3 mt-5">
            {[
              { num: "01", text: "Upload Resumes",        sub: "PDF or DOCX",     target: "upload" },
              { num: "02", text: "Paste Job Description", sub: "Any format",      target: "upload" },
              { num: "03", text: "Click Analyze",         sub: "AI does the rest",target: "upload" },
            ].map(({ num, text, sub, target }, i) => (
              <button
                key={num}
                onClick={() => scrollTo(target)}
                className="flex items-center gap-3 px-4 py-2.5 rounded-sm rise-up text-left
                  transition-all duration-300 hover:scale-[1.02]"
                style={{
                  animationDelay: `${200 + i*100}ms`,
                  background: 'rgba(204,0,0,0.06)',
                  border: '1px solid rgba(204,0,0,0.15)',
                  cursor: 'pointer',
                }}>
                <span className="font-tight font-bold text-sm gold-shimmer">{num}</span>
                <div>
                  <p className="text-xs font-semibold" style={{ color: '#FFF8F0' }}>{text}</p>
                  <p className="text-[10px]" style={{ color: '#6B5040' }}>{sub}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
