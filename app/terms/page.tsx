import type { Metadata } from "next"
import Link from "next/link"

export const dynamic = "force-static"

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms of Service and open-source licensing for Satisium UI, operated by The Satisium Umbrella.",
  alternates: {
    canonical: "/terms",
  },
}

export default function TermsPage() {
  return (
    <main className="container mx-auto max-w-3xl px-4 py-12 md:px-8 lg:px-16">
      <h1 className="font-heading text-3xl font-bold tracking-tight md:text-4xl">
        Terms of Service
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Last updated: November 29, 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            1. Acceptance of Terms
          </h2>
          <p>
            By accessing or using Satisium UI (operated by The Satisium
            Umbrella), you agree to be bound by these Terms of Service and our{" "}
            <Link
              href="/privacy"
              className="text-foreground underline underline-offset-4"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            2. Open-Source License
          </h2>
          <p>
            All UI components and registry code published in Satisium UI are
            provided under the MIT License unless explicitly noted otherwise.
            You may use, copy, modify, and distribute them in personal and
            commercial projects.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            3. Disclaimer of Warranties
          </h2>
          <p>
            Satisium UI is provided &ldquo;as is&rdquo; without warranty of any
            kind, express or implied. In no event shall The Satisium Umbrella or
            its contributors be liable for any damages arising from the use of
            this software or documentation.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            4. Contact
          </h2>
          <p>
            Questions regarding these terms may be sent to{" "}
            <a
              href="mailto:legal@satisium.com"
              className="text-foreground underline underline-offset-4"
            >
              legal@satisium.com
            </a>
            .
          </p>
        </section>
      </div>
    </main>
  )
}
