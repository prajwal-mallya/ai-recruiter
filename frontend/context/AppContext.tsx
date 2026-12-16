"use client"

import React, {
  createContext, useContext, useState, useCallback, type ReactNode,
} from "react"

import {
  uploadResumes, setJobDescription, analyze, fetchAnalytics,
  type Candidate, type Analytics,
} from "@/lib/api"

import { useToast } from "@/context/ToastContext"

interface AppContextValue {
  files:             File[]
  jobDescription:    string
  candidates:        Candidate[]
  analytics:         Analytics | null
  selectedCandidate: Candidate | null
  uploadedFileNames: string[]
  loading:           boolean
  error:             string | null

  setFiles:             (files: File[]) => void
  setJobDescription:    (jd: string) => void
  setSelectedCandidate: (c: Candidate | null) => void
  runAnalysis:          () => Promise<void>
  clearError:           () => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [files,             setFiles]             = useState<File[]>([])
  const [jobDesc,           setJobDesc]           = useState("")
  const [candidates,        setCandidates]        = useState<Candidate[]>([])
  const [analytics,         setAnalytics]         = useState<Analytics | null>(null)
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null)
  const [loading,           setLoading]           = useState(false)
  const [error,             setError]             = useState<string | null>(null)
  const [uploadedFileNames, setUploadedFileNames] = useState<string[]>([])

  const { toast } = useToast()

  const runAnalysis = useCallback(async () => {
    setError(null)

    // ── Client-side validation ──────────────────────────────────
    if (files.length === 0) {
      const msg = "Please upload at least one resume first."
      setError(msg); toast.error(msg); return
    }
    if (jobDesc.trim().length < 20) {
      const msg = "Job description is too short — write at least 20 characters."
      setError(msg); toast.error(msg); return
    }

    setLoading(true)
    toast.info(`Uploading ${files.length} resume${files.length > 1 ? "s" : ""}…`)

    try {
      // Step 1 — Upload resumes
      console.log("Step 1: Uploading resumes to http://localhost:5000/api/upload-resumes")
      const uploadRes = await uploadResumes(files)
      setUploadedFileNames(uploadRes.files)
      console.log("Upload success:", uploadRes)

      // Step 2 — Set job description
      toast.info("Setting job description…")
      console.log("Step 2: Setting job description")
      await setJobDescription(jobDesc)

      // Step 3 — Run analysis
      toast.info("Running AI analysis… this may take 10-30 seconds.")
      console.log("Step 3: Running analysis")
      const analyzeRes = await analyze()
      setCandidates(analyzeRes.candidates)
      console.log("Analysis success:", analyzeRes)

      // Step 4 — Get analytics
      console.log("Step 4: Fetching analytics")
      const analyticsRes = await fetchAnalytics()
      setAnalytics(analyticsRes)

      // ── Scroll to candidates section ──────────────────────────
      setTimeout(() => {
        document.getElementById("candidates")?.scrollIntoView({ behavior: "smooth" })
      }, 300)

      const top = analyzeRes.candidates[0]
      toast.success(
        `Analysis complete! ${analyzeRes.total} candidates ranked. Top: ${top?.name} (${top?.score}%)`
      )

    } catch (err: unknown) {
      console.error("Analysis failed:", err)

      let msg = "Something went wrong."

      if (err instanceof TypeError && err.message.includes("fetch")) {
        msg = "Cannot connect to backend. Make sure Flask server is running on port 5000."
      } else if (err instanceof Error) {
        msg = err.message
      }

      setError(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }, [files, jobDesc, toast])

  return (
    <AppContext.Provider value={{
      files, jobDescription: jobDesc, candidates, analytics,
      selectedCandidate, loading, error, uploadedFileNames,
      setFiles, setJobDescription: setJobDesc,
      setSelectedCandidate, runAnalysis,
      clearError: () => setError(null),
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error("useApp must be inside <AppProvider>")
  return ctx
}
