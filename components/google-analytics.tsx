"use client"

import { GoogleAnalytics as NextGA } from "@next/third-parties/google"
import { useEffect } from "react"
import { useConsent } from "@/lib/consent"

const isProductionEnv =
  (!process.env.NEXT_PUBLIC_APP_ENV ||
    process.env.NEXT_PUBLIC_APP_ENV === "production") &&
  (!process.env.NEXT_PUBLIC_CF_PAGES_BRANCH ||
    process.env.NEXT_PUBLIC_CF_PAGES_BRANCH === "main") &&
  (!process.env.NEXT_PUBLIC_VERCEL_ENV ||
    process.env.NEXT_PUBLIC_VERCEL_ENV === "production")

export function GoogleAnalytics() {
  const { status } = useConsent()
  const gaId =
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || process.env.NEXT_PUBLIC_GA_ID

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

    if (status === "accepted" && isProductionEnv) {
      window.gtag("consent", "update", {
        analytics_storage: "granted",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      })
    }
  }, [status])

  if (status !== "accepted" || !isProductionEnv || !gaId) return null

  return <NextGA gaId={gaId} />
}
