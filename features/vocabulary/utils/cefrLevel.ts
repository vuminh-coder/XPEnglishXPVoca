export type PracticeMacroTab = "vocab" | "word-link" | "sentence";

export function getCefrLabelForTheme(
  difficulty: number,
  tier: "basic" | "advanced"
): string {
  if (tier === "basic") {
    return difficulty <= 1 ? "A1" : "A2";
  }
  if (difficulty <= 2) return "B1";
  if (difficulty === 3) return "B2";
  if (difficulty === 4) return "C1";
  return "C2";
}
