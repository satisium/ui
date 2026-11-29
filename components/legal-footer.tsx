"use client"

import Link from "next/link"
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

export function LegalFooter() {
  return (
    <footer className="border-t border-border/50 bg-background px-4 py-6 text-xs text-muted-foreground sm:px-8 lg:px-16">
      <div className="container mx-auto flex flex-col items-center justify-between gap-3 sm:flex-row">
        <p>© {new Date().getFullYear()} The Satisium Umbrella</p>
        <nav
          aria-label="Legal"
          className="flex flex-wrap items-center gap-4"
        >
          <Link
            href="/privacy"
            className="underline-offset-4 hover:text-foreground hover:underline"
          >
            Privacy
          </Link>
          <Link
            href="/terms"
            className="underline-offset-4 hover:text-foreground hover:underline"
          >
            Terms
          </Link>
          <Link
            href="/cookies"
            className="underline-offset-4 hover:text-foreground hover:underline"
          >
            Cookies
          </Link>
          <CookiePreferencesButton />
        </nav>
      </div>
    </footer>
  )
}
