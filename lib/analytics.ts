import { logger } from "@/lib/logger"
import posthog from "posthog-js"
import { hasConsent } from "@/lib/consent-utils"

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
    dataLayer?: unknown[]
  }
}

export async function trackEvent(
  eventName: string,
  properties?: Record<string, unknown>,
  _incrementPublicCounter?: "web_copy" | "page_view"
) {
  void _incrementPublicCounter
  if (!hasConsent() || typeof window === "undefined") return

  const posthogKey =
    process.env.NEXT_PUBLIC_POSTHOG_KEY ||
    process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN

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

  if (!hasConsent() || typeof window === "undefined") return

  const posthogKey =
    process.env.NEXT_PUBLIC_POSTHOG_KEY ||
    process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN

  if (posthogKey) {
    posthog.captureException(error, context)
  }
}
