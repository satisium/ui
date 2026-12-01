import { logger } from "@/lib/logger"
import posthog from "posthog-js"
import { hasConsent } from "@/lib/consent-utils"
import { env } from "@/lib/env"

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
    dataLayer?: unknown[]
  }
}

export function isAnalyticsEnabled(
  nodeEnv: string | undefined = env.NODE_ENV,
  appEnv: string | undefined = env.NEXT_PUBLIC_APP_ENV,
  cfPagesBranch: string | undefined = env.NEXT_PUBLIC_CF_PAGES_BRANCH
): boolean {
  if (nodeEnv !== "production") return false
  if (cfPagesBranch && cfPagesBranch !== "main") return false
  if (appEnv && appEnv !== "production") return false
  return cfPagesBranch === "main" || appEnv === "production"
}

export async function trackEvent(
  eventName: string,
  properties?: Record<string, unknown>,
  _incrementPublicCounter?: "web_copy" | "page_view"
) {
  void _incrementPublicCounter
  if (!isAnalyticsEnabled() || !hasConsent() || typeof window === "undefined") {
    return
  }

  const posthogKey = env.NEXT_PUBLIC_POSTHOG_KEY

  if (posthogKey) {
    posthog.capture(eventName, properties)
  }

  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, properties)
  }
}

export function captureException(
  error: unknown,
  context?: Record<string, unknown>
) {
  logger.error("Captured exception:", error, context)

  if (!isAnalyticsEnabled() || !hasConsent() || typeof window === "undefined") {
    return
  }

  const posthogKey = env.NEXT_PUBLIC_POSTHOG_KEY

  if (posthogKey) {
    posthog.captureException(error, context)
  }
}
