#!/usr/bin/env node
/**
 * Contrast & Color Separation Auditor for XP English Folio 2-Layer Theme System.
 * Reads resolved tokens directly from app/styles/core/tokens.css across all 2 modes x 4 palettes (8 combos).
 * Verifies WCAG 2.1 contrast thresholds (>= 4.5:1 text/link/semantic, >= 3.0:1 borders/tracks/icons)
 * and CIELAB ΔE + Hue separation between primary brand ink and semantic warning/danger/success colors.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TOKENS_PATH = path.resolve(__dirname, "../app/styles/core/tokens.css");

const MODES = ["light", "dark"];
const PALETTES = ["blue", "purple", "pink", "neutral"];

function parseTokensCss(cssText) {
  const cleanCss = cssText.replace(/\/\*[\s\S]*?\*\//g, "");
  const blocks = [];
  const blockRegex = /([^{}]+)\{([^{}]*)\}/g;
  let match;
  while ((match = blockRegex.exec(cleanCss)) !== null) {
    const selector = match[1].trim();
    const body = match[2];
    const vars = {};
    for (const line of body.split(";")) {
      const colonIdx = line.indexOf(":");
      if (colonIdx === -1) continue;
      const key = line.slice(0, colonIdx).trim();
      const val = line.slice(colonIdx + 1).trim();
      if (key.startsWith("--")) {
        vars[key] = val;
      }
    }
    if (Object.keys(vars).length > 0) {
      blocks.push({ selector, vars });
    }
  }
  return blocks;
}

function selectorMatches(selectorList, mode, palette) {
  const parts = selectorList.split(",").map((s) => s.trim());
  for (const part of parts) {
    if (mode === "light" && part === ":root") return true;
    if (part === `[data-theme="${mode}"]`) return true;
    if (part === `[data-theme="${mode}"][data-palette="${palette}"]`) return true;
  }
  return false;
}

function resolveVarsForCombo(blocks, mode, palette) {
  const raw = {};
  for (const b of blocks) {
    if (selectorMatches(b.selector, mode, palette)) {
      Object.assign(raw, b.vars);
    }
  }
  const resolved = {};
  const resolveValue = (name, depth = 0) => {
    if (depth > 10) return raw[name] || "";
    const val = raw[name];
    if (!val) return "";
    const varMatch = val.match(/^var\((--[^,)]+)\)$/);
    if (varMatch) {
      return resolveValue(varMatch[1], depth + 1);
    }
    return val;
  };
  for (const key of Object.keys(raw)) {
    resolved[key] = resolveValue(key);
  }
  return resolved;
}

function hexToRgb(hex) {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  if (clean.length !== 6) {
    throw new Error(`Unsupported color format: ${hex}`);
  }
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function rgbToHsl(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }
  return { h, s: s * 100, l: l * 100 };
}

function rgbToLab(hex) {
  let [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  const x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047;
  const y = (r * 0.2126 + g * 0.7152 + b * 0.0722) / 1.0;
  const z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(x);
  const fy = f(y);
  const fz = f(z);
  return {
    L: 116 * fy - 16,
    a: 500 * (fx - fy),
    b: 200 * (fy - fz),
  };
}

export function deltaE76(hexA, hexB) {
  const lab1 = rgbToLab(hexA);
  const lab2 = rgbToLab(hexB);
  return Math.sqrt(
    (lab1.L - lab2.L) ** 2 + (lab1.a - lab2.a) ** 2 + (lab1.b - lab2.b) ** 2
  );
}

export function hueDistanceDeg(hexA, hexB) {
  const h1 = rgbToHsl(hexA).h;
  const h2 = rgbToHsl(hexB).h;
  const diff = Math.abs(h1 - h2) % 360;
  return diff > 180 ? 360 - diff : diff;
}

export function auditAllThemes() {
  const cssText = fs.readFileSync(TOKENS_PATH, "utf8");
  const blocks = parseTokensCss(cssText);

  const contrastResults = [];
  const distanceResults = [];
  let hasFailures = false;

  const comboTokens = new Map();

  for (const mode of MODES) {
    for (const palette of PALETTES) {
      const vars = resolveVarsForCombo(blocks, mode, palette);
      comboTokens.set(`${mode}:${palette}`, vars);

      const canvas = vars["--color-background"];
      const surface = vars["--color-surface"];
      const subtle = vars["--color-background-subtle"];
      const inputBg = vars["--color-surface-input"];

      const checks = [
        ["text-primary / canvas", vars["--color-text-primary"], canvas, 4.5],
        ["text-primary / surface", vars["--color-text-primary"], surface, 4.5],
        ["text-primary / subtle", vars["--color-text-primary"], subtle, 4.5],
        ["text-primary / input", vars["--color-text-primary"], inputBg, 4.5],
        ["text-secondary / canvas", vars["--color-text-secondary"], canvas, 4.5],
        ["text-secondary / surface", vars["--color-text-secondary"], surface, 4.5],
        ["text-secondary / subtle", vars["--color-text-secondary"], subtle, 4.5],
        ["text-muted (12px) / canvas", vars["--color-text-muted"], canvas, 4.5],
        ["text-muted (12px) / surface", vars["--color-text-muted"], surface, 4.5],
        ["text-muted (12px) / subtle", vars["--color-text-muted"], subtle, 4.5],
        ["primary-btn-text / primary", vars["--color-primary-contrast"], vars["--color-primary"], 4.5],
        ["primary-btn-text / primary-hover", vars["--color-primary-contrast"], vars["--color-primary-hover"], 4.5],
        ["success-btn-text / success", vars["--color-primary-contrast"], vars["--color-success"], 4.5],
        ["danger-btn-text / danger", vars["--color-primary-contrast"], vars["--color-danger"], 4.5],
        ["primary-text (link) / canvas", vars["--color-primary-text"], canvas, 4.5],
        ["primary-text (link) / surface", vars["--color-primary-text"], surface, 4.5],
        ["primary-text (link) / subtle", vars["--color-primary-text"], subtle, 4.5],
        ["primary-text (link) / primary-tint", vars["--color-primary-text"], vars["--color-primary-tint"], 4.5],
        ["success-text / surface", vars["--color-success-text"], surface, 4.5],
        ["success-text / success-tint", vars["--color-success-text"], vars["--color-success-tint"], 4.5],
        ["warning-text / surface", vars["--color-warning-text"], surface, 4.5],
        ["warning-text / warning-tint", vars["--color-warning-text"], vars["--color-warning-tint"], 4.5],
        ["danger-text / surface", vars["--color-danger-text"], surface, 4.5],
        ["danger-text / danger-tint", vars["--color-danger-text"], vars["--color-danger-tint"], 4.5],
        ["border-input / surface", vars["--border-input"], surface, 3.0],
        ["border-input / input", vars["--border-input"], inputBg, 3.0],
        ["track / subtle", vars["--color-track"], subtle, 3.0],
        ["track / surface", vars["--color-track"], surface, 3.0],
        ["focus-ring / surface", vars["--border-focus"], surface, 3.0],
        ["success-icon / surface", vars["--color-success"], surface, 3.0],
        ["warning-icon / warning-tint", vars["--color-warning"], vars["--color-warning-tint"], 3.0],
        ["danger-icon / surface", vars["--color-danger"], surface, 3.0],
      ];

      for (const [label, fg, bg, minRatio] of checks) {
        if (!fg || !bg) {
          throw new Error(`Missing resolved token for [${mode}:${palette}] "${label}": fg="${fg}", bg="${bg}"`);
        }
        const ratio = contrastRatio(fg, bg);
        const pass = ratio >= minRatio;
        if (!pass) hasFailures = true;
        contrastResults.push({
          combo: `${mode}:${palette}`,
          label,
          fg,
          bg,
          ratio: Number(ratio.toFixed(2)),
          minRatio,
          pass,
        });
      }

      // Surface lightness & non-black dark checks
      const canvasHsl = rgbToHsl(canvas);
      if (mode === "light") {
        const lightOk = canvasHsl.l >= 97.0;
        if (!lightOk) hasFailures = true;
        contrastResults.push({
          combo: `${mode}:${palette}`,
          label: "canvas lightness >= 97%",
          fg: canvas,
          bg: "#ffffff",
          ratio: Number(canvasHsl.l.toFixed(2)),
          minRatio: 97,
          pass: lightOk,
        });
      } else {
        const notPureBlack = canvas.toLowerCase() !== "#000000";
        if (!notPureBlack) hasFailures = true;
      }

      // ΔE and Hue separation between Primary and Semantic colors
      const primaryRef = mode === "light" ? vars["--color-primary"] : vars["--color-primary-text"];
      const dangerRef = mode === "light" ? vars["--color-danger-text"] : vars["--color-danger-text"];
      const successRef = vars["--color-success-text"];
      const warningRef = vars["--color-warning-text"];

      distanceResults.push({
        combo: `${mode}:${palette}`,
        primaryHex: primaryRef,
        primaryHue: palette === "neutral" ? "N/A" : Number(rgbToHsl(primaryRef).h.toFixed(1)),
        vsDangerDeltaE: Number(deltaE76(primaryRef, dangerRef).toFixed(1)),
        vsDangerHueDeg: palette === "neutral" ? "N/A" : Number(hueDistanceDeg(primaryRef, dangerRef).toFixed(1)),
        vsSuccessDeltaE: Number(deltaE76(primaryRef, successRef).toFixed(1)),
        vsWarningDeltaE: Number(deltaE76(primaryRef, warningRef).toFixed(1)),
      });
    }
  }

  // Verify Purple vs Blue and Pink vs Crimson separation
  for (const mode of MODES) {
    const blue = comboTokens.get(`${mode}:blue`);
    const purple = comboTokens.get(`${mode}:purple`);
    const pink = comboTokens.get(`${mode}:pink`);
    const pBlue = mode === "light" ? blue["--color-primary"] : blue["--color-primary-text"];
    const pPurple = mode === "light" ? purple["--color-primary"] : purple["--color-primary-text"];
    const pPink = mode === "light" ? pink["--color-primary"] : pink["--color-primary-text"];
    const dDanger = mode === "light" ? pink["--color-danger-text"] : pink["--color-danger-text"];

    const purpleBlueHue = hueDistanceDeg(pBlue, pPurple);
    const purpleBlueDeltaE = deltaE76(pBlue, pPurple);
    const pinkDangerHue = hueDistanceDeg(pPink, dDanger);
    const pinkDangerDeltaE = deltaE76(pPink, dDanger);

    if (purpleBlueHue < 35 || pinkDangerHue < 30 || pinkDangerDeltaE < 20) {
      hasFailures = true;
    }

    distanceResults.push({
      combo: `${mode}:PAIR_CHECK`,
      purpleBlueHue: Number(purpleBlueHue.toFixed(1)),
      purpleBlueDeltaE: Number(purpleBlueDeltaE.toFixed(1)),
      pinkDangerHue: Number(pinkDangerHue.toFixed(1)),
      pinkDangerDeltaE: Number(pinkDangerDeltaE.toFixed(1)),
    });
  }

  return { contrastResults, distanceResults, hasFailures };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { contrastResults, distanceResults, hasFailures } = auditAllThemes();

  console.log("\n=== BẢNG KIỂM TRA ĐỘ TƯƠNG PHẢN WCAG (8 TỔ HỢP) ===");
  const failedRows = contrastResults.filter((r) => !r.pass);
  const summaryByCombo = new Map();
  for (const row of contrastResults) {
    if (!summaryByCombo.has(row.combo)) {
      summaryByCombo.set(row.combo, { total: 0, passed: 0, minTextRatio: 99, minUiRatio: 99 });
    }
    const s = summaryByCombo.get(row.combo);
    s.total += 1;
    if (row.pass) s.passed += 1;
    if (row.minRatio === 4.5) s.minTextRatio = Math.min(s.minTextRatio, row.ratio);
    if (row.minRatio === 3.0) s.minUiRatio = Math.min(s.minUiRatio, row.ratio);
  }
  console.table(
    Array.from(summaryByCombo.entries()).map(([combo, s]) => ({
      ToHop: combo,
      Dat: `${s.passed}/${s.total}`,
      MinTextContrast: `${s.minTextRatio}:1 (>=4.5)`,
      MinUiContrast: `${s.minUiRatio}:1 (>=3.0)`,
      KetQua: s.passed === s.total ? "ĐẠT" : "KHÔNG ĐẠT",
    }))
  );

  console.log("\n=== BẢNG ĐO KHOẢNG CÁCH MÀU (HUE ° & CIELAB ΔE) ===");
  console.table(distanceResults);

  if (failedRows.length > 0) {
    console.log("\n=== CÁC CẶP KHÔNG ĐẠT NGƯỠNG ===");
    console.table(failedRows);
  }

  if (hasFailures) {
    console.error("\nFAIL: Có tiêu chí tương phản hoặc tách biệt sắc độ chưa đạt ngưỡng.");
    process.exit(1);
  } else {
    console.log("\nPASS: Toàn bộ 8 tổ hợp ĐẠT chuẩn WCAG và tách biệt sắc độ rõ ràng.");
  }
}
