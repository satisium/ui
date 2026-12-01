import fs from "node:fs"
import path from "node:path"
import ts from "typescript"
import { describe, expect, it, vi } from "vitest"
import posthog from "posthog-js"
import { isAnalyticsEnabled, trackEvent } from "@/lib/analytics"
import * as consentUtils from "@/lib/consent-utils"
import { env } from "@/lib/env"

const ROOT = path.resolve(__dirname, "..")

function resolveTsModule(importPath: string): string | null {
  const rel = importPath.replace(/^@\//, "")
  const base = path.join(ROOT, rel)
  for (const ext of [".ts", ".tsx", "/index.ts", "/index.tsx"]) {
    if (fs.existsSync(base + ext)) return base + ext
  }
  return null
}

describe("registry/index.ts integrity", () => {
  it("every registry entry has a non-empty key, name, and valid file references on disk", () => {
    const registryPath = path.join(ROOT, "registry/index.ts")
    const sourceText = fs.readFileSync(registryPath, "utf8")
    const sf = ts.createSourceFile(
      registryPath,
      sourceText,
      ts.ScriptTarget.Latest,
      true
    )

    let entryCount = 0
    for (const stmt of sf.statements) {
      if (!ts.isVariableStatement(stmt)) continue
      for (const decl of stmt.declarationList.declarations) {
        if (
          !ts.isIdentifier(decl.name) ||
          decl.name.text !== "registry" ||
          !decl.initializer ||
          !ts.isObjectLiteralExpression(decl.initializer)
        ) {
          continue
        }

        for (const prop of decl.initializer.properties) {
          if (!ts.isPropertyAssignment(prop)) continue
          const key =
            ts.isStringLiteral(prop.name) || ts.isIdentifier(prop.name)
              ? prop.name.text
              : ""
          expect(key.trim().length).toBeGreaterThan(0)
          expect(ts.isObjectLiteralExpression(prop.initializer)).toBe(true)

          if (!ts.isObjectLiteralExpression(prop.initializer)) continue
          entryCount++

          const nameProp = prop.initializer.properties.find(
            (p) =>
              ts.isPropertyAssignment(p) &&
              ts.isIdentifier(p.name) &&
              p.name.text === "name"
          )
          expect(nameProp).toBeDefined()
          if (
            nameProp &&
            ts.isPropertyAssignment(nameProp) &&
            ts.isStringLiteral(nameProp.initializer)
          ) {
            expect(nameProp.initializer.text.trim().length).toBeGreaterThan(0)
          }

          // Verify all @/registry/* dynamic imports inside the entry resolve on disk
          const visit = (node: ts.Node) => {
            if (
              ts.isCallExpression(node) &&
              node.expression.kind === ts.SyntaxKind.ImportKeyword &&
              node.arguments.length === 1 &&
              ts.isStringLiteral(node.arguments[0])
            ) {
              const target = node.arguments[0].text
              if (target.startsWith("@/")) {
                expect(resolveTsModule(target)).not.toBeNull()
              }
            }
            ts.forEachChild(node, visit)
          }
          visit(prop.initializer)
        }
      }
    }

    expect(entryCount).toBeGreaterThan(0)
  })
})

describe("env & analytics gates", () => {
  it("loads validated env with Zero-Key Boot defaults", () => {
    expect(env.NEXT_PUBLIC_POSTHOG_HOST).toBeTruthy()
    expect(["development", "test", "production"]).toContain(env.NODE_ENV)
  })

  it("isAnalyticsEnabled rejects non-production and non-main branches", () => {
    expect(isAnalyticsEnabled("development", "production", "main")).toBe(false)
    expect(isAnalyticsEnabled("test", "production", "main")).toBe(false)
    expect(isAnalyticsEnabled("production", "preview", "main")).toBe(false)
    expect(isAnalyticsEnabled("production", "production", "feat/x")).toBe(false)
    expect(isAnalyticsEnabled("production", undefined, undefined)).toBe(false)
    expect(isAnalyticsEnabled("production", "production", "main")).toBe(true)
    expect(isAnalyticsEnabled("production", undefined, "main")).toBe(true)
  })

  it("trackEvent does not dispatch to gtag or posthog when isAnalyticsEnabled() is false even with consent", async () => {
    const consentSpy = vi.spyOn(consentUtils, "hasConsent").mockReturnValue(true)
    const gtagSpy = vi.fn()
    const captureSpy = vi.spyOn(posthog, "capture")
    vi.stubGlobal("window", { gtag: gtagSpy })

    try {
      await trackEvent("test_event", { ok: true })
      expect(gtagSpy).not.toHaveBeenCalled()
      expect(captureSpy).not.toHaveBeenCalled()
    } finally {
      consentSpy.mockRestore()
      captureSpy.mockRestore()
      vi.unstubAllGlobals()
    }
  })
})
