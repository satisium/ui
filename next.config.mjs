// next.config.mjs
import { createMDX } from "fumadocs-mdx/next"
import withBundleAnalyzer from "@next/bundle-analyzer"

/** @type {import('next').NextConfig} */
const config = {
  output: "export",
  reactStrictMode: true,
  env: {
    ...(process.env.CF_PAGES_BRANCH
      ? { NEXT_PUBLIC_CF_PAGES_BRANCH: process.env.CF_PAGES_BRANCH }
      : {}),
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "assets.satisium.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "unsplash.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "github.com",
      },
    ],
  },
}

const withMDX = createMDX({})
export default withBundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
})(withMDX(config))
