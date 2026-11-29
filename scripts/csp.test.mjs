import assert from "node:assert/strict"
import test from "node:test"
import { buildCsp } from "../lib/csp.mjs"

test("buildCsp production header omits unsafe-eval and allows assets.satisium.com", () => {
  const csp = buildCsp({ isProd: true })
  assert.equal(csp.includes("'unsafe-eval'"), false)
  assert.equal(csp.includes("https://assets.satisium.com"), true)
  assert.equal(csp.includes("https://us.i.posthog.com"), true)
  assert.equal(csp.includes("https://www.googletagmanager.com"), true)
  assert.equal(csp.includes("frame-ancestors 'self'"), true)
})
