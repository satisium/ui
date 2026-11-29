#!/usr/bin/env node
/**
 * Zero-dependency verifier for every https://assets.satisium.com/... URL
 * referenced across app/, components/, content/, registry/, and public/r/*.json.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const localAssetsPublic = path.resolve(root, "..", "satisium-assets", "public");
const useLocalDisk = fs.existsSync(localAssetsPublic);

const SCAN_DIRS = ["app", "components", "content", "registry", path.join("public", "r")];
const URL_REGEX = /https:\/\/assets\.satisium\.com\/[^\s"'`>)}\]]+/g;

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

function expandUrl(rawUrl) {
  const clean = rawUrl.replace(/\\+$/, "");
  if (!clean.includes("${")) return [clean];
  if (clean.includes("images/stock/${15 + i}.webp")) {
    return Array.from({ length: 18 }, (_, i) =>
      clean.replace("${15 + i}", String(15 + i)),
    );
  }
  return [];
}

const urlLocations = new Map();
for (const relDir of SCAN_DIRS) {
  for (const file of walk(path.join(root, relDir))) {
    const content = fs.readFileSync(file, "utf8");
    const matches = content.match(URL_REGEX) || [];
    for (const m of matches) {
      for (const expanded of expandUrl(m)) {
        if (!urlLocations.has(expanded)) {
          urlLocations.set(expanded, path.relative(root, file));
        }
      }
    }
  }
}

const missing = [];
for (const [url, file] of [...urlLocations.entries()].sort()) {
  const relPath = url.replace("https://assets.satisium.com/", "");
  if (useLocalDisk) {
    const diskPath = path.join(localAssetsPublic, relPath);
    if (!fs.existsSync(diskPath)) {
      missing.push({ url, file, reason: "missing on disk" });
    }
  } else {
    try {
      const res = await fetch(url, { method: "HEAD" });
      const ct = res.headers.get("content-type") || "";
      if (res.status !== 200 || ct.startsWith("text/html")) {
        missing.push({ url, file, reason: `HTTP ${res.status} (${ct})` });
      }
    } catch (err) {
      missing.push({ url, file, reason: err.message });
    }
  }
}

console.log(
  `Checked ${urlLocations.size} unique asset URLs (${useLocalDisk ? "local disk" : "HTTP HEAD"}): ${missing.length} missing.`,
);
for (const item of missing) {
  console.error(`MISSING: ${item.url} (referenced in ${item.file}) [${item.reason}]`);
}
if (missing.length > 0) process.exit(1);
