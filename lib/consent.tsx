"use client"

import { createContext, useContext, useEffect, useState } from "react"

type ConsentStatus = "pending" | "accepted" | "declined"

interface ConsentContextValue {
  status: ConsentStatus
  isInitialized: boolean
  accept: () => void
  decline: () => void
  reset: () => void
}

const ConsentContext = createContext<ConsentContextValue | null>(null)

export const CONSENT_KEY = "satisium-analytics-consent"

export function ConsentProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<ConsentStatus>("pending")
  const [isInitialized, setIsInitialized] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem(CONSENT_KEY)
    if (stored === "accepted") setStatus("accepted")
    else if (stored === "declined") setStatus("declined")

    setIsInitialized(true)
  }, [])

  const accept = () => {
    localStorage.setItem(CONSENT_KEY, "accepted")
    setStatus("accepted")
  }

  const decline = () => {
    localStorage.setItem(CONSENT_KEY, "declined")
    setStatus("declined")
  }

  const reset = () => {
    localStorage.removeItem(CONSENT_KEY)
    setStatus("pending")
  }

  return (
    <ConsentContext.Provider
      value={{ status, isInitialized, accept, decline, reset }}
    >
      {children}
    </ConsentContext.Provider>
  )
}

export function useConsent() {
  const ctx = useContext(ConsentContext)
  if (!ctx) throw new Error("useConsent must be used within ConsentProvider")
  return ctx
}
