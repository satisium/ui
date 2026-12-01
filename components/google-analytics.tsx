"use client"

import { GoogleAnalytics as NextGA } from "@next/third-parties/google"
import { useEffect } from "react"
import { useConsent } from "@/lib/consent"
import { isAnalyticsEnabled } from "@/lib/analytics"
import { env } from "@/lib/env"

export function GoogleAnalytics() {
  const { status } = useConsent()
  const gaId = env.NEXT_PUBLIC_GA_MEASUREMENT_ID
  const analyticsEnabled = isAnalyticsEnabled()

  useEffect(() => {
    if (typeof window === "undefined") return

    window.dataLayer = window.dataLayer || []
    if (typeof window.gtag !== "function") {
      window.gtag = function gtag(...args: unknown[]) {
        window.dataLayer?.push(args)
      }
    }

    // Initialize Google Consent Mode v2 with denied defaults
    window.gtag("consent", "default", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    })

    if (status === "accepted" && analyticsEnabled) {
      window.gtag("consent", "update", {
        analytics_storage: "granted",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      })
    }
  }, [status, analyticsEnabled])

  if (status !== "accepted" || !analyticsEnabled || !gaId) return null

  return <NextGA gaId={gaId} />
}
