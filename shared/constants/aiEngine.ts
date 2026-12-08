/**
 * Single source of truth for active Gemini models and UI engine branding.
 * Reads optional deployment environment overrides (`GEMINI_PRIMARY_MODEL`,
 * `GEMINI_FALLBACK_MODEL`) while falling back to safe non-deprecated defaults.
 * Note: updating environment variables in Vercel/Node requires a rebuild/redeploy
 * for updated model strings to take effect cleanly across routes/functions.
 */
export const DEFAULT_GEMINI_PRIMARY_MODEL = "gemini-2.5-flash" as const;
export const DEFAULT_GEMINI_FALLBACK_MODEL = "gemini-2.5-flash-lite" as const;
export const DEFAULT_GEMINI_MODELS = [
  DEFAULT_GEMINI_PRIMARY_MODEL,
  DEFAULT_GEMINI_FALLBACK_MODEL,
] as const;

function readEnvModel(key: string): string {
  if (typeof process === "undefined" || !process.env) return "";
  const val = process.env[key];
  return typeof val === "string" ? val.trim() : "";
}

export const PRIMARY_GEMINI_MODEL: string =
  readEnvModel("GEMINI_PRIMARY_MODEL") || DEFAULT_GEMINI_PRIMARY_MODEL;

export const FALLBACK_GEMINI_MODEL: string =
  readEnvModel("GEMINI_FALLBACK_MODEL") || DEFAULT_GEMINI_FALLBACK_MODEL;

export const GEMINI_MODELS: readonly string[] =
  PRIMARY_GEMINI_MODEL === FALLBACK_GEMINI_MODEL
    ? [PRIMARY_GEMINI_MODEL]
    : [PRIMARY_GEMINI_MODEL, FALLBACK_GEMINI_MODEL];

/** Neutral UI product label (no model version exposed on user-facing surfaces) */
export const AI_ENGINE_UI_LABEL = "Trợ lý AI" as const;
export const AI_HUB_ENGINE_BADGE = AI_ENGINE_UI_LABEL;
export const AI_CONVERSATION_TUTOR_BADGE = AI_ENGINE_UI_LABEL;
