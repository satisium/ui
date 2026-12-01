// components/analytics-provider.tsx
"use client"

import posthog from "posthog-js"
import { PostHogProvider } from "posthog-js/react"
import { useEffect } from "react"
import { useConsent } from "@/lib/consent"
import { isAnalyticsEnabled } from "@/lib/analytics"
import { env } from "@/lib/env"

export function CSPostHogProvider({ children }: { children: React.ReactNode }) {
  const { status } = useConsent()

  useEffect(() => {
    const posthogKey = env.NEXT_PUBLIC_POSTHOG_KEY

    if (status === "accepted" && isAnalyticsEnabled() && posthogKey) {
      posthog.init(posthogKey, {
        api_host: env.NEXT_PUBLIC_POSTHOG_HOST,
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
