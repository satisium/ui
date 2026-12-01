import { env } from "@/lib/env"

export const SITE_URL =
  env.NEXT_PUBLIC_SITE_URL ||
  (env.NODE_ENV === "development"
    ? "http://localhost:3000"
    : "https://ui.satisium.com")

export const isDevelopment = env.NODE_ENV === "development"
