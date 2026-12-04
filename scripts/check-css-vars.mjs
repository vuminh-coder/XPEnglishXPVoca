import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

const SCAN_ROOTS = ["app", "features", "shared", "stores"];
const SCAN_EXTENSIONS = new Set([".css", ".ts", ".tsx"]);
const IGNORED_DIRS = new Set(["node_modules", ".next", ".git", "__tests__", "dist"]);

/**
 * Runtime/Next.js CSS variables intentionally declared outside tokens.css:
 * - Next.js font loader CSS variables from app/layout.tsx (`--font-ibm-plex-sans`, `--font-bitter`)
 * - Runtime element-level DOM energy variable (`--live-audio-energy`)
 */
const ALLOWED_EXTERNAL_VARS = new Set([
  "--font-ibm-plex-sans",
  "--font-bitter",
  "--live-audio-energy",
]);

function walkFiles(dirPath, out = []) {
  if (!fs.existsSync(dirPath)) return out;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name)) continue;
      walkFiles(path.join(dirPath, entry.name), out);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (SCAN_EXTENSIONS.has(ext)) {
        out.push(path.join(dirPath, entry.name));
      }
    }
  }
  return out;
}

export function extractDefinedCssVars(rootDir = REPO_ROOT) {
  const tokensPath = path.join(rootDir, "app", "styles", "core", "tokens.css");
  const globalsPath = path.join(rootDir, "app", "globals.css");
  const defs = new Set(ALLOWED_EXTERNAL_VARS);
  const declRe = /(--[a-zA-Z0-9_-]+)\s*:/g;

  for (const filePath of [tokensPath, globalsPath]) {
    if (!fs.existsSync(filePath)) continue;
    const content = fs.readFileSync(filePath, "utf8");
    let match;
    while ((match = declRe.exec(content)) !== null) {
      defs.add(match[1]);
    }
  }

  return defs;
}

/**
 * Scans CSS files, TSX/TS files, and Tailwind arbitrary var([...]) classes across the app
 * for `var(--x)` references whose custom property is missing from tokens.css (and @theme).
 */
export function scanUndefinedCssVars(rootDir = REPO_ROOT) {
  const definedVars = extractDefinedCssVars(rootDir);

  // Also collect page-scoped local `--x:` declarations in non-token CSS files and JSX style={{ "--x": ... }}
  const localCssDefs = new Set();
  const localDeclRe = /(--[a-zA-Z0-9_-]+)\s*:/g;
  const setPropRe = /setProperty\(\s*["'](--[a-zA-Z0-9_-]+)["']/g;
  const styleVarRe = /["'](--[a-zA-Z0-9_-]+)["']\s*:/g;

  const files = [];
  for (const relRoot of SCAN_ROOTS) {
    walkFiles(path.join(rootDir, relRoot), files);
  }

  for (const filePath of files) {
    const content = fs.readFileSync(filePath, "utf8");
    const ext = path.extname(filePath).toLowerCase();
    if (ext === ".css") {
      let m;
      localDeclRe.lastIndex = 0;
      while ((m = localDeclRe.exec(content)) !== null) {
        localCssDefs.add(m[1]);
      }
    } else {
      let m;
      setPropRe.lastIndex = 0;
      while ((m = setPropRe.exec(content)) !== null) localCssDefs.add(m[1]);
      styleVarRe.lastIndex = 0;
      while ((m = styleVarRe.exec(content)) !== null) localCssDefs.add(m[1]);
    }
  }

  const varUsageRe = /var\(\s*(--[a-zA-Z0-9_-]+)(?:\s*,[^)]*)?\)/g;
  const twArbitraryVarRe = /(?:bg|text|border|ring|outline|decoration|stroke|fill|from|via|to|shadow|accent)-\[[^\]]*var\(\s*(--[a-zA-Z0-9_-]+)/g;

  const orphans = new Map();

  for (const filePath of files) {
    const relPath = path.relative(rootDir, filePath).replace(/\\/g, "/");
    const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);

    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      const trimmed = line.trim();
      if (trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*")) {
        continue;
      }

      const foundNames = new Set();
      let m;
      varUsageRe.lastIndex = 0;
      while ((m = varUsageRe.exec(line)) !== null) {
        foundNames.add(m[1]);
      }
      twArbitraryVarRe.lastIndex = 0;
      while ((m = twArbitraryVarRe.exec(line)) !== null) {
        foundNames.add(m[1]);
      }

      for (const varName of foundNames) {
        if (definedVars.has(varName) || localCssDefs.has(varName)) continue;
        if (!orphans.has(varName)) {
          orphans.set(varName, []);
        }
        orphans.get(varName).push(`${relPath}:${i + 1}`);
      }
    }
  }

  const results = Array.from(orphans.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([name, locations]) => ({
      name,
      count: locations.length,
      locations,
    }));

  return {
    scannedFiles: files.length,
    definedCount: definedVars.size + localCssDefs.size,
    orphanVarCount: results.length,
    totalReferences: results.reduce((sum, r) => sum + r.count, 0),
    orphans: results,
  };
}

const isCli =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isCli) {
  const report = scanUndefinedCssVars(REPO_ROOT);
  console.log(
    `[check-css-vars] Scanned ${report.scannedFiles} files (${report.definedCount} defined vars).`
  );
  if (report.orphanVarCount > 0) {
    console.error(
      `FAIL: Found ${report.orphanVarCount} undefined CSS variable(s) across ${report.totalReferences} reference(s):`
    );
    for (const item of report.orphans) {
      console.error(`  - ${item.name} (${item.count}x):`);
      for (const loc of item.locations) {
        console.error(`      ${loc}`);
      }
    }
    process.exit(1);
  } else {
    console.log("PASS: 0 undefined CSS variables found.");
  }
}
