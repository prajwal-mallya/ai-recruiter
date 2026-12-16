import type { Metadata } from "next"
import "./globals.css"
import { AppProvider }   from "@/context/AppContext"
import { ToastProvider } from "@/context/ToastContext"

export const metadata: Metadata = {
  title: "AI Recruiter — Premium Screening Platform",
  description: "Luxury AI-powered resume screening and candidate intelligence.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="font-tight antialiased min-h-screen"
        style={{ background: '#0A0304', color: '#FFF8F0' }}>
        <ToastProvider>
          <AppProvider>
            {children}
          </AppProvider>
        </ToastProvider>
      </body>
    </html>
  )
}
