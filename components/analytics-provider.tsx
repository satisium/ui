// components/analytics-provider.tsx
"use client"

import posthog from "posthog-js"
import { PostHogProvider } from "posthog-js/react"
import { useEffect } from "react"
import { useConsent } from "@/lib/consent"

const isProductionEnv =
  (!process.env.NEXT_PUBLIC_APP_ENV ||
    process.env.NEXT_PUBLIC_APP_ENV === "production") &&
  (!process.env.NEXT_PUBLIC_CF_PAGES_BRANCH ||
    process.env.NEXT_PUBLIC_CF_PAGES_BRANCH === "main") &&
  (!process.env.NEXT_PUBLIC_VERCEL_ENV ||
    process.env.NEXT_PUBLIC_VERCEL_ENV === "production")

export function CSPostHogProvider({ children }: { children: React.ReactNode }) {
  const { status } = useConsent()

  useEffect(() => {
    const posthogKey =
      process.env.NEXT_PUBLIC_POSTHOG_KEY ||
      process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN

    if (status === "accepted" && isProductionEnv && posthogKey) {
      posthog.init(posthogKey, {
        api_host:
          process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
        ui_host: "https://us.posthog.com",
        capture_pageview: false,
        capture_pageleave: true,
        person_profiles: "identified_only",
        disable_session_recording: true,
        cross_subdomain_cookie: true,
      })

      posthog.register({
        ecosystem: "satisium",
        pillar: "design",
        cluster: "studio",
        product_type: "library",
        app_id: "ui",
        app_name: "satisium-ui",
      })
    } else {
      posthog.opt_out_capturing()
    }
  }, [status])

  return <PostHogProvider client={posthog}>{children}</PostHogProvider>
}
