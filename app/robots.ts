import { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/config"

export const dynamic = "force-static"

const ALLOW_PATHS = ["/", "/llms.txt", "/llms-full.txt", "/llms/"]
const DISALLOW_PATHS = ["/api/", "/test/", "/embed/", "/preview/"]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ALLOW_PATHS,
        disallow: DISALLOW_PATHS,
      },
      {
        userAgent: "GPTBot",
        allow: ALLOW_PATHS,
        disallow: DISALLOW_PATHS,
      },
      {
        userAgent: "ClaudeBot",
        allow: ALLOW_PATHS,
        disallow: DISALLOW_PATHS,
      },
      {
        userAgent: "PerplexityBot",
        allow: ALLOW_PATHS,
        disallow: DISALLOW_PATHS,
      },
      {
        userAgent: "Google-Extended",
        allow: ALLOW_PATHS,
        disallow: DISALLOW_PATHS,
      },
      {
        userAgent: "Applebot-Extended",
        allow: ALLOW_PATHS,
        disallow: DISALLOW_PATHS,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
