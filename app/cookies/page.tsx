import type { Metadata } from "next"
import Link from "next/link"
import { CookiePreferencesButton } from "@/components/cookie-preferences-button"

export const dynamic = "force-static"

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    "How Satisium UI uses cookies and local storage for consent preferences and optional analytics.",
  alternates: {
    canonical: "/cookies",
  },
}

export default function CookiesPage() {
  return (
    <main className="container mx-auto max-w-3xl px-4 py-12 md:px-8 lg:px-16">
      <h1 className="font-heading text-3xl font-bold tracking-tight md:text-4xl">
        Cookie Policy
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Last updated: November 29, 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            1. Essential Storage
          </h2>
          <p>
            Satisium UI stores your theme preference and analytics consent
            decision in browser local storage so the interface remembers your
            choices across visits.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            2. Optional Analytics Cookies
          </h2>
          <p>
            Only when you explicitly click &ldquo;Accept&rdquo; on our consent
            banner do we initialize PostHog and Google Analytics (with Google
            Consent Mode v2). Ad storage, ad user data, and ad personalization
            always remain denied.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            3. Manage Your Preferences
          </h2>
          <p>
            You can reset your cookie consent preference at any time using the
            button below or in the site footer. See our{" "}
            <Link
              href="/privacy"
              className="text-foreground underline underline-offset-4"
            >
              Privacy Policy
            </Link>{" "}
            for additional details.
          </p>
          <div className="pt-2">
            <CookiePreferencesButton className="inline-flex h-8 items-center rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-accent" />
          </div>
        </section>
      </div>
    </main>
  )
}
