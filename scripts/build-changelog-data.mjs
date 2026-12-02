import fs from "node:fs"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.join(__dirname, "..")
const CHANGELOG_PATH = path.join(ROOT, "CHANGELOG.md")

const RELEASE_HEADING_RE =
  /^##\s+(?:\[([^\]]+)\]\([^)]+\)|([0-9]+\.[0-9]+\.[0-9]+[^\s]*))\s*(?:\(([^)]+)\))?/

export function parseChangelog(markdown) {
  const lines = markdown.split(/\r?\n/)
  const releases = []
  let current = null

  for (const line of lines) {
    const match = line.match(RELEASE_HEADING_RE)
    if (match) {
      if (current) {
        current.body = current.lines.join("\n").trim()
        delete current.lines
        releases.push(current)
      }
      current = {
        version: match[1] ?? match[2],
        date: match[3] ?? null,
        lines: [],
      }
      continue
    }

    if (current) {
      current.lines.push(line)
    }
  }

  if (current) {
    current.body = current.lines.join("\n").trim()
    delete current.lines
    releases.push(current)
  }

  return releases
}

export function loadChangelogData(changelogPath = CHANGELOG_PATH) {
  if (!fs.existsSync(changelogPath)) {
    return []
  }
  const content = fs.readFileSync(changelogPath, "utf8")
  return parseChangelog(content)
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const releases = loadChangelogData()
  console.log(`Parsed ${releases.length} releases from CHANGELOG.md`)
}
