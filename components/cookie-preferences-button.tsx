"use client"

import { useConsent } from "@/lib/consent"

export function CookiePreferencesButton({
  className = "underline-offset-4 hover:text-foreground hover:underline",
}: {
  className?: string
}) {
  const { reset } = useConsent()

  return (
    <button type="button" onClick={reset} className={className}>
      Cookie Preferences
    </button>
  )
}
