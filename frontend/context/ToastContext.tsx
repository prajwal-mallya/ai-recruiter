// context/ToastContext.tsx
// ========================
// Toast notifications — those little popup messages that appear
// at the bottom right of the screen saying things like:
// "✓ Analysis complete!" or "✕ Upload failed"
//
// We use React Context to make toasts available EVERYWHERE
// in the app without passing props down through every component

"use client"

import React, {
  createContext,   // creates a Context object
  useContext,      // hook to consume a Context
  useState,        // hook to manage state
  useCallback,     // hook to memoize functions
  useEffect,       // hook to run side effects
  type ReactNode,  // TypeScript type for React children
} from "react"

// ── Types ──────────────────────────────────────────────────────────

type ToastType = "success" | "error" | "info" | "warning"
// Union type — can only be one of these four string values

interface ToastItem {
  id:      string     // unique ID so we can remove specific toasts
  type:    ToastType
  message: string
}

interface ToastContextValue {
  toast: {
    success: (msg: string) => void  // void = returns nothing
    error:   (msg: string) => void
    info:    (msg: string) => void
    warning: (msg: string) => void
  }
}

// ── Create Context ─────────────────────────────────────────────────
const ToastContext = createContext<ToastContextValue | null>(null)
// createContext(null) = start with null (no value yet)
// The actual value gets provided by ToastProvider below

// ── Provider Component ─────────────────────────────────────────────
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  // toasts = current list of active toast messages
  // setToasts = function to update that list
  // useState<ToastItem[]>([]) = start with empty array

  const addToast = useCallback((type: ToastType, message: string) => {
    const id = `${Date.now()}-${Math.random()}`
    // Create unique ID using timestamp + random number
    // Date.now() = milliseconds since 1970 (always unique-ish)
    // Math.random() = extra uniqueness just in case

    setToasts((prev) => [...prev, { id, type, message }])
    // prev = previous toasts array
    // [...prev, newToast] = spread old toasts + add new one
    // This creates a NEW array (React requires immutability)

    // Auto-remove after 4 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
      // .filter() returns only toasts where id doesn't match
      // = removes just this specific toast
    }, 4000)
    // 4000 milliseconds = 4 seconds
  }, [])
  // useCallback with [] = only create this function once
  // Prevents unnecessary re-renders

  const toast = {
    success: (msg: string) => addToast("success", msg),
    error:   (msg: string) => addToast("error",   msg),
    info:    (msg: string) => addToast("info",     msg),
    warning: (msg: string) => addToast("warning",  msg),
  }

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      {/* Render the toast stack on top of everything */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <ToastItem
            key={t.id}
            item={t}
            onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
          />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

// ── Hook ───────────────────────────────────────────────────────────
export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error("useToast must be inside <ToastProvider>")
  return ctx
}

// ── Toast UI Component ─────────────────────────────────────────────
const STYLES = {
  success: { bar: "bg-emerald-500", icon: "✓", border: "border-emerald-500/30" },
  error:   { bar: "bg-red-500",     icon: "✕", border: "border-red-500/30"     },
  info:    { bar: "bg-blue-500",    icon: "i", border: "border-blue-500/30"    },
  warning: { bar: "bg-amber-500",   icon: "!", border: "border-amber-500/30"   },
}

function ToastItem({ item, onDismiss }: { item: ToastItem; onDismiss: (id: string) => void }) {
  const [visible, setVisible] = useState(false)
  const s = STYLES[item.type]

  useEffect(() => {
    // Small delay so CSS transition plays
    const t = setTimeout(() => setVisible(true), 10)
    return () => clearTimeout(t)
    // Cleanup: cancel timeout if component unmounts early
  }, [])

  return (
    <div className={`
      pointer-events-auto flex items-start gap-3
      bg-slate-900 border ${s.border}
      rounded-xl shadow-2xl shadow-black/40
      px-4 py-3 w-80 max-w-[90vw]
      transition-all duration-300
      ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}
    `}>
      <div className={`w-1 self-stretch rounded-full flex-shrink-0 ${s.bar}`} />
      <div className={`w-5 h-5 rounded-full ${s.bar} flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mt-0.5`}>
        {s.icon}
      </div>
      <p className="flex-1 text-sm text-slate-200 leading-snug">{item.message}</p>
      <button onClick={() => onDismiss(item.id)} className="text-slate-500 hover:text-slate-300 transition-colors">
        ✕
      </button>
    </div>
  )
}