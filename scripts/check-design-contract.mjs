#!/usr/bin/env node
/* Universal Design Contract Checker — Zero-Dependency Standalone Script (Do Not Edit) */

// ../design-system/packages/checker/dist/cli-entry.js
import process2 from "node:process";

// ../design-system/packages/checker/dist/contracts.js
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
var SUPPORTED_CONTRACT_VERSION = 1;
var DEFAULT_CHECKER_IGNORE_PATHS = [
  "**/node_modules/**",
  "**/.git/**",
  "**/.next/**",
  "**/dist/**",
  "**/out/**",
  "**/build/**",
  "**/coverage/**",
  "**/emails/**",
  "**/opengraph-image.*",
  "**/*.test.*",
  "**/*.spec.*",
  "design-system/**",
  "styles/*/*.generated.*",
  "src/styles/*/*.generated.*",
  "styles/*/*.tailwind.css",
  "src/styles/*/*.tailwind.css",
  "styles/*/*.contract.json",
  "src/styles/*/*.contract.json",
  "styles/*/*.preload.json",
  "src/styles/*/*.preload.json",
  "styles/surface.css",
  "src/styles/surface.css",
  "styles/typeset.css",
  "src/styles/typeset.css"
];
var ContractVersionMismatchError = class extends Error {
  exitCode = 2;
  foundVersion;
  contractPath;
  constructor(contractPath, foundVersion) {
    super(`Unsupported contractVersion ${foundVersion} in ${contractPath} (this checker supports contractVersion ${SUPPORTED_CONTRACT_VERSION}). Run "npx shadcn@latest add @satisium/guard" to update your checker.`);
    this.name = "ContractVersionMismatchError";
    this.foundVersion = foundVersion;
    this.contractPath = contractPath;
  }
};
function normalizePosixPath(filePath) {
  return filePath.replace(/\\/g, "/").replace(/^\.\//, "");
}
function globToRegExp(pattern) {
  const norm = normalizePosixPath(pattern);
  let regexStr = "^";
  let i = 0;
  while (i < norm.length) {
    const ch = norm[i];
    if (ch === "*") {
      if (norm[i + 1] === "*") {
        if (norm[i + 2] === "/") {
          regexStr += "(?:.*/)?";
          i += 3;
        } else {
          regexStr += ".*";
          i += 2;
        }
      } else {
        regexStr += "[^/]*";
        i += 1;
      }
      continue;
    }
    if (ch === "?") {
      regexStr += "[^/]";
      i += 1;
      continue;
    }
    if (".+^${}()|[]\\".includes(ch)) {
      regexStr += `\\${ch}`;
    } else {
      regexStr += ch;
    }
    i += 1;
  }
  regexStr += "$";
  return new RegExp(regexStr);
}
function matchesAnyGlob(relPath, patterns) {
  const norm = normalizePosixPath(relPath);
  for (const pat of patterns) {
    if (globToRegExp(pat).test(norm)) {
      return true;
    }
  }
  return false;
}
function resolveMatchedScopes(relPath, scopes) {
  const matched = [];
  for (const [scopeName, cfg] of Object.entries(scopes)) {
    if (cfg.paths.length > 0 && matchesAnyGlob(relPath, cfg.paths)) {
      matched.push(scopeName);
    }
  }
  return matched;
}
function readSocketSidecar(rootDir, socket) {
  const candidates = [
    { dir: join("src", "styles", socket), relPrefix: `src/styles/${socket}` },
    { dir: join("styles", socket), relPrefix: `styles/${socket}` }
  ];
  for (const cand of candidates) {
    const fullContractPath = join(rootDir, cand.dir, `${socket}.contract.json`);
    if (!existsSync(fullContractPath))
      continue;
    const raw = readFileSync(fullContractPath, "utf8");
    const parsed = JSON.parse(raw);
    if (typeof parsed.contractVersion !== "number" || parsed.contractVersion !== SUPPORTED_CONTRACT_VERSION) {
      throw new ContractVersionMismatchError(`${cand.relPrefix}/${socket}.contract.json`, typeof parsed.contractVersion === "number" ? parsed.contractVersion : -1);
    }
    const tailwindCssPresent = existsSync(join(rootDir, cand.dir, `${socket}.tailwind.css`));
    return {
      contract: parsed,
      contractPath: `${cand.relPrefix}/${socket}.contract.json`,
      tailwindCssPresent
    };
  }
  return void 0;
}
function loadWorkspaceContracts(rootDir) {
  const color = readSocketSidecar(rootDir, "color");
  const type = readSocketSidecar(rootDir, "type");
  const motion = readSocketSidecar(rootDir, "motion");
  const surface = readSocketSidecar(rootDir, "surface");
  const surfaceCssPresent = Boolean(surface) || existsSync(join(rootDir, "src", "styles", "surface.css")) || existsSync(join(rootDir, "styles", "surface.css"));
  const mode = color || type || motion || surface ? "sidecar" : "guard";
  const mergedIgnore = new Set(DEFAULT_CHECKER_IGNORE_PATHS);
  for (const p of color?.contract.ignorePaths ?? [])
    mergedIgnore.add(p);
  for (const p of type?.contract.ignorePaths ?? [])
    mergedIgnore.add(p);
  for (const p of motion?.contract.ignorePaths ?? [])
    mergedIgnore.add(p);
  for (const p of surface?.contract.ignorePaths ?? [])
    mergedIgnore.add(p);
  return {
    mode,
    color,
    type,
    motion,
    surface,
    surfaceCssPresent,
    ignorePaths: Array.from(mergedIgnore)
  };
}

// ../design-system/packages/checker/dist/runner.js
import { execFileSync } from "node:child_process";
import { existsSync as existsSync2, readdirSync, readFileSync as readFileSync2, statSync } from "node:fs";
import { join as join2, resolve } from "node:path";
import { performance } from "node:perf_hooks";

// ../design-system/packages/checker/dist/lexer.js
var CSS_EXTENSIONS = /* @__PURE__ */ new Set([".css", ".pcss", ".postcss", ".scss"]);
var SCRIPT_EXTENSIONS = /* @__PURE__ */ new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"]);
var MARKUP_EXTENSIONS = /* @__PURE__ */ new Set([".vue", ".svelte", ".astro", ".html", ".htm"]);
var IGNORE_DIRECTIVE_RE = /\b(color|type|motion|surface)-engine-ignore\s*:\s*([^\r\n*]+?)(?:\*\/|-->|$)/gi;
var CSS_PROP_RE = /^(?:--[a-zA-Z0-9_-]+|[a-z][a-z0-9-]*)$/;
var CSS_VAR_REF_RE = /\bvar\(\s*(--[a-zA-Z0-9_-]+)/g;
var IMPORTANT_SUFFIX_RE = /\s*!important\s*$/i;
var GLSL_MARKER_RE = /\b(?:gl_FragColor|gl_Position|gl_FragCoord|precision\s+(?:lowp|mediump|highp)\s+float|void\s+main\s*\(\s*\)|uniform\s+(?:float|vec[234]|mat[234]|sampler2D))\b/;
var CANVAS_ASSIGN_RE = /\.(?:fillStyle|strokeStyle|shadowColor)\s*=\s*(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)/g;
var CANVAS_COLOR_STOP_RE = /\.addColorStop\s*\([^)]*\)/g;
var STYLE_TAG_RE = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
var SVG_PAINT_ATTR_RE = /\b(?:fill|stroke|stopColor|stop-color|floodColor|flood-color|lightingColor|lighting-color)\s*=\s*(?:"[^"]*"|'[^']*'|\{\s*(?:"[^"]*"|'[^']*')\s*\})/g;
var CLASS_HELPER_CALL_RE = /\b(?:cn|clsx|cva|twMerge|cx|tv)\s*\(/g;
var CLASS_ATTR_START_RE = /(?:\bclassName|\bclass|:class)\s*=\s*/g;
var STYLE_JSX_START_RE = /\bstyle\s*=\s*\{\{/g;
var STYLE_HTML_ATTR_RE = /\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
var DATA_ATTR_RE = /\b(data-(?:color|type|motion)-[a-z0-9-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|\{\s*"([^"]*)"\s*\}|\{\s*'([^']*)'\s*\}))?/g;
var INLINE_SPRING_KEY_RE = /\b(?:type\s*:\s*(?:"spring"|'spring')|stiffness\s*:\s*\d+(?:\.\d+)?)\b/g;
function classifyFileKind(filePath) {
  const lower = filePath.toLowerCase();
  const dotIdx = lower.lastIndexOf(".");
  if (dotIdx === -1)
    return "unknown";
  const ext = lower.slice(dotIdx);
  if (CSS_EXTENSIONS.has(ext))
    return "css";
  if (SCRIPT_EXTENSIONS.has(ext))
    return "script";
  if (MARKUP_EXTENSIONS.has(ext))
    return "markup";
  return "unknown";
}
function buildLineStarts(source) {
  const starts = [0];
  for (let i = 0; i < source.length; i++) {
    if (source.charCodeAt(i) === 10) {
      starts.push(i + 1);
    }
  }
  return starts;
}
function offsetToLine(lineStarts, offset) {
  let lo = 0;
  let hi = lineStarts.length - 1;
  while (lo <= hi) {
    const mid = lo + hi >>> 1;
    if (lineStarts[mid] <= offset) {
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return hi + 1;
}
function preserveNewlines(chunk) {
  return chunk.replace(/[^\n]/g, " ");
}
function collectIgnoreDirectives(commentText, baseLine, out) {
  const lines = commentText.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const lineText = lines[i];
    IGNORE_DIRECTIVE_RE.lastIndex = 0;
    let match;
    while ((match = IGNORE_DIRECTIVE_RE.exec(lineText)) !== null) {
      const socket = match[1].toLowerCase();
      const reason = match[2].trim();
      if (reason.length > 0) {
        out.push({ socket, line: baseLine + i, reason });
      }
    }
  }
}
function isIgnoredLine(directives, socket, line) {
  for (const dir of directives) {
    if (dir.socket === socket && (dir.line === line || dir.line === line - 1)) {
      return true;
    }
  }
  return false;
}
function extractCssVarRefs(text, line, out) {
  CSS_VAR_REF_RE.lastIndex = 0;
  let match;
  while ((match = CSS_VAR_REF_RE.exec(text)) !== null) {
    out.push({ name: match[1], line });
  }
}
function lexCss(source, lineOffset = 0) {
  const cssLayers = [];
  const cssDeclarations = [];
  const cssVarRefs = [];
  const ignoreDirectives = [];
  const blockStack = [];
  let keyframesDepth = 0;
  let reducedMotionDepth = 0;
  let parenDepth = 0;
  let line = 1 + lineOffset;
  let buf = "";
  let bufStartLine = line;
  const flushDeclaration = () => {
    const trimmed = buf.trim();
    const startLine = bufStartLine;
    buf = "";
    if (trimmed.length === 0)
      return;
    if (trimmed.startsWith("@")) {
      const layerMatch = /^@layer\s+([^;{]+)$/i.exec(trimmed);
      if (layerMatch) {
        const layers = layerMatch[1].split(",").map((s) => s.trim()).filter(Boolean);
        if (layers.length > 0) {
          cssLayers.push({ layers, line: startLine });
        }
      }
      return;
    }
    if (blockStack.length === 0)
      return;
    const colonIdx = trimmed.indexOf(":");
    if (colonIdx === -1)
      return;
    const property = trimmed.slice(0, colonIdx).trim().toLowerCase();
    if (!CSS_PROP_RE.test(property))
      return;
    const rawValue = trimmed.slice(colonIdx + 1).trim();
    const important = IMPORTANT_SUFFIX_RE.test(rawValue);
    const value = important ? rawValue.replace(IMPORTANT_SUFFIX_RE, "").trim() : rawValue;
    cssDeclarations.push({
      property,
      value,
      line: startLine,
      important,
      inKeyframes: keyframesDepth > 0,
      inReducedMotion: reducedMotionDepth > 0
    });
    extractCssVarRefs(value, startLine, cssVarRefs);
  };
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    const next = source[i + 1];
    if (ch === "/" && next === "*") {
      const commentStartLine = line;
      const start = i + 2;
      i += 2;
      while (i < source.length) {
        if (source[i] === "\n")
          line += 1;
        if (source[i] === "*" && source[i + 1] === "/") {
          collectIgnoreDirectives(source.slice(start, i), commentStartLine, ignoreDirectives);
          i += 1;
          break;
        }
        i += 1;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      if (buf.length === 0)
        bufStartLine = line;
      const quote = ch;
      buf += ch;
      i += 1;
      while (i < source.length) {
        const c = source[i];
        buf += c;
        if (c === "\n")
          line += 1;
        if (c === "\\" && i + 1 < source.length) {
          i += 1;
          const esc = source[i];
          buf += esc;
          if (esc === "\n")
            line += 1;
        } else if (c === quote) {
          break;
        }
        i += 1;
      }
      continue;
    }
    if (ch === "\n") {
      line += 1;
      if (buf.length > 0)
        buf += "\n";
      continue;
    }
    if (ch === "(") {
      parenDepth += 1;
      if (buf.length === 0)
        bufStartLine = line;
      buf += ch;
      continue;
    }
    if (ch === ")") {
      if (parenDepth > 0)
        parenDepth -= 1;
      if (buf.length === 0)
        bufStartLine = line;
      buf += ch;
      continue;
    }
    if (parenDepth === 0 && ch === ";") {
      flushDeclaration();
      continue;
    }
    if (parenDepth === 0 && ch === "{") {
      const prelude = buf.trim().toLowerCase();
      buf = "";
      let kind = "other";
      if (/^@(?:-[a-z]+-)?keyframes\b/.test(prelude)) {
        kind = "keyframes";
        keyframesDepth += 1;
      } else if (/^@media\b/.test(prelude) && prelude.includes("prefers-reduced-motion")) {
        kind = "reduced-motion";
        reducedMotionDepth += 1;
      }
      blockStack.push(kind);
      continue;
    }
    if (parenDepth === 0 && ch === "}") {
      flushDeclaration();
      const popped = blockStack.pop();
      if (popped === "keyframes" && keyframesDepth > 0)
        keyframesDepth -= 1;
      if (popped === "reduced-motion" && reducedMotionDepth > 0)
        reducedMotionDepth -= 1;
      continue;
    }
    if (buf.length === 0 && /\s/.test(ch))
      continue;
    if (buf.length === 0)
      bufStartLine = line;
    buf += ch;
  }
  flushDeclaration();
  return { cssLayers, cssDeclarations, cssVarRefs, ignoreDirectives };
}
function isRegexStartContext(prevNonWs) {
  return prevNonWs === "" || "([{:;,=!?&|+~^-*<>".includes(prevNonWs);
}
function maskScriptAndMarkup(source) {
  const ignoreDirectives = [];
  const maskedChars = [];
  const bareChars = [];
  let line = 1;
  let prevNonWs = "";
  let prevIdent = "";
  const pushBoth = (ch) => {
    maskedChars.push(ch);
    bareChars.push(ch);
  };
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    const next = source[i + 1];
    if (ch === "/" && next === "/") {
      const start = i + 2;
      const startLine = line;
      while (i < source.length && source[i] !== "\n") {
        maskedChars.push(" ");
        bareChars.push(" ");
        i += 1;
      }
      collectIgnoreDirectives(source.slice(start, i), startLine, ignoreDirectives);
      if (i < source.length && source[i] === "\n") {
        pushBoth("\n");
        line += 1;
      }
      continue;
    }
    if (ch === "/" && next === "*") {
      const start = i + 2;
      const startLine = line;
      maskedChars.push(" ", " ");
      bareChars.push(" ", " ");
      i += 2;
      while (i < source.length) {
        if (source[i] === "*" && source[i + 1] === "/") {
          collectIgnoreDirectives(source.slice(start, i), startLine, ignoreDirectives);
          maskedChars.push(" ", " ");
          bareChars.push(" ", " ");
          i += 1;
          break;
        }
        const c = source[i];
        if (c === "\n") {
          pushBoth("\n");
          line += 1;
        } else {
          maskedChars.push(" ");
          bareChars.push(" ");
        }
        i += 1;
      }
      continue;
    }
    if (ch === "<" && source.slice(i, i + 4) === "<!--") {
      const start = i + 4;
      const startLine = line;
      for (let k = 0; k < 4; k++) {
        maskedChars.push(" ");
        bareChars.push(" ");
      }
      i += 4;
      while (i < source.length) {
        if (source.slice(i, i + 3) === "-->") {
          collectIgnoreDirectives(source.slice(start, i), startLine, ignoreDirectives);
          for (let k = 0; k < 3; k++) {
            maskedChars.push(" ");
            bareChars.push(" ");
          }
          i += 2;
          break;
        }
        const c = source[i];
        if (c === "\n") {
          pushBoth("\n");
          line += 1;
        } else {
          maskedChars.push(" ");
          bareChars.push(" ");
        }
        i += 1;
      }
      continue;
    }
    if (ch === "/" && next !== "/" && next !== "*" && isRegexStartContext(prevNonWs)) {
      let j = i + 1;
      let inCharClass = false;
      let closed = false;
      while (j < source.length) {
        const rc = source[j];
        if (rc === "\n")
          break;
        if (rc === "\\" && j + 1 < source.length) {
          j += 2;
          continue;
        }
        if (rc === "[")
          inCharClass = true;
        else if (rc === "]")
          inCharClass = false;
        else if (rc === "/" && !inCharClass) {
          closed = true;
          break;
        }
        j += 1;
      }
      if (closed) {
        let end = j + 1;
        while (end < source.length && /[a-z]/i.test(source[end])) {
          end += 1;
        }
        for (let k = i; k < end; k++) {
          maskedChars.push(" ");
          bareChars.push(" ");
        }
        i = end - 1;
        prevNonWs = "/";
        prevIdent = "";
        continue;
      }
    }
    if (ch === '"' || ch === "'") {
      const quote = ch;
      const strStart = i;
      i += 1;
      while (i < source.length) {
        const c = source[i];
        if (c === "\\" && i + 1 < source.length) {
          if (source[i + 1] === "\n")
            line += 1;
          i += 2;
          continue;
        }
        if (c === "\n")
          line += 1;
        if (c === quote)
          break;
        i += 1;
      }
      const raw = source.slice(strStart, i + 1);
      const isShaderStr = GLSL_MARKER_RE.test(raw);
      if (isShaderStr) {
        const blank = preserveNewlines(raw);
        maskedChars.push(blank);
        bareChars.push(blank);
      } else {
        maskedChars.push(raw);
        bareChars.push(preserveNewlines(raw));
      }
      prevNonWs = quote;
      prevIdent = "";
      continue;
    }
    if (ch === "`") {
      const tplStart = i;
      const isShaderTag = prevIdent === "glsl" || prevIdent === "wgsl";
      i += 1;
      let exprBraceDepth = 0;
      while (i < source.length) {
        const c = source[i];
        if (c === "\\" && i + 1 < source.length) {
          if (source[i + 1] === "\n")
            line += 1;
          i += 2;
          continue;
        }
        if (c === "\n")
          line += 1;
        if (exprBraceDepth === 0 && c === "$" && source[i + 1] === "{") {
          exprBraceDepth = 1;
          i += 2;
          continue;
        }
        if (exprBraceDepth > 0) {
          if (c === "{")
            exprBraceDepth += 1;
          else if (c === "}")
            exprBraceDepth -= 1;
          i += 1;
          continue;
        }
        if (c === "`")
          break;
        i += 1;
      }
      const raw = source.slice(tplStart, i + 1);
      if (isShaderTag || GLSL_MARKER_RE.test(raw)) {
        const blank = preserveNewlines(raw);
        maskedChars.push(blank);
        bareChars.push(blank);
      } else {
        maskedChars.push(raw);
        bareChars.push(preserveNewlines(raw));
      }
      prevNonWs = "`";
      prevIdent = "";
      continue;
    }
    if (ch === "\n") {
      pushBoth("\n");
      line += 1;
      continue;
    }
    pushBoth(ch);
    if (!/\s/.test(ch)) {
      prevNonWs = ch;
      if (/[a-zA-Z0-9_$]/.test(ch)) {
        prevIdent += ch;
      } else {
        prevIdent = "";
      }
    } else if (prevIdent.length > 0) {
      prevIdent = "";
    }
  }
  return {
    masked: maskedChars.join(""),
    bareCode: bareChars.join(""),
    ignoreDirectives
  };
}
function findMatchingDelimiter(source, openIndex, openCh, closeCh) {
  let depth = 0;
  for (let i = openIndex; i < source.length; i++) {
    const ch = source[i];
    if (ch === '"' || ch === "'" || ch === "`") {
      const q = ch;
      i += 1;
      while (i < source.length) {
        if (source[i] === "\\" && i + 1 < source.length) {
          i += 2;
          continue;
        }
        if (source[i] === q)
          break;
        i += 1;
      }
      continue;
    }
    if (ch === openCh) {
      depth += 1;
    } else if (ch === closeCh) {
      depth -= 1;
      if (depth === 0)
        return i;
    }
  }
  return -1;
}
function pushClassTokensFromChunk(chunk, chunkStartOffset, lineStarts, out, cssVarRefs) {
  const tokenRe = /\S+/g;
  let match;
  while ((match = tokenRe.exec(chunk)) !== null) {
    const tok = match[0];
    const line = offsetToLine(lineStarts, chunkStartOffset + match.index);
    out.push({ token: tok, line });
    if (tok.includes("var(--")) {
      extractCssVarRefs(tok, line, cssVarRefs);
    }
  }
}
function extractStringChunksFromExpr(source, start, end, lineStarts, out, cssVarRefs) {
  for (let i = start; i < end; i++) {
    const ch = source[i];
    if (ch === '"' || ch === "'") {
      const q = ch;
      const contentStart = i + 1;
      i += 1;
      while (i < end) {
        if (source[i] === "\\" && i + 1 < end) {
          i += 2;
          continue;
        }
        if (source[i] === q)
          break;
        i += 1;
      }
      pushClassTokensFromChunk(source.slice(contentStart, i), contentStart, lineStarts, out, cssVarRefs);
      continue;
    }
    if (ch === "`") {
      let segStart = i + 1;
      i += 1;
      let exprDepth = 0;
      while (i < end) {
        const c = source[i];
        if (c === "\\" && i + 1 < end) {
          i += 2;
          continue;
        }
        if (exprDepth === 0 && c === "$" && source[i + 1] === "{") {
          pushClassTokensFromChunk(source.slice(segStart, i), segStart, lineStarts, out, cssVarRefs);
          const closeBrace = findMatchingDelimiter(source, i + 1, "{", "}");
          if (closeBrace === -1 || closeBrace >= end) {
            exprDepth = 1;
            i += 2;
            continue;
          }
          extractStringChunksFromExpr(source, i + 2, closeBrace, lineStarts, out, cssVarRefs);
          i = closeBrace;
          segStart = closeBrace + 1;
          i += 1;
          continue;
        }
        if (exprDepth === 0 && c === "`") {
          pushClassTokensFromChunk(source.slice(segStart, i), segStart, lineStarts, out, cssVarRefs);
          break;
        }
        i += 1;
      }
    }
  }
}
function parseJsxStyleObject(body, bodyOffset, lineStarts, out, cssVarRefs) {
  const pairRe = /(?:["'](--[a-zA-Z0-9_-]+|[a-zA-Z][a-zA-Z0-9-]*)["']|\b([a-zA-Z][a-zA-Z0-9]*))\s*:\s*("([^"\\]*(?:\\.[^"\\]*)*)"|'([^'\\]*(?:\\.[^'\\]*)*)'|`([^`\\]*(?:\\.[^`\\]*)*)`|(-?\d+(?:\.\d+)?))/g;
  let match;
  while ((match = pairRe.exec(body)) !== null) {
    const property = (match[1] ?? match[2] ?? "").trim();
    const value = (match[4] ?? match[5] ?? match[6] ?? match[7] ?? "").trim();
    if (!property)
      continue;
    const line = offsetToLine(lineStarts, bodyOffset + match.index);
    out.push({ property, value, line });
    if (value.includes("var(--")) {
      extractCssVarRefs(value, line, cssVarRefs);
    }
  }
}
function parseHtmlStyleString(raw, baseOffset, lineStarts, out, cssVarRefs) {
  let cursor = 0;
  for (const part of raw.split(";")) {
    const colonIdx = part.indexOf(":");
    if (colonIdx !== -1) {
      const property = part.slice(0, colonIdx).trim().toLowerCase();
      const value = part.slice(colonIdx + 1).trim();
      if (CSS_PROP_RE.test(property)) {
        const line = offsetToLine(lineStarts, baseOffset + cursor);
        out.push({ property, value, line });
        if (value.includes("var(--")) {
          extractCssVarRefs(value, line, cssVarRefs);
        }
      }
    }
    cursor += part.length + 1;
  }
}
var JSX_OPEN_TAG_RE = /<([A-Za-z][A-Za-z0-9.]*)(?=[\s>/])/g;
var MOTION_CONFIG_REDUCED_USER_RE = /\breducedMotion\s*=\s*(?:"user"|'user'|\{\s*(?:"user"|'user')\s*\})/;
var MOTION_CONFIG_PROP_RE = /\breducedMotion\s*=/;
var MOTION_CONFIG_NEVER_RE = /\breducedMotion\s*=\s*(?:"never"|'never'|\{\s*(?:"never"|'never')\s*\})/;
function findJsxTagClose(masked, nameEnd) {
  let braceDepth = 0;
  for (let i = nameEnd; i < masked.length; i++) {
    const ch = masked[i];
    if (ch === '"' || ch === "'" || ch === "`") {
      const q = ch;
      i += 1;
      while (i < masked.length) {
        if (masked[i] === "\\" && i + 1 < masked.length) {
          i += 2;
          continue;
        }
        if (masked[i] === q)
          break;
        i += 1;
      }
      continue;
    }
    if (ch === "{") {
      braceDepth += 1;
    } else if (ch === "}") {
      if (braceDepth > 0)
        braceDepth -= 1;
    } else if (ch === ">" && braceDepth === 0) {
      return i;
    }
  }
  return -1;
}
function extractJsxTagMetadata(bareCode, masked, lineStarts) {
  const tagSpans = [];
  const rawSelectLines = [];
  const motionConfigs = [];
  JSX_OPEN_TAG_RE.lastIndex = 0;
  let match;
  while ((match = JSX_OPEN_TAG_RE.exec(bareCode)) !== null) {
    const start = match.index;
    const prevCh = start > 0 ? bareCode[start - 1] : "";
    if (start > 0 && !/[\s({[?:,;=>!&|]/.test(prevCh))
      continue;
    const tagName = match[1];
    const end = findJsxTagClose(masked, start + 1 + tagName.length);
    if (end === -1)
      continue;
    tagSpans.push({ tagName, start, end });
    const line = offsetToLine(lineStarts, start);
    if (tagName === "select") {
      rawSelectLines.push(line);
    } else if (tagName === "MotionConfig" || tagName.endsWith(".MotionConfig")) {
      const openSlice = masked.slice(start, end + 1);
      const hasProp = MOTION_CONFIG_PROP_RE.test(openSlice);
      const isNever = MOTION_CONFIG_NEVER_RE.test(openSlice);
      motionConfigs.push({
        line,
        hasReducedMotionUser: MOTION_CONFIG_REDUCED_USER_RE.test(openSlice),
        isExplicitInvalid: !hasProp || isNever
      });
    }
  }
  return { tagSpans, rawSelectLines, motionConfigs };
}
function findEnclosingJsxTag(tagSpans, offset) {
  let lo = 0;
  let hi = tagSpans.length - 1;
  while (lo <= hi) {
    const mid = lo + hi >>> 1;
    const span = tagSpans[mid];
    if (offset < span.start) {
      hi = mid - 1;
    } else if (offset > span.end) {
      lo = mid + 1;
    } else {
      return span.tagName;
    }
  }
  return void 0;
}
function lexMarkupScript(filePath, source, kind) {
  const lineStarts = buildLineStarts(source);
  const cssLayers = [];
  const cssDeclarations = [];
  const classTokens = [];
  const classGroups = [];
  const inlineStyles = [];
  const dataAttributes = [];
  const cssVarRefs = [];
  const inlineSprings = [];
  const ignoreDirectives = [];
  let preMasked = source;
  if (kind === "markup") {
    STYLE_TAG_RE.lastIndex = 0;
    preMasked = source.replace(STYLE_TAG_RE, (fullMatch, body, offset) => {
      const openEnd = fullMatch.indexOf(">");
      const bodyStartLine = offsetToLine(lineStarts, offset + openEnd + 1) - 1;
      const cssRes = lexCss(body, bodyStartLine);
      cssLayers.push(...cssRes.cssLayers);
      cssDeclarations.push(...cssRes.cssDeclarations);
      cssVarRefs.push(...cssRes.cssVarRefs);
      ignoreDirectives.push(...cssRes.ignoreDirectives);
      return preserveNewlines(fullMatch);
    });
  }
  const { masked: commentFree, bareCode, ignoreDirectives: scriptIgnores } = maskScriptAndMarkup(preMasked);
  ignoreDirectives.push(...scriptIgnores);
  const masked = commentFree.replace(CANVAS_ASSIGN_RE, preserveNewlines).replace(CANVAS_COLOR_STOP_RE, preserveNewlines).replace(SVG_PAINT_ATTR_RE, preserveNewlines);
  const { tagSpans, rawSelectLines, motionConfigs } = extractJsxTagMetadata(bareCode, masked, lineStarts);
  const extractedRanges = [];
  const overlapsExtracted = (s, e) => extractedRanges.some(([rs, re]) => s >= rs && e <= re);
  CLASS_ATTR_START_RE.lastIndex = 0;
  let match;
  while ((match = CLASS_ATTR_START_RE.exec(masked)) !== null) {
    const valIdx = match.index + match[0].length;
    const ch = masked[valIdx];
    const groupTokens = [];
    const jsxTag = findEnclosingJsxTag(tagSpans, match.index);
    const groupLine = offsetToLine(lineStarts, match.index);
    if (ch === '"' || ch === "'") {
      const q = ch;
      let end = valIdx + 1;
      while (end < masked.length) {
        if (masked[end] === "\\" && end + 1 < masked.length) {
          end += 2;
          continue;
        }
        if (masked[end] === q)
          break;
        end += 1;
      }
      pushClassTokensFromChunk(masked.slice(valIdx + 1, end), valIdx + 1, lineStarts, groupTokens, cssVarRefs);
      extractedRanges.push([valIdx, end + 1]);
    } else if (ch === "{") {
      const closeIdx = findMatchingDelimiter(masked, valIdx, "{", "}");
      if (closeIdx !== -1) {
        extractStringChunksFromExpr(masked, valIdx + 1, closeIdx, lineStarts, groupTokens, cssVarRefs);
        extractedRanges.push([valIdx, closeIdx + 1]);
      }
    }
    if (groupTokens.length > 0) {
      classTokens.push(...groupTokens);
      classGroups.push({ tokens: groupTokens, line: groupLine, jsxTag });
    }
  }
  CLASS_HELPER_CALL_RE.lastIndex = 0;
  while ((match = CLASS_HELPER_CALL_RE.exec(masked)) !== null) {
    const openParen = match.index + match[0].length - 1;
    const closeParen = findMatchingDelimiter(masked, openParen, "(", ")");
    if (closeParen !== -1 && !overlapsExtracted(openParen, closeParen + 1)) {
      const groupTokens = [];
      extractStringChunksFromExpr(masked, openParen + 1, closeParen, lineStarts, groupTokens, cssVarRefs);
      if (groupTokens.length > 0) {
        classTokens.push(...groupTokens);
        classGroups.push({
          tokens: groupTokens,
          line: offsetToLine(lineStarts, match.index),
          jsxTag: findEnclosingJsxTag(tagSpans, match.index)
        });
      }
      extractedRanges.push([openParen, closeParen + 1]);
    }
  }
  STYLE_JSX_START_RE.lastIndex = 0;
  while ((match = STYLE_JSX_START_RE.exec(masked)) !== null) {
    const innerBrace = match.index + match[0].length - 1;
    const closeInner = findMatchingDelimiter(masked, innerBrace, "{", "}");
    if (closeInner !== -1) {
      parseJsxStyleObject(masked.slice(innerBrace + 1, closeInner), innerBrace + 1, lineStarts, inlineStyles, cssVarRefs);
    }
  }
  STYLE_HTML_ATTR_RE.lastIndex = 0;
  while ((match = STYLE_HTML_ATTR_RE.exec(masked)) !== null) {
    const raw = match[1] ?? match[2] ?? "";
    const quoteIdx = masked.indexOf(raw, match.index);
    parseHtmlStyleString(raw, quoteIdx !== -1 ? quoteIdx : match.index, lineStarts, inlineStyles, cssVarRefs);
  }
  DATA_ATTR_RE.lastIndex = 0;
  while ((match = DATA_ATTR_RE.exec(masked)) !== null) {
    const name = match[1];
    const value = match[2] ?? match[3] ?? match[4] ?? match[5] ?? null;
    dataAttributes.push({
      name,
      value,
      line: offsetToLine(lineStarts, match.index)
    });
  }
  const seenSpringLines = /* @__PURE__ */ new Set();
  INLINE_SPRING_KEY_RE.lastIndex = 0;
  while ((match = INLINE_SPRING_KEY_RE.exec(masked)) !== null) {
    let openBrace = -1;
    let depth = 0;
    const minScan = Math.max(0, match.index - 240);
    for (let i = match.index; i >= minScan; i--) {
      const c = masked[i];
      if (c === "}")
        depth += 1;
      else if (c === "{") {
        if (depth === 0) {
          openBrace = i;
          break;
        }
        depth -= 1;
      }
    }
    if (openBrace === -1)
      continue;
    const closeBrace = findMatchingDelimiter(masked, openBrace, "{", "}");
    if (closeBrace === -1 || closeBrace - openBrace > 320)
      continue;
    const snippet = masked.slice(openBrace, closeBrace + 1);
    const hasSpringType = /\btype\s*:\s*(?:"spring"|'spring')/.test(snippet);
    const hasStiffness = /\bstiffness\s*:\s*\d/.test(snippet);
    const hasDamping = /\bdamping\s*:\s*\d/.test(snippet);
    if (hasSpringType && (hasStiffness || hasDamping) || hasStiffness && hasDamping) {
      const line = offsetToLine(lineStarts, openBrace);
      if (!seenSpringLines.has(line)) {
        seenSpringLines.add(line);
        inlineSprings.push({ snippet: snippet.replace(/\s+/g, " ").trim(), line });
      }
    }
  }
  return {
    filePath,
    kind,
    cssLayers,
    cssDeclarations,
    classTokens,
    classGroups,
    rawSelectLines,
    motionConfigs,
    inlineStyles,
    dataAttributes,
    cssVarRefs,
    inlineSprings,
    ignoreDirectives,
    bareCode
  };
}
function lexFile(filePath, source) {
  const kind = classifyFileKind(filePath);
  if (kind === "css") {
    const css = lexCss(source);
    return {
      filePath,
      kind,
      cssLayers: css.cssLayers,
      cssDeclarations: css.cssDeclarations,
      classTokens: [],
      classGroups: [],
      rawSelectLines: [],
      motionConfigs: [],
      inlineStyles: [],
      dataAttributes: [],
      cssVarRefs: css.cssVarRefs,
      inlineSprings: [],
      ignoreDirectives: css.ignoreDirectives,
      bareCode: ""
    };
  }
  if (kind === "script" || kind === "markup") {
    return lexMarkupScript(filePath, source, kind);
  }
  return {
    filePath,
    kind: "unknown",
    cssLayers: [],
    cssDeclarations: [],
    classTokens: [],
    classGroups: [],
    rawSelectLines: [],
    motionConfigs: [],
    inlineStyles: [],
    dataAttributes: [],
    cssVarRefs: [],
    inlineSprings: [],
    ignoreDirectives: [],
    bareCode: ""
  };
}

// ../design-system/packages/checker/dist/rules/helpers.js
function parseTailwindToken(raw) {
  const parts = [];
  let bracketDepth = 0;
  let start = 0;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === "[") {
      bracketDepth += 1;
    } else if (ch === "]" && bracketDepth > 0) {
      bracketDepth -= 1;
    } else if (ch === ":" && bracketDepth === 0) {
      parts.push(raw.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(raw.slice(start));
  const variants = parts.slice(0, -1);
  let base = parts[parts.length - 1] ?? "";
  if (base.startsWith("!"))
    base = base.slice(1);
  if (base.endsWith("!"))
    base = base.slice(0, -1);
  const unsignedBase = base.startsWith("-") ? base.slice(1) : base;
  return { raw, variants, base, unsignedBase };
}
function isPrimitiveUiPath(relPath) {
  return /(?:^|\/)components\/ui\//.test(relPath);
}
function isModulesShowcasePath(relPath) {
  return /^modules\//.test(relPath);
}
function isBrandMarkPath(relPath) {
  return /(?:logo|brand[-_]?mark|brand[-_]?slab|attribution)/i.test(relPath);
}
function findIdentifierLines(bareCode, identifier) {
  if (!bareCode || !identifier)
    return [];
  const escaped = identifier.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`\\b${escaped}\\b`, "g");
  const lines = [];
  const split = bareCode.split("\n");
  for (let i = 0; i < split.length; i++) {
    re.lastIndex = 0;
    if (re.test(split[i])) {
      lines.push(i + 1);
    }
  }
  return lines;
}

// ../design-system/packages/checker/dist/rules/color.js
var RAW_COLOR_LITERAL_RE = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch)\s*\(/i;
var TW_DEFAULT_PALETTE_RE = /^(?:bg|text|border|ring|outline|fill|stroke|from|via|to|decoration|divide|placeholder|accent|caret|shadow)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}(?:\/\d+)?$/;
var TW_ARBITRARY_COLOR_RE = /^(?:bg|text|border|ring|outline|fill|stroke|from|via|to|decoration|divide|placeholder|accent|caret)-\[(?:#|rgba?\(|hsla?\(|oklch\(|lab\(|lch\(|color\().*\]$/i;
var TW_BARE_BW_OPAQUE_RE = /^(?:bg|text|border|ring|fill|stroke)-(?:white|black)$/;
var TW_BARE_BW_SCRIM_RE = /^(?:bg|text|border|ring|fill|stroke)-(?:white|black)\/\d+$/;
var TW_BRAND_COLOR_RE = /^(?:text|bg|border|ring|fill|stroke)-brand(?:\/.+)?$/;
var INTERACTIVE_VARIANT_RE = /^(?:hover|focus|focus-visible|focus-within|active|group-hover|group-focus|data-.+|aria-.+)$/;
var CSS_COLOR_PROPERTIES = /* @__PURE__ */ new Set([
  "color",
  "background",
  "background-color",
  "background-image",
  "border",
  "border-color",
  "border-top",
  "border-right",
  "border-bottom",
  "border-left",
  "border-top-color",
  "border-right-color",
  "border-bottom-color",
  "border-left-color",
  "outline",
  "outline-color",
  "fill",
  "stroke",
  "caret-color",
  "accent-color",
  "text-decoration-color",
  "box-shadow"
]);
var INLINE_COLOR_PROPERTIES = /* @__PURE__ */ new Set([
  "color",
  "background",
  "backgroundColor",
  "background-color",
  "backgroundImage",
  "background-image",
  "border",
  "borderColor",
  "border-color",
  "borderTopColor",
  "borderRightColor",
  "borderBottomColor",
  "borderLeftColor",
  "outlineColor",
  "outline-color",
  "fill",
  "stroke",
  "caretColor",
  "accentColor",
  "textDecorationColor"
]);
var NON_COLOR_TEXT_UTILITIES = /* @__PURE__ */ new Set([
  "text-left",
  "text-center",
  "text-right",
  "text-justify",
  "text-start",
  "text-end",
  "text-wrap",
  "text-nowrap",
  "text-balance",
  "text-pretty",
  "text-ellipsis",
  "text-clip",
  "text-xs",
  "text-sm",
  "text-base",
  "text-lg",
  "text-xl",
  "text-2xl",
  "text-3xl",
  "text-4xl",
  "text-5xl",
  "text-6xl",
  "text-7xl",
  "text-8xl",
  "text-9xl"
]);
var NON_COLOR_BORDER_RE = /^border-(?:0|2|4|8|x|y|t|r|b|l|s|e|solid|dashed|dotted|double|hidden|none|collapse|separate)(?:-\d+)?$/;
var NON_COLOR_BG_RE = /^bg-(?:none|auto|cover|contain|fixed|local|scroll|clip-|origin-|repeat|no-repeat|center|top|bottom|left|right|gradient-|linear-|radial-|conic-)/;
var COLOR_UTILITY_PREFIX_RE = /^(?:bg|text|border|ring|outline|fill|stroke|from|via|to|decoration|divide|placeholder|accent|caret)-/;
function isTailwindColorUtility(base) {
  if (!COLOR_UTILITY_PREFIX_RE.test(base))
    return false;
  if (NON_COLOR_TEXT_UTILITIES.has(base))
    return false;
  if (NON_COLOR_BORDER_RE.test(base))
    return false;
  if (NON_COLOR_BG_RE.test(base))
    return false;
  if (/^ring-(?:0|1|2|4|8|inset)$/.test(base))
    return false;
  if (/^outline-(?:0|1|2|4|8|none|dashed|dotted|double|offset-)/.test(base))
    return false;
  if (/^stroke-(?:0|1|2)$/.test(base))
    return false;
  if (/^divide-(?:x|y|solid|dashed|dotted|double|none)/.test(base))
    return false;
  if (/^decoration-(?:solid|double|dotted|dashed|wavy|auto|from-font|clone|slice|\d+)$/.test(base)) {
    return false;
  }
  return true;
}
function checkColorRules(lexed, relPath, options) {
  const violations = [];
  const { contract, tailwindActive } = options;
  const push = (line, rule, message) => {
    if (isIgnoredLine(lexed.ignoreDirectives, "color", line))
      return;
    violations.push({
      filePath: relPath,
      line,
      socket: "color",
      rule,
      severity: "error",
      message
    });
  };
  for (const stmt of lexed.cssLayers) {
    const baseIdx = stmt.layers.indexOf("color.base");
    const compIdx = stmt.layers.indexOf("components");
    const safetyIdx = stmt.layers.indexOf("color.safety");
    if (safetyIdx !== -1 && compIdx !== -1 && safetyIdx < compIdx) {
      push(stmt.line, "color/layer-order", '@layer order violation: "color.safety" must be declared after "components".');
    }
    if (safetyIdx !== -1 && baseIdx !== -1 && safetyIdx < baseIdx) {
      push(stmt.line, "color/layer-order", '@layer order violation: "color.safety" must be declared after "color.base".');
    }
  }
  for (const decl of lexed.cssDeclarations) {
    if ((CSS_COLOR_PROPERTIES.has(decl.property) || decl.property.startsWith("--")) && RAW_COLOR_LITERAL_RE.test(decl.value)) {
      push(decl.line, "color/raw-literal", `Raw color literal in "${decl.property}: ${decl.value}". Use a semantic CSS variable (e.g. var(--card)).`);
    }
  }
  for (const style of lexed.inlineStyles) {
    if (INLINE_COLOR_PROPERTIES.has(style.property) && RAW_COLOR_LITERAL_RE.test(style.value)) {
      push(style.line, "color/raw-inline-style", `Raw color literal in inline style "${style.property}: ${style.value}". Use a semantic CSS variable.`);
    }
  }
  if (tailwindActive) {
    const isPrimitiveUi = isPrimitiveUiPath(relPath);
    const isModulesShowcase = isModulesShowcasePath(relPath);
    const isBrandMark = isBrandMarkPath(relPath);
    for (const cls of lexed.classTokens) {
      const parsed = parseTailwindToken(cls.token);
      if (TW_DEFAULT_PALETTE_RE.test(parsed.base)) {
        push(cls.line, "color/unregistered-palette", `Unregistered Tailwind color palette "${cls.token}". Use semantic color tokens instead.`);
        continue;
      }
      if (TW_ARBITRARY_COLOR_RE.test(parsed.base)) {
        push(cls.line, "color/arbitrary-bracket", `Arbitrary color bracket "${cls.token}". Use registered semantic color tokens instead.`);
        continue;
      }
      if (TW_BARE_BW_OPAQUE_RE.test(parsed.base)) {
        push(cls.line, "color/bare-black-white", `Bare opaque utility "${cls.token}". Use semantic tokens (bg-background, text-foreground, bg-card).`);
        continue;
      }
      if (!contract.allowBlackWhiteScrims && TW_BARE_BW_SCRIM_RE.test(parsed.base)) {
        push(cls.line, "color/bare-black-white", `Black/white scrim "${cls.token}" is disabled (allowBlackWhiteScrims: false).`);
        continue;
      }
      if (!isPrimitiveUi && !isModulesShowcase && !isBrandMark && TW_BRAND_COLOR_RE.test(parsed.base)) {
        push(cls.line, "color/no-brand-on-generic-ui", `Avoid "${cls.token}" on generic UI controls; reserve "brand" tokens for logos/brand marks and use "primary" or "foreground" \u2014 see .agents/skills/color/SKILL.md \xA75.`);
        continue;
      }
      if (parsed.variants.includes("dark") && isTailwindColorUtility(parsed.base)) {
        push(cls.line, "color/manual-dark-override", `Manual dark:* color override "${cls.token}". Semantic tokens adapt automatically across modes; use data-color-mode="invert" for local inversion.`);
      }
    }
    for (const group of lexed.classGroups) {
      if (!isPrimitiveUi && !isModulesShowcase) {
        const fgByVariant = /* @__PURE__ */ new Map();
        const bgByVariant = /* @__PURE__ */ new Map();
        for (const tok of group.tokens) {
          const parsed = parseTailwindToken(tok.token);
          const vKey = parsed.variants.join(":");
          if (parsed.base === "bg-foreground" && !fgByVariant.has(vKey)) {
            fgByVariant.set(vKey, tok.line);
          } else if (parsed.base === "text-background" && !bgByVariant.has(vKey)) {
            bgByVariant.set(vKey, tok.line);
          }
        }
        for (const [vKey, fgLine] of fgByVariant.entries()) {
          if (bgByVariant.has(vKey)) {
            push(fgLine, "color/no-foreground-cta-swap", 'Do not pair "bg-foreground text-background" on interactive controls/CTAs; use "bg-primary text-primary-foreground" or "data-color-mode=\\"invert\\"" \u2014 see .agents/rules/design.md \xA73.');
            break;
          }
        }
      }
      const bgSurfaceTokens = [];
      for (const tok of group.tokens) {
        const parsed = parseTailwindToken(tok.token);
        if (parsed.base === "bg-background" || parsed.base === "bg-card") {
          bgSurfaceTokens.push({
            base: parsed.base,
            line: tok.line,
            raw: tok.token,
            interactive: parsed.variants.some((v) => INTERACTIVE_VARIANT_RE.test(v))
          });
        }
      }
      const bgBase = bgSurfaceTokens.find((t) => t.base === "bg-background");
      const cardBase = bgSurfaceTokens.find((t) => t.base === "bg-card");
      if (bgBase && cardBase && (bgBase.interactive || cardBase.interactive)) {
        const flagged = cardBase.interactive ? cardBase : bgBase;
        const resting = flagged === cardBase ? bgBase : cardBase;
        push(flagged.line, "color/no-equal-luminance-nest", `Equal-luminance surface shift "${flagged.raw}" over "${resting.raw}" lacks visual step contrast; use "bg-muted" or "bg-secondary" \u2014 see .agents/skills/color/SKILL.md \xA72.`);
      }
    }
  }
  const ownedScopes = resolveMatchedScopes(relPath, contract.scopes);
  if (ownedScopes.length > 0) {
    const ownedSet = new Set(ownedScopes);
    const foreignTokens = /* @__PURE__ */ new Map();
    for (const [scopeName, scopeCfg] of Object.entries(contract.scopes)) {
      if (ownedSet.has(scopeName))
        continue;
      for (const tok of scopeCfg.exclusiveTokens) {
        foreignTokens.set(tok, scopeName);
      }
    }
    if (foreignTokens.size > 0) {
      for (const ref of lexed.cssVarRefs) {
        const bare = ref.name.startsWith("--") ? ref.name.slice(2) : ref.name;
        const owner = foreignTokens.get(bare);
        if (owner) {
          push(ref.line, "color/cross-scope-token", `Cross-Scope Token Violation: "${ref.name}" belongs exclusively to scope "${owner}" and cannot be used inside "${ownedScopes.join(", ")}" path "${relPath}".`);
        }
      }
      for (const cls of lexed.classTokens) {
        const parsed = parseTailwindToken(cls.token);
        const strippedOpacity = parsed.base.split("/")[0] ?? parsed.base;
        for (const [tok, owner] of foreignTokens.entries()) {
          if (strippedOpacity.endsWith(`-${tok}`) && COLOR_UTILITY_PREFIX_RE.test(strippedOpacity)) {
            push(cls.line, "color/cross-scope-token", `Cross-Scope Token Violation: "${cls.token}" uses token "${tok}" exclusive to scope "${owner}".`);
          }
        }
      }
    }
  }
  return violations;
}

// ../design-system/packages/checker/dist/rules/motion.js
var LAYOUT_PROPERTIES = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  "margin",
  "margin-top",
  "margin-right",
  "margin-bottom",
  "margin-left",
  "margin-inline",
  "margin-block",
  "padding",
  "padding-top",
  "padding-right",
  "padding-bottom",
  "padding-left",
  "padding-inline",
  "padding-block"
]);
var LAYOUT_PROP_IN_VALUE_RE = /\b(?:width|height|top|left|right|bottom|margin(?:-(?:top|right|bottom|left|inline|block))?|padding(?:-(?:top|right|bottom|left|inline|block))?)\b/i;
var NUCLEAR_DURATION_RE = /^(?:0(?:m?s)?|0\.00?\d+ms|0\.000\d+s)$/i;
var TW_DURATION_RE = /^duration-.+$/;
var TW_DURATION_ARBITRARY_RE = /^duration-\[.+\]$/;
var TW_EASE_RE = /^ease-.+$/;
var TW_EASE_ARBITRARY_RE = /^ease-\[.+\]$/;
var TW_DELAY_RE = /^delay-.+$/;
var TW_LAYOUT_TRANSITION_RE = /^transition-\[.*(?:width|height|top|left|right|bottom|margin|padding).*\]$/i;
var TW_ARBITRARY_SPACING_RE = /^(?:p|px|py|pt|pr|pb|pl|ps|pe|m|mx|my|mt|mr|mb|ml|ms|me|gap|gap-x|gap-y|space-x|space-y)-\[.+\]$/;
function checkMotionRules(lexed, relPath, options) {
  const violations = [];
  const { contract, tailwindActive } = options;
  const push = (line, rule, message) => {
    if (isIgnoredLine(lexed.ignoreDirectives, "motion", line))
      return;
    violations.push({
      filePath: relPath,
      line,
      socket: "motion",
      rule,
      severity: "error",
      message
    });
  };
  for (const stmt of lexed.cssLayers) {
    const baseIdx = stmt.layers.indexOf("motion.base");
    const compIdx = stmt.layers.indexOf("components");
    const safetyIdx = stmt.layers.indexOf("motion.safety");
    if (safetyIdx !== -1 && compIdx !== -1 && safetyIdx < compIdx) {
      push(stmt.line, "motion/layer-order", '@layer order violation: "motion.safety" must be declared after "components".');
    }
    if (safetyIdx !== -1 && baseIdx !== -1 && safetyIdx < baseIdx) {
      push(stmt.line, "motion/layer-order", '@layer order violation: "motion.safety" must be declared after "motion.base".');
    }
  }
  for (const decl of lexed.cssDeclarations) {
    if (decl.property === "transition" || decl.property === "transition-property") {
      if (/\ball\b/i.test(decl.value)) {
        push(decl.line, "motion/transition-all", `Forbidden "${decl.property}: ${decl.value}". Use registered compositor-only .motion-* utilities.`);
      } else if (LAYOUT_PROP_IN_VALUE_RE.test(decl.value)) {
        push(decl.line, "motion/layout-animation", `Layout-thrashing transition "${decl.property}: ${decl.value}". Animate transform/scale/translate/opacity/clip-path only.`);
      }
    }
    if (decl.inKeyframes && LAYOUT_PROPERTIES.has(decl.property)) {
      push(decl.line, "motion/layout-animation", `Layout-thrashing @keyframes property "${decl.property}". Animate compositor properties only.`);
    }
    if ((decl.property === "transition-duration" || decl.property === "animation-duration") && decl.important && NUCLEAR_DURATION_RE.test(decl.value.trim())) {
      push(decl.line, "motion/nuclear-reduced-motion", `Nuclear "${decl.property}: ${decl.value} !important" breaks animationend/transitionend unmount hooks. Use @layer motion.safety (120ms).`);
    }
  }
  for (const style of lexed.inlineStyles) {
    if (style.property === "transition" || style.property === "transitionProperty" || style.property === "transition-property") {
      if (/\ball\b/i.test(style.value)) {
        push(style.line, "motion/transition-all", `Forbidden inline "${style.property}: ${style.value}". Use registered .motion-* utilities.`);
      } else if (LAYOUT_PROP_IN_VALUE_RE.test(style.value)) {
        push(style.line, "motion/layout-animation", `Layout-thrashing inline transition "${style.property}: ${style.value}".`);
      }
    }
  }
  for (const sp of lexed.inlineSprings) {
    push(sp.line, "motion/inline-magic-spring", `Inline magic spring object "${sp.snippet}". Import registered physics from styles/motion/motion.generated.ts.`);
  }
  for (const mc of lexed.motionConfigs) {
    if (mc.isExplicitInvalid) {
      push(mc.line, "motion/require-motion-config", '<MotionConfig> must specify reducedMotion="user" \u2014 see .agents/skills/motion/SKILL.md \xA74.');
    }
  }
  if (tailwindActive) {
    for (const cls of lexed.classTokens) {
      const parsed = parseTailwindToken(cls.token);
      if (parsed.base === "transition-all") {
        push(cls.line, "motion/transition-all", `Forbidden "${cls.token}". Use registered .motion-instant, .motion-micro, or .motion-spring-* utilities.`);
        continue;
      }
      if (TW_LAYOUT_TRANSITION_RE.test(parsed.base)) {
        push(cls.line, "motion/layout-animation", `Layout-thrashing transition utility "${cls.token}". Animate compositor properties only.`);
        continue;
      }
      if (TW_DURATION_RE.test(parsed.base)) {
        push(cls.line, "motion/raw-duration-utility", `Raw Tailwind duration utility "${cls.token}". Use registered .motion-* utilities.`);
        continue;
      }
      if (TW_EASE_RE.test(parsed.base)) {
        push(cls.line, "motion/raw-ease-utility", `Raw Tailwind easing utility "${cls.token}". Use registered .motion-* utilities.`);
        continue;
      }
      if (TW_DELAY_RE.test(parsed.base)) {
        push(cls.line, "motion/raw-delay-utility", `Raw Tailwind delay utility "${cls.token}". Use staggerDelay() or registered motion timings.`);
        continue;
      }
      if (TW_ARBITRARY_SPACING_RE.test(parsed.unsignedBase)) {
        push(cls.line, "motion/arbitrary-spacing-bracket", `Arbitrary spacing bracket "${cls.token}". Use standard spacing scale tokens.`);
      }
    }
  }
  const ownedScopes = resolveMatchedScopes(relPath, contract.scopes);
  if (ownedScopes.length > 0) {
    const ownedSet = new Set(ownedScopes);
    const foreignAttrs = /* @__PURE__ */ new Map();
    const foreignExports = /* @__PURE__ */ new Map();
    for (const [scopeName, scopeCfg] of Object.entries(contract.scopes)) {
      if (ownedSet.has(scopeName))
        continue;
      for (const attr of scopeCfg.exclusiveAttributes) {
        foreignAttrs.set(attr, scopeName);
      }
      for (const exp of scopeCfg.exclusiveExports) {
        foreignExports.set(exp, scopeName);
      }
    }
    for (const attr of lexed.dataAttributes) {
      const owner = foreignAttrs.get(attr.name);
      if (owner) {
        push(attr.line, "motion/cross-scope-attribute", `Cross-Scope Motion Violation: "${attr.name}" belongs exclusively to scope "${owner}" and cannot be used inside "${ownedScopes.join(", ")}" path "${relPath}".`);
      }
    }
    for (const [expName, owner] of foreignExports.entries()) {
      for (const line of findIdentifierLines(lexed.bareCode, expName)) {
        push(line, "motion/cross-scope-export", `Cross-Scope Motion Violation: "${expName}" belongs exclusively to scope "${owner}" and cannot be used inside "${ownedScopes.join(", ")}" path "${relPath}".`);
      }
    }
  }
  return violations;
}

// ../design-system/packages/checker/dist/rules/surface-spacing.js
var TW_ARBITRARY_SURFACE_RE = /^(?:rounded(?:-(?:t|r|b|l|tl|tr|br|bl|s|e|ss|se|es|ee))?|shadow)-\[.+\]$/;
var TW_DEAD_BOX_SHADOW_RE = /^shadow-(?:2xs|xs|sm|md|lg|xl|2xl|inner)$/;
var TW_RAW_DROP_SHADOW_RE = /^drop-shadow-(?:xs|sm|md|lg|xl|2xl)$/;
var TW_ARBITRARY_Z_RE = /^z-\[.+\]$/;
var TW_RAW_Z_INDEX_RE = /^z-(?:10|20|30|40|50)$/;
var TW_ARBITRARY_LAYOUT_BRACKET_RE = /^(?:h|w|min-h|max-h|min-w|max-w|size)-\[.+\]$/;
var TW_RAW_BACKDROP_BLUR_RE = /^backdrop-blur-(?:xs|sm|md|lg|xl|2xl|3xl)$/;
var TW_BORDER_CLASS_RE = /^border(?:-(?:t|r|b|l|x|y|s|e|2|4))?$/;
var PILL_BLOCKED_COMPONENTS = /* @__PURE__ */ new Set(["Button", "Badge", "Card"]);
var LINK_BUTTON_STYLE_RE = /^(?:h-\d+|px-[3-9]|px-1\d|py-[1-9]|bg-|motion-press$|inline-flex$)/;
function checkSurfaceRules(lexed, relPath, options = {}) {
  const violations = [];
  const contract = options.contract;
  const isSuppressed = (line) => isIgnoredLine(lexed.ignoreDirectives, "surface", line) || isIgnoredLine(lexed.ignoreDirectives, "color", line) || isIgnoredLine(lexed.ignoreDirectives, "motion", line);
  const push = (line, rule, message, severity = "error") => {
    if (isSuppressed(line))
      return;
    violations.push({
      filePath: relPath,
      line,
      socket: "surface",
      rule,
      severity,
      message
    });
  };
  const hasLayers = Boolean(contract?.layers && Object.keys(contract.layers).length > 0);
  const hasGlassBlur = Boolean(contract?.glass?.blurSteps?.length);
  const deadBoxShadows = contract !== void 0 && (contract.elevation?.zeroDefaultShadows === true || contract.elevation?.mode !== "box");
  const isDropMode = contract?.elevation?.mode === "drop";
  const isDropDarkNone = isDropMode && contract?.elevation?.darkMode === "none";
  const borderDefaultNone = contract?.borders?.default === "none";
  const borderSeverity = contract?.borders?.severity ?? "warning";
  const isPrimitiveUi = isPrimitiveUiPath(relPath);
  const isModulesShowcase = isModulesShowcasePath(relPath);
  if (!isPrimitiveUi) {
    for (const line of lexed.rawSelectLines) {
      push(line, "surface/no-raw-select", 'Raw <select> element is forbidden in app UI. Use "@/components/ui/select" (@base-ui/react) \u2014 see .agents/rules/design.md \xA73.');
    }
    for (const group of lexed.classGroups) {
      if (!group.jsxTag)
        continue;
      const isDirectBlocked = PILL_BLOCKED_COMPONENTS.has(group.jsxTag);
      const isButtonLink = group.jsxTag === "Link" && group.tokens.some((tok) => LINK_BUTTON_STYLE_RE.test(parseTailwindToken(tok.token).base));
      if (!isDirectBlocked && !isButtonLink)
        continue;
      for (const tok of group.tokens) {
        if (parseTailwindToken(tok.token).base === "rounded-full") {
          push(tok.line, "surface/no-pill-on-ui-primitives", `Avoid "rounded-full" pill shape on <${group.jsxTag}> UI primitives; use derived rounded-lg/rounded-xl radius tokens \u2014 see .agents/skills/surface/SKILL.md \xA74.`);
        }
      }
    }
  }
  for (const cls of lexed.classTokens) {
    const parsed = parseTailwindToken(cls.token);
    if (TW_ARBITRARY_SURFACE_RE.test(parsed.base)) {
      push(cls.line, "surface/arbitrary-bracket", `Arbitrary surface bracket "${cls.token}". Use derived surface radius/shadow tokens instead.`);
      continue;
    }
    if (!isPrimitiveUi && !isModulesShowcase && TW_ARBITRARY_LAYOUT_BRACKET_RE.test(parsed.base)) {
      push(cls.line, "surface/no-arbitrary-layout-brackets", `Arbitrary layout/sizing bracket "${cls.token}". Use derived scale utilities or document "// surface-engine-ignore: <reason>" \u2014 see .agents/skills/surface/SKILL.md \xA75.`);
      continue;
    }
    if (!contract)
      continue;
    if (hasLayers && !isPrimitiveUi && !isModulesShowcase && TW_RAW_Z_INDEX_RE.test(parsed.base)) {
      push(cls.line, "surface/no-raw-z-index", `Raw Tailwind z-index "${cls.token}". Use registered surface layers (.surface-z-base, .surface-z-raised, .surface-z-sticky, .surface-z-overlay, .surface-z-popover, .surface-z-modal, .surface-z-toast, .surface-z-tooltip, .surface-z-skip) \u2014 see .agents/skills/surface/SKILL.md \xA75.`);
      continue;
    }
    if (deadBoxShadows && TW_DEAD_BOX_SHADOW_RE.test(parsed.base)) {
      push(cls.line, "surface/dead-box-shadow", `Box-shadow "${cls.token}" is disabled by surface.config.ts (zeroDefaultShadows/mode).`);
      continue;
    }
    if (isDropDarkNone && cls.token === "dark:drop-shadow-none") {
      push(cls.line, "surface/manual-dark-drop-shadow", 'Manual "dark:drop-shadow-none" override. Use surface-drop-* tokens instead.');
      continue;
    }
    if (isDropMode && TW_RAW_DROP_SHADOW_RE.test(parsed.base)) {
      push(cls.line, "surface/raw-drop-shadow", `Raw "${cls.token}". Use registered surface-drop-* tokens instead.`);
      continue;
    }
    if (hasLayers && TW_ARBITRARY_Z_RE.test(parsed.base)) {
      push(cls.line, "surface/arbitrary-z-index", `Arbitrary z-index "${cls.token}". Use a registered surface-z-* layer token.`);
      continue;
    }
    if (hasGlassBlur && TW_RAW_BACKDROP_BLUR_RE.test(parsed.base)) {
      push(cls.line, "surface/raw-backdrop-blur", `Raw "${cls.token}". Use a registered surface-glass-* token instead.`);
      continue;
    }
    if (borderDefaultNone && TW_BORDER_CLASS_RE.test(parsed.base)) {
      push(cls.line, "surface/border-policy", `Border utility "${cls.token}" violates borders.default="none" (annotate with // surface-engine-ignore: <reason> if intentional).`, borderSeverity);
    }
  }
  return violations;
}

// ../design-system/packages/checker/dist/rules/typography.js
var CSS_TYPE_PROPERTIES = /* @__PURE__ */ new Set(["font-size", "line-height", "letter-spacing", "font-family"]);
var INLINE_TYPE_PROPERTIES = /* @__PURE__ */ new Set([
  "fontSize",
  "font-size",
  "lineHeight",
  "line-height",
  "letterSpacing",
  "letter-spacing",
  "fontFamily",
  "font-family"
]);
var TW_TEXT_SIZE_RE = /^text-(?:xs|sm|base|lg|xl|[2-9]xl)(?:\/.+)?$/;
var TW_TEXT_ARBITRARY_SIZE_RE = /^text-\[(?:\d|\.|clamp\(|calc\(|min\(|max\(|length:).+\]$/i;
var TW_LEADING_RE = /^leading-.+$/;
var TW_LEADING_ARBITRARY_RE = /^leading-\[.+\]$/;
var TW_TRACKING_RE = /^tracking-.+$/;
var TW_TRACKING_ARBITRARY_RE = /^tracking-\[.+\]$/;
var TW_FONT_FAMILY_RE = /^font-(?:sans|serif|mono)$/;
function checkTypographyRules(lexed, relPath, options) {
  const violations = [];
  const { contract, tailwindActive } = options;
  const push = (line, rule, message) => {
    if (isIgnoredLine(lexed.ignoreDirectives, "type", line))
      return;
    violations.push({
      filePath: relPath,
      line,
      socket: "type",
      rule,
      severity: "error",
      message
    });
  };
  for (const stmt of lexed.cssLayers) {
    const baseIdx = stmt.layers.indexOf("type.base");
    const roleIdx = stmt.layers.indexOf("type.role");
    const compIdx = stmt.layers.indexOf("components");
    const safetyIdx = stmt.layers.indexOf("type.safety");
    if (baseIdx !== -1 && roleIdx !== -1 && roleIdx < baseIdx) {
      push(stmt.line, "type/layer-order", '@layer order violation: "type.role" must be declared after "type.base".');
    }
    if (safetyIdx !== -1 && compIdx !== -1 && safetyIdx < compIdx) {
      push(stmt.line, "type/layer-order", '@layer order violation: "type.safety" must be declared after "components".');
    }
  }
  for (const decl of lexed.cssDeclarations) {
    if (CSS_TYPE_PROPERTIES.has(decl.property)) {
      push(decl.line, "type/raw-css-property", `Raw typography declaration "${decl.property}: ${decl.value}". Use semantic UI tags or data-type-role.`);
    }
  }
  for (const style of lexed.inlineStyles) {
    if (INLINE_TYPE_PROPERTIES.has(style.property)) {
      push(style.line, "type/raw-inline-style", `Raw typography inline style "${style.property}: ${style.value}". Use semantic UI tags or data-type-role.`);
    }
  }
  if (tailwindActive) {
    for (const cls of lexed.classTokens) {
      const parsed = parseTailwindToken(cls.token);
      if (TW_TEXT_SIZE_RE.test(parsed.base)) {
        push(cls.line, "type/tailwind-size-utility", `Raw Tailwind text size "${cls.token}". Use semantic UI HTML tags or data-type-role.`);
        continue;
      }
      if (TW_TEXT_ARBITRARY_SIZE_RE.test(parsed.base)) {
        push(cls.line, "type/arbitrary-size-bracket", `Arbitrary text size bracket "${cls.token}". Use semantic UI HTML tags or data-type-role.`);
        continue;
      }
      if (TW_LEADING_RE.test(parsed.base)) {
        push(cls.line, "type/tailwind-leading-utility", `Raw Tailwind leading utility "${cls.token}". Leading is owned by semantic tags and data-type-role.`);
        continue;
      }
      if (TW_TRACKING_RE.test(parsed.unsignedBase)) {
        push(cls.line, "type/tailwind-tracking-utility", `Raw Tailwind tracking utility "${cls.token}". Tracking is owned by semantic tags and data-type-role.`);
        continue;
      }
      if (TW_FONT_FAMILY_RE.test(parsed.base)) {
        push(cls.line, "type/tailwind-font-override", `Direct font-family override "${cls.token}". Use semantic tags or data-type-role.`);
      }
    }
  }
  const ownedScopes = resolveMatchedScopes(relPath, contract.scopes);
  if (ownedScopes.length > 0) {
    const ownedSet = new Set(ownedScopes);
    const foreignRoles = /* @__PURE__ */ new Map();
    for (const [scopeName, scopeCfg] of Object.entries(contract.scopes)) {
      if (ownedSet.has(scopeName))
        continue;
      for (const role of scopeCfg.exclusiveRoles) {
        foreignRoles.set(role, scopeName);
      }
    }
    if (foreignRoles.size > 0) {
      for (const attr of lexed.dataAttributes) {
        if (attr.name !== "data-type-role" || !attr.value)
          continue;
        const owner = foreignRoles.get(attr.value);
        if (owner) {
          push(attr.line, "type/cross-scope-role", `Cross-Scope Role Violation: data-type-role="${attr.value}" belongs exclusively to scope "${owner}" and cannot be used inside "${ownedScopes.join(", ")}" path "${relPath}".`);
        }
      }
    }
  }
  return violations;
}

// ../design-system/packages/checker/dist/rules/shadcn-guard.js
function checkShadcnGuardRules(lexed, relPath) {
  const violations = [];
  const pushColor = (line, rule, message) => {
    if (isIgnoredLine(lexed.ignoreDirectives, "color", line))
      return;
    violations.push({ filePath: relPath, line, socket: "guard", rule, severity: "error", message });
  };
  const pushType = (line, rule, message) => {
    if (isIgnoredLine(lexed.ignoreDirectives, "type", line))
      return;
    violations.push({ filePath: relPath, line, socket: "guard", rule, severity: "error", message });
  };
  const pushMotion = (line, rule, message) => {
    if (isIgnoredLine(lexed.ignoreDirectives, "motion", line))
      return;
    violations.push({ filePath: relPath, line, socket: "guard", rule, severity: "error", message });
  };
  for (const decl of lexed.cssDeclarations) {
    if ((decl.property === "color" || decl.property === "background" || decl.property === "background-color" || decl.property === "border-color") && RAW_COLOR_LITERAL_RE.test(decl.value)) {
      pushColor(decl.line, "guard/raw-color-literal", `Raw color literal in "${decl.property}: ${decl.value}". Use semantic CSS tokens.`);
    }
    if (decl.property === "transition" || decl.property === "transition-property") {
      if (/\ball\b/i.test(decl.value)) {
        pushMotion(decl.line, "guard/transition-all", `Forbidden "${decl.property}: ${decl.value}". Transition compositor properties only.`);
      } else if (LAYOUT_PROP_IN_VALUE_RE.test(decl.value)) {
        pushMotion(decl.line, "guard/layout-animation", `Layout-thrashing transition "${decl.property}: ${decl.value}".`);
      }
    }
    if (decl.inKeyframes && LAYOUT_PROPERTIES.has(decl.property)) {
      pushMotion(decl.line, "guard/layout-animation", `Layout-thrashing @keyframes property "${decl.property}".`);
    }
    if ((decl.property === "transition-duration" || decl.property === "animation-duration") && decl.important && NUCLEAR_DURATION_RE.test(decl.value.trim())) {
      pushMotion(decl.line, "guard/nuclear-reduced-motion", `Nuclear "${decl.property}: ${decl.value} !important" breaks unmount hooks.`);
    }
  }
  for (const style of lexed.inlineStyles) {
    if ((style.property === "color" || style.property === "background" || style.property === "backgroundColor" || style.property === "borderColor") && RAW_COLOR_LITERAL_RE.test(style.value)) {
      pushColor(style.line, "guard/raw-color-literal", `Raw color literal in inline style "${style.property}: ${style.value}".`);
    }
  }
  for (const sp of lexed.inlineSprings) {
    pushMotion(sp.line, "guard/inline-magic-spring", `Inline magic spring "${sp.snippet}". Centralize motion physics tokens.`);
  }
  for (const cls of lexed.classTokens) {
    const parsed = parseTailwindToken(cls.token);
    if (TW_DEFAULT_PALETTE_RE.test(parsed.base)) {
      pushColor(cls.line, "guard/unregistered-palette", `Unregistered Tailwind palette "${cls.token}". Use semantic shadcn tokens.`);
      continue;
    }
    if (TW_ARBITRARY_COLOR_RE.test(parsed.base)) {
      pushColor(cls.line, "guard/arbitrary-color-bracket", `Arbitrary color bracket "${cls.token}". Use semantic shadcn tokens.`);
      continue;
    }
    if (TW_BARE_BW_OPAQUE_RE.test(parsed.base)) {
      pushColor(cls.line, "guard/bare-black-white", `Bare opaque "${cls.token}". Use semantic background/foreground tokens.`);
      continue;
    }
    if (parsed.variants.includes("dark") && isTailwindColorUtility(parsed.base)) {
      pushColor(cls.line, "guard/manual-dark-override", `Manual dark:* color override "${cls.token}". Use semantic CSS variable tokens.`);
      continue;
    }
    if (TW_TEXT_ARBITRARY_SIZE_RE.test(parsed.base) || TW_LEADING_ARBITRARY_RE.test(parsed.base) || TW_TRACKING_ARBITRARY_RE.test(parsed.unsignedBase)) {
      pushType(cls.line, "guard/arbitrary-type-bracket", `Arbitrary typography bracket "${cls.token}". Use standard typography scale utilities.`);
      continue;
    }
    if (parsed.base === "transition-all") {
      pushMotion(cls.line, "guard/transition-all", `Forbidden "${cls.token}".`);
      continue;
    }
    if (TW_LAYOUT_TRANSITION_RE.test(parsed.base)) {
      pushMotion(cls.line, "guard/layout-animation", `Layout-thrashing transition utility "${cls.token}".`);
      continue;
    }
    if (TW_DURATION_ARBITRARY_RE.test(parsed.base) || TW_EASE_ARBITRARY_RE.test(parsed.base)) {
      pushMotion(cls.line, "guard/arbitrary-timing-bracket", `Arbitrary timing bracket "${cls.token}".`);
      continue;
    }
    if (TW_ARBITRARY_SPACING_RE.test(parsed.unsignedBase)) {
      pushMotion(cls.line, "guard/arbitrary-spacing-bracket", `Arbitrary spacing bracket "${cls.token}".`);
      continue;
    }
    if (TW_ARBITRARY_SURFACE_RE.test(parsed.base)) {
      pushColor(cls.line, "guard/arbitrary-surface-bracket", `Arbitrary surface bracket "${cls.token}".`);
    }
  }
  return violations;
}

// ../design-system/packages/checker/dist/evaluate.js
function shouldIgnoreFile(relPath, contracts) {
  return matchesAnyGlob(normalizePosixPath(relPath), contracts.ignorePaths);
}
function evaluateLexedFile(lexed, relPath, contracts, options = {}) {
  const normPath = normalizePosixPath(relPath);
  if (shouldIgnoreFile(normPath, contracts)) {
    return [];
  }
  const raw = [];
  if (contracts.mode === "guard") {
    raw.push(...checkShadcnGuardRules(lexed, normPath));
  } else {
    if (contracts.color) {
      raw.push(...checkColorRules(lexed, normPath, {
        contract: contracts.color.contract,
        tailwindActive: contracts.color.contract.tailwindV4Enabled && contracts.color.tailwindCssPresent
      }));
    }
    if (contracts.type) {
      raw.push(...checkTypographyRules(lexed, normPath, {
        contract: contracts.type.contract,
        tailwindActive: contracts.type.contract.tailwindV4Enabled && contracts.type.tailwindCssPresent
      }));
    }
    if (contracts.motion) {
      raw.push(...checkMotionRules(lexed, normPath, {
        contract: contracts.motion.contract,
        tailwindActive: contracts.motion.contract.tailwindV4Enabled && contracts.motion.tailwindCssPresent
      }));
    }
    if (contracts.surfaceCssPresent) {
      raw.push(...checkSurfaceRules(lexed, normPath, {
        contract: contracts.surface?.contract
      }));
    }
  }
  if (options.warn) {
    return raw.map((v) => ({ ...v, severity: "warning" }));
  }
  return raw;
}

// ../design-system/packages/checker/dist/runner.js
var PRUNED_DIRS = /* @__PURE__ */ new Set([
  "node_modules",
  ".git",
  ".next",
  "dist",
  "out",
  "build",
  "coverage",
  ".turbo",
  ".svelte-kit",
  ".astro",
  ".nuxt",
  ".vercel",
  "design-system"
]);
function matchesPrecompiled(relPath, patterns) {
  for (let i = 0; i < patterns.length; i++) {
    if (patterns[i].test(relPath))
      return true;
  }
  return false;
}
function runGitLines(cwd, args) {
  try {
    const out = execFileSync("git", args, {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"]
    });
    return out.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map(normalizePosixPath);
  } catch {
    return [];
  }
}
function collectGitFiles(rootDir, staged) {
  const found = /* @__PURE__ */ new Set();
  if (staged) {
    for (const p of runGitLines(rootDir, [
      "diff",
      "--cached",
      "--name-only",
      "--diff-filter=ACMR"
    ])) {
      found.add(p);
    }
  } else {
    const againstHead = runGitLines(rootDir, ["diff", "--name-only", "--diff-filter=ACMR", "HEAD"]);
    if (againstHead.length > 0) {
      for (const p of againstHead)
        found.add(p);
    } else {
      for (const p of runGitLines(rootDir, ["diff", "--name-only", "--diff-filter=ACMR"])) {
        found.add(p);
      }
      for (const p of runGitLines(rootDir, [
        "diff",
        "--cached",
        "--name-only",
        "--diff-filter=ACMR"
      ])) {
        found.add(p);
      }
    }
    for (const p of runGitLines(rootDir, ["ls-files", "--others", "--exclude-standard"])) {
      found.add(p);
    }
  }
  return Array.from(found).filter((rel) => {
    if (classifyFileKind(rel) === "unknown")
      return false;
    const full = join2(rootDir, rel);
    return existsSync2(full) && statSync(full).isFile();
  }).sort();
}
function walkWorkspaceFiles(rootDir, ignoreRegexes) {
  const files = [];
  const visit = (absDir, relPrefix) => {
    const entries = readdirSync(absDir, { withFileTypes: true });
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      const name = entry.name;
      if (entry.isDirectory()) {
        if (PRUNED_DIRS.has(name))
          continue;
        const nextRel = relPrefix ? `${relPrefix}/${name}` : name;
        visit(join2(absDir, name), nextRel);
        continue;
      }
      if (!entry.isFile())
        continue;
      const relPath = relPrefix ? `${relPrefix}/${name}` : name;
      if (relPath === "scripts/check-design-contract.mjs")
        continue;
      if (classifyFileKind(relPath) === "unknown")
        continue;
      if (matchesPrecompiled(relPath, ignoreRegexes))
        continue;
      files.push(relPath);
    }
  };
  visit(rootDir, "");
  files.sort();
  return files;
}
function workspaceUsesMotionJs(rootDir) {
  const pkgPath = join2(rootDir, "package.json");
  if (!existsSync2(pkgPath))
    return false;
  try {
    const pkg = JSON.parse(readFileSync2(pkgPath, "utf8"));
    return Boolean(pkg.dependencies?.motion || pkg.dependencies?.["framer-motion"] || pkg.devDependencies?.motion || pkg.devDependencies?.["framer-motion"]);
  } catch {
    return false;
  }
}
function findRootLayoutPath(rootDir) {
  const candidates = [
    "src/app/layout.tsx",
    "src/app/layout.jsx",
    "app/layout.tsx",
    "app/layout.jsx"
  ];
  return candidates.find((rel) => existsSync2(join2(rootDir, rel)));
}
function runChecker(options = {}) {
  const startMs = performance.now();
  const rootDir = resolve(options.cwd ?? process.cwd());
  const contracts = loadWorkspaceContracts(rootDir);
  const ignoreRegexes = contracts.ignorePaths.map(globToRegExp);
  let targetFiles;
  if (options.staged || options.changed) {
    targetFiles = collectGitFiles(rootDir, options.staged === true).filter((rel) => rel !== "scripts/check-design-contract.mjs" && !matchesPrecompiled(rel, ignoreRegexes));
  } else {
    targetFiles = walkWorkspaceFiles(rootDir, ignoreRegexes);
  }
  const fastContracts = { ...contracts, ignorePaths: [] };
  const violations = [];
  let foundReducedMotionProvider = false;
  const touchesRootLayoutOrProvider = targetFiles.some((rel) => /(?:layout|provider)s?\.(?:tsx|jsx)$/i.test(rel));
  for (let i = 0; i < targetFiles.length; i++) {
    const relPath = targetFiles[i];
    const source = readFileSync2(join2(rootDir, relPath), "utf8");
    const lexed = lexFile(relPath, source);
    if (lexed.motionConfigs.some((mc) => mc.hasReducedMotionUser)) {
      foundReducedMotionProvider = true;
    }
    const fileViolations = evaluateLexedFile(lexed, relPath, fastContracts, {
      warn: options.warn
    });
    if (fileViolations.length > 0) {
      violations.push(...fileViolations);
    }
  }
  if (contracts.mode === "sidecar" && contracts.motion && !foundReducedMotionProvider && (!options.changed && !options.staged || touchesRootLayoutOrProvider) && workspaceUsesMotionJs(rootDir)) {
    const rootLayoutRel = findRootLayoutPath(rootDir);
    if (rootLayoutRel && !matchesPrecompiled(rootLayoutRel, ignoreRegexes)) {
      let providerFoundOnDisk = false;
      if (options.changed || options.staged) {
        const allFiles = walkWorkspaceFiles(rootDir, ignoreRegexes);
        for (const rel of allFiles) {
          if (!/(?:layout|provider)s?\.(?:tsx|jsx)$/i.test(rel))
            continue;
          const lexed = lexFile(rel, readFileSync2(join2(rootDir, rel), "utf8"));
          if (lexed.motionConfigs.some((mc) => mc.hasReducedMotionUser)) {
            providerFoundOnDisk = true;
            break;
          }
        }
      }
      if (!providerFoundOnDisk) {
        const layoutLexed = lexFile(rootLayoutRel, readFileSync2(join2(rootDir, rootLayoutRel), "utf8"));
        if (!isIgnoredLine(layoutLexed.ignoreDirectives, "motion", 1)) {
          violations.push({
            filePath: rootLayoutRel,
            line: 1,
            socket: "motion",
            rule: "motion/require-motion-config",
            severity: options.warn ? "warning" : "error",
            message: 'Workspace uses "motion" without <MotionConfig reducedMotion="user">. Wrap root app layout/providers in <MotionConfig reducedMotion="user"> \u2014 see .agents/skills/motion/SKILL.md \xA74.'
          });
        }
      }
    }
  }
  const elapsedMs = Math.round((performance.now() - startMs) * 100) / 100;
  const hasErrors = violations.some((v) => v.severity === "error");
  return {
    mode: contracts.mode,
    filesChecked: targetFiles.length,
    elapsedMs,
    violations,
    exitCode: hasErrors ? 2 : 0
  };
}

// ../design-system/packages/checker/dist/cli-entry.js
function parseArgs(argv) {
  let cwd = process2.cwd();
  let changed = false;
  let staged = false;
  let warn = false;
  let json = false;
  let help = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--changed") {
      changed = true;
    } else if (arg === "--staged") {
      staged = true;
    } else if (arg === "--warn") {
      warn = true;
    } else if (arg === "--json") {
      json = true;
    } else if (arg === "--help" || arg === "-h") {
      help = true;
    } else if (arg === "--cwd" && argv[i + 1]) {
      cwd = argv[i + 1];
      i += 1;
    } else if (arg.startsWith("--cwd=")) {
      cwd = arg.slice("--cwd=".length);
    } else if (!arg.startsWith("-")) {
      cwd = arg;
    }
  }
  return { cwd, changed, staged, warn, json, help };
}
function main() {
  const args = parseArgs(process2.argv.slice(2));
  if (args.help) {
    process2.stdout.write([
      "Usage: node scripts/check-design-contract.mjs [options] [dir]",
      "",
      "Options:",
      "  --changed   Check only git-modified and untracked files",
      "  --staged    Check only git-staged files",
      "  --warn      Report violations as warnings and exit 0",
      "  --json      Emit machine-readable JSON output",
      "  --cwd <dir> Target workspace root directory",
      ""
    ].join("\n"));
    process2.exit(0);
  }
  try {
    const result = runChecker({
      cwd: args.cwd,
      changed: args.changed,
      staged: args.staged,
      warn: args.warn
    });
    if (args.json) {
      process2.stdout.write(`${JSON.stringify(result, null, 2)}
`);
      process2.exit(result.exitCode);
    }
    for (const v of result.violations) {
      process2.stderr.write(`${v.filePath}:${v.line} [${v.severity}] (${v.rule}) ${v.message}
`);
    }
    if (result.violations.length === 0) {
      process2.stdout.write(`Design contract OK: 0 violations across ${result.filesChecked} file(s) in ${result.elapsedMs}ms (mode: ${result.mode}).
`);
    } else {
      const label = args.warn ? "warning" : "violation";
      const stream = args.warn ? process2.stdout : process2.stderr;
      stream.write(`Design contract: ${result.violations.length} ${label}(s) across ${result.filesChecked} file(s) in ${result.elapsedMs}ms (mode: ${result.mode}).
`);
    }
    process2.exit(result.exitCode);
  } catch (err) {
    if (err instanceof ContractVersionMismatchError) {
      process2.stderr.write(`${err.message}
`);
      process2.exit(err.exitCode);
    }
    const message = err instanceof Error ? err.message : String(err);
    process2.stderr.write(`Design contract checker error: ${message}
`);
    process2.exit(1);
  }
}
main();
