#!/usr/bin/env node
import fs from "node:fs"
import path from "node:path"

const root = process.cwd()
const failures = []

function walk(dir) {
  if (!fs.existsSync(dir)) return []
  const out = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      out.push(...walk(full))
    } else {
      out.push(path.relative(root, full).replace(/\\/g, "/"))
    }
  }
  return out
}

// 1. Zero NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION or vercel references
const scanTargets = [
  ...walk(path.join(root, "app")),
  ...walk(path.join(root, "components")),
  ...walk(path.join(root, "lib")),
  ...walk(path.join(root, "hooks")),
  ...walk(path.join(root, ".github")),
  ".env.example",
  "package.json",
]

for (const rel of scanTargets) {
  const absPath = path.join(root, rel)
  if (!fs.existsSync(absPath)) continue
  const content = fs.readFileSync(absPath, "utf8")
  if (content.includes("NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION")) {
    failures.push(
      `Legacy verification violation: NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION found in ${rel}.`
    )
  }
  if (/vercel/i.test(content)) {
    failures.push(`Forbidden platform reference: "vercel" found in ${rel}.`)
  }
}

// 2. app/sitemap.ts and app/robots.ts use SITE_URL with zero hardcoded https://
for (const seoRel of ["app/sitemap.ts", "app/robots.ts"]) {
  const seoAbs = path.join(root, seoRel)
  if (!fs.existsSync(seoAbs)) {
    failures.push(`Missing required SEO route: "${seoRel}".`)
    continue
  }
  const seoContent = fs.readFileSync(seoAbs, "utf8")
  if (!seoContent.includes("SITE_URL")) {
    failures.push(`SEO invariant failed: ${seoRel} must use SITE_URL.`)
  }
  if (/https:\/\//.test(seoContent)) {
    failures.push(
      `SEO invariant failed: ${seoRel} must not hardcode literal https:// URLs.`
    )
  }
}

// 3. public/_headers GA4/PostHog CSP + *.pages.dev noindex
const headersPath = path.join(root, "public/_headers")
if (!fs.existsSync(headersPath)) {
  failures.push('Missing required file on disk: "public/_headers".')
} else {
  const headersContent = fs.readFileSync(headersPath, "utf8")
  if (
    !/https:\/\/:project\.pages\.dev\/\*\r?\n\s+X-Robots-Tag:\s*noindex\b/.test(
      headersContent
    )
  ) {
    failures.push(
      'Headers invariant failed: public/_headers must declare "https://:project.pages.dev/*" with "X-Robots-Tag: noindex".'
    )
  }
  const requiredDomains = [
    "www.googletagmanager.com",
    "www.google-analytics.com",
    "region1.google-analytics.com",
    "*.google-analytics.com",
    "*.analytics.google.com",
    "us.i.posthog.com",
    "us-assets.i.posthog.com",
  ]
  for (const domain of requiredDomains) {
    if (!headersContent.includes(domain)) {
      failures.push(
        `Headers CSP invariant failed: public/_headers missing required telemetry domain "${domain}".`
      )
    }
  }
  for (const banned of ["'unsafe-eval'", "cdn.jsdelivr.net"]) {
    if (headersContent.includes(banned)) {
      failures.push(
        `Headers CSP invariant failed: public/_headers contains banned pattern "${banned}".`
      )
    }
  }
}

if (failures.length > 0) {
  for (const f of failures) console.error(`  ✗ ${f}`)
  process.exit(1)
}

console.log("  ✓ Clean env/platform surface (zero site-verification or vercel refs)")
console.log("  ✓ Dynamic SEO routes (app/sitemap.ts & app/robots.ts use SITE_URL)")
console.log(
  "  ✓ Security headers & CSP (GA4 + PostHog domains, pages.dev noindex, zero unsafe-eval)"
)
