#!/usr/bin/env node
/**
 * Satisium Design Gate — Stop Hook (Zero External Dependencies)
 *
 * When a turn finishes normally (`NO_TOOL_CALL`, not `continuationActive`),
 * checks every workspace repo (plus any cross-repo target recorded by PreToolUse)
 * that has modified or untracked `*.tsx`, `*.jsx`, or `*.css` files by running
 * `node scripts/check-design-contract.mjs --changed` (and `scripts/surface/check.mjs --changed`
 * when present). Emits `{}` (0 tokens) when clean.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import process from "node:process";

const UI_FILE_RE = /\.(?:tsx|jsx|css)$/i;

function readStdin() {
  return new Promise((resolvePromise) => {
    let raw = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (chunk) => {
      raw += chunk;
    });
    process.stdin.on("end", () => resolvePromise(raw));
  });
}

function readJsonSafe(filePath, fallback) {
  try {
    if (!existsSync(filePath)) return fallback;
    return JSON.parse(readFileSync(filePath, "utf8"));
  } catch {
    return fallback;
  }
}

function hasDirtyUiFiles(repoRoot) {
  try {
    const out = execFileSync("git", ["status", "--porcelain", "-uall"], {
      cwd: repoRoot,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    return out
      .split(/\r?\n/)
      .map((line) => line.slice(3).trim())
      .some((rel) => rel && UI_FILE_RE.test(rel));
  } catch {
    return false;
  }
}

function runCheck(repoRoot, scriptRel) {
  const scriptPath = join(repoRoot, scriptRel);
  if (!existsSync(scriptPath)) return null;
  try {
    execFileSync(process.execPath, [scriptPath, "--changed"], {
      cwd: repoRoot,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    return null;
  } catch (err) {
    const stderr = typeof err?.stderr === "string" ? err.stderr.trim() : "";
    const stdout = typeof err?.stdout === "string" ? err.stdout.trim() : "";
    const detail = [stderr, stdout].filter(Boolean).join("\n") || "Non-zero exit code";
    return `[${repoRoot}] ${scriptRel} --changed failed:\n${detail}`;
  }
}

function respond(payload) {
  process.stdout.write(`${JSON.stringify(payload)}\n`);
  process.exit(0);
}

async function main() {
  const raw = await readStdin();
  if (!raw.trim()) return respond({});

  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    return respond({});
  }

  // Loop guard: never re-block if a Stop hook already forced continuation this turn.
  if (input?.continuationActive || input?.terminationReason !== "NO_TOOL_CALL") {
    return respond({});
  }

  const candidateRoots = new Set();
  if (Array.isArray(input?.workspacePaths)) {
    for (const p of input.workspacePaths) {
      if (typeof p === "string") candidateRoots.add(resolve(p));
    }
  }
  if (input?.artifactDirectoryPath && input?.conversationId) {
    const touchedPath = join(
      input.artifactDirectoryPath,
      "scratch",
      `design_touched_repos_${input.conversationId}.json`,
    );
    for (const p of readJsonSafe(touchedPath, [])) {
      if (typeof p === "string") candidateRoots.add(resolve(p));
    }
  }

  const failures = [];
  for (const repoRoot of candidateRoots) {
    if (!existsSync(join(repoRoot, "scripts", "check-design-contract.mjs"))) continue;
    if (!hasDirtyUiFiles(repoRoot)) continue;

    const designFail = runCheck(repoRoot, "scripts/check-design-contract.mjs");
    if (designFail) failures.push(designFail);

    const surfaceFail = runCheck(repoRoot, "scripts/surface/check.mjs");
    if (surfaceFail) failures.push(surfaceFail);
  }

  if (failures.length > 0) {
    return respond({
      decision: "continue",
      reason: `Satisium Design Contract check failed — fix all reported violations before finishing:\n\n${failures.join("\n\n")}`,
    });
  }

  return respond({});
}

main().catch(() => respond({}));
