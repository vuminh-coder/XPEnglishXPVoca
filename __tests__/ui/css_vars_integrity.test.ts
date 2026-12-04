import path from "node:path";
import { describe, expect, it } from "vitest";
import { scanUndefinedCssVars } from "../../scripts/check-css-vars.mjs";

describe("CSS Variables Integrity", () => {
  it("contains zero undefined var(--x) references outside tokens.css and local scope", () => {
    const repoRoot = path.resolve(__dirname, "../..");
    const report = scanUndefinedCssVars(repoRoot);

    expect(report.scannedFiles).toBeGreaterThan(0);
    expect(report.orphans).toEqual([]);
    expect(report.orphanVarCount).toBe(0);
  });
});
