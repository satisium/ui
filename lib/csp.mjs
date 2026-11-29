/**
 * lib/csp.mjs — single source of truth for the Content-Security-Policy header.
 *
 * Adding an integration? Add its origins here,
 * never by patching a raw string inside next.config.mjs.
 */
export function buildCsp({
  isProd = process.env.NODE_ENV === "production",
  extraConnect = [],
  extraScript = [],
  extraFrame = [],
} = {}) {
  const errorTracking = Boolean(
    process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN,
  );

  const script = [
    "'self'",
    "'unsafe-inline'",
    ...(isProd ? [] : ["'unsafe-eval'"]),
    "https://www.googletagmanager.com",
    "https://us-assets.i.posthog.com",
    ...extraScript,
  ];

  const connect = [
    "'self'",
    "https://api.github.com",
    "https://assets.satisium.com",
    "https://www.googletagmanager.com",
    "https://www.google-analytics.com",
    "https://*.google-analytics.com",
    "https://*.analytics.google.com",
    "https://region1.google-analytics.com",
    "https://us.i.posthog.com",
    "https://us-assets.i.posthog.com",
    ...(errorTracking
      ? ["https://*.ingest.sentry.io", "https://*.ingest.us.sentry.io"]
      : []),
    ...extraConnect,
  ];

  return (
    [
      "default-src 'self'",
      `script-src ${script.join(" ")}`,
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "img-src 'self' data: blob: https://assets.satisium.com https://www.google-analytics.com https://region1.google-analytics.com https:",
      "font-src 'self' data: https:",
      "media-src 'self' https://assets.satisium.com",
      `connect-src ${connect.join(" ")}`,
      `frame-src ${["'self'", ...extraFrame].join(" ")}`,
      "frame-ancestors 'self'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
    ].join("; ") + ";"
  );
}
