"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Copy, Speech } from "lucide-react";

export interface StudioHelperPanelsProps {
  translation?: string;
  ipa?: string;
  showTranslation: boolean;
  showIpa: boolean;
  className?: string;
}

export function cleanTranslationText(raw?: string): string {
  if (!raw) return "";
  return raw
    .replace(/^(?:Việt|viet|vi|vn|Vietnamese|tiếng việt)?\s*:\s*/i, "")
    .trim();
}

export function formatIpaDisplay(raw?: string): string {
  if (!raw) return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  const withLeading = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}

/**
 * Shared editorial helper panels for Dictation & Shadowing workspaces.
 * Renders IPA phonetics and Vietnamese translation independently so learners
 * can inspect either or both side-by-side without tab switching.
 */
export const StudioHelperPanels: React.FC<StudioHelperPanelsProps> = React.memo(
  function StudioHelperPanels({
    translation,
    ipa,
    showTranslation,
    showIpa,
    className = "",
  }) {
    const [copiedIpa, setCopiedIpa] = useState(false);
    const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const cleanedTranslation = cleanTranslationText(translation);
    const formattedIpa = formatIpaDisplay(ipa);

    const visibleTranslation = showTranslation && Boolean(cleanedTranslation);
    const visibleIpa = showIpa && Boolean(formattedIpa);
    const hasAnyVisible = visibleTranslation || visibleIpa;

    useEffect(() => {
      return () => {
        if (copyTimerRef.current) {
          clearTimeout(copyTimerRef.current);
        }
      };
    }, []);

    const handleCopyIpa = useCallback(() => {
      if (!formattedIpa) return;
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        navigator.clipboard.writeText(formattedIpa);
        setCopiedIpa(true);
        if (copyTimerRef.current) {
          clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = setTimeout(() => {
          setCopiedIpa(false);
          copyTimerRef.current = null;
        }, 1500);
      }
    }, [formattedIpa]);

    return (
      <AnimatePresence>
        {hasAnyVisible && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14, ease: "easeOut" }}
            className={`pt-2.5 mt-1 border-t border-theme space-y-2.5 ${className}`}
          >
            {visibleIpa && (
              <div
                data-testid="studio-ipa-panel"
                className="pl-4 pr-3.5 py-2.5 sm:py-3 border-l-4 border-brand/70 bg-canvas-subtle/60 rounded-r-xl flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-brand-text shrink-0 mt-0.5">
                    <Speech className="w-3.5 h-3.5 shrink-0" />
                    <span>IPA</span>
                  </span>
                  <p
                    lang="en-fonipa"
                    className="font-mono font-semibold tracking-wide text-main leading-relaxed text-sm sm:text-[0.9375rem] break-words selection:bg-brand-tint select-all"
                  >
                    {formattedIpa}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCopyIpa}
                  title="Sao chép phiên âm IPA"
                  aria-label="Sao chép phiên âm IPA"
                  className="shrink-0 mt-0.5 min-h-[2.75rem] sm:min-h-0 px-2 sm:px-0 inline-flex items-center gap-1 text-xs font-semibold text-muted-theme hover:text-brand-text transition-colors cursor-pointer"
                >
                  {copiedIpa ? (
                    <span className="text-emerald-text font-bold inline-flex items-center gap-1">
                      <Check className="w-3 h-3 stroke-[2.5]" />
                      <span>Đã chép</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1">
                      <Copy className="w-3 h-3" />
                      <span>Sao chép</span>
                    </span>
                  )}
                </button>
              </div>
            )}

            {visibleTranslation && (
              <div
                data-testid="studio-translation-panel"
                className="pl-4 pr-4 py-2.5 sm:py-3 border-l-4 border-brand bg-canvas-subtle/75 rounded-r-xl text-sm sm:text-[0.9375rem] text-main font-medium leading-relaxed break-words"
              >
                {cleanedTranslation}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    );
  }
);
