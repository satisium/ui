#!/usr/bin/env node
/**
 * Satisium Design Gate — PreToolUse Hook (Zero External Dependencies)
 *
 * Blocks `edit_file` / `write_file` on UI files (`*.tsx`, `*.jsx`, `*.css`)
 * inside any Satisium design-bearing repo until all 5 core domain skills
 * (`design-contract`, `color`, `typography`, `motion`, `surface`) have been
 * read in this conversation session.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import process from "node:process";

const UI_FILE_RE = /\.(?:tsx|jsx|css)$/i;
const REQUIRED_SKILLS = ["design-contract", "color", "typography", "motion", "surface"];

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

function findRepoRoot(targetPath) {
  let dir = dirname(resolve(targetPath));
  while (true) {
    if (
      existsSync(join(dir, "scripts", "check-design-contract.mjs")) ||
      existsSync(join(dir, ".agents", "skills", "design-contract", "SKILL.md"))
    ) {
      return dir;
    }
    const parent = dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

function readJsonSafe(filePath, fallback) {
  try {
    if (!existsSync(filePath)) return fallback;
    return JSON.parse(readFileSync(filePath, "utf8"));
  } catch {
    return fallback;
  }
}

function collectReadSkills(transcriptPath, cachePath) {
  const seen = new Set(readJsonSafe(cachePath, []));
  if (seen.size >= REQUIRED_SKILLS.length) return seen;

  if (transcriptPath && existsSync(transcriptPath)) {
    const content = readFileSync(transcriptPath, "utf8");
    for (const skill of REQUIRED_SKILLS) {
      if (seen.has(skill)) continue;
      // Match read_file references to `.agents/skills/<skill>/SKILL.md`
      const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = new RegExp(`\\.agents/skills/${escaped}/SKILL\\.md`, "i");
      if (re.test(content)) {
        seen.add(skill);
      }
    }
  }

  return seen;
}

function recordTouchedRepo(artifactDir, conversationId, repoRoot) {
  if (!artifactDir || !conversationId) return;
  try {
    const scratchDir = join(artifactDir, "scratch");
    mkdirSync(scratchDir, { recursive: true });
    const touchedPath = join(scratchDir, `design_touched_repos_${conversationId}.json`);
    const existing = new Set(readJsonSafe(touchedPath, []));
    if (!existing.has(repoRoot)) {
      existing.add(repoRoot);
      writeFileSync(touchedPath, JSON.stringify([...existing], null, 2), "utf8");
    }
  } catch {
    // Non-fatal; Stop hook still checks workspacePaths.
  }
}

function respond(payload) {
  process.stdout.write(`${JSON.stringify(payload)}\n`);
  process.exit(0);
}

async function main() {
  const raw = await readStdin();
  if (!raw.trim()) return respond({ decision: "allow" });

  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    return respond({ decision: "allow" });
  }

  const targetPath = input?.toolCall?.args?.Path;
  if (typeof targetPath !== "string" || !UI_FILE_RE.test(targetPath)) {
    return respond({ decision: "allow" });
  }

  const repoRoot = findRepoRoot(targetPath);
  if (!repoRoot) {
    return respond({ decision: "allow" });
  }

  // Never block reading/editing inside `.agents/` itself
  if (resolve(targetPath).includes(`${join(repoRoot, ".agents")}`)) {
    return respond({ decision: "allow" });
  }

  const artifactDir = input?.artifactDirectoryPath;
  const conversationId = input?.conversationId;
  const cachePath =
    artifactDir && conversationId
      ? join(artifactDir, "scratch", `design_skills_read_${conversationId}.json`)
      : "";

  const seenSkills = collectReadSkills(input?.transcriptPath, cachePath);
  const missing = REQUIRED_SKILLS.filter((skill) => !seenSkills.has(skill));

  if (missing.length > 0) {
    const skillPaths = missing.map((s) => `${repoRoot}/.agents/skills/${s}/SKILL.md`).join(", ");
    return respond({
      decision: "deny",
      reason: `UI edit blocked by Satisium Design Gate: read these skills before editing ${basename(targetPath)}: ${skillPaths}`,
    });
  }

  if (cachePath) {
    try {
      mkdirSync(dirname(cachePath), { recursive: true });
      writeFileSync(cachePath, JSON.stringify([...seenSkills]), "utf8");
    } catch {
      // Non-fatal
    }
  }

  recordTouchedRepo(artifactDir, conversationId, repoRoot);
  return respond({ decision: "allow" });
}

main().catch(() => respond({ decision: "allow" }));
