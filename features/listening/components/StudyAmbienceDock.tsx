"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Volume2,
  VolumeX,
  CloudRain,
  Waves,
  Flame,
  Wind,
  ChevronDown,
  Check,
  X,
} from "lucide-react";
import {
  ambientSynthesizer,
  AMBIENCE_TRACKS,
  AmbienceType,
} from "@/features/listening/services/ambientAudioSynthesizer";

interface StudyAmbienceDockProps {
  className?: string;
  onTrackChanged?: (track: AmbienceType) => void;
}

export const StudyAmbienceDock: React.FC<StudyAmbienceDockProps> = ({
  className = "",
  onTrackChanged,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTrack, setActiveTrack] = useState<AmbienceType>("none");
  const [volume, setVolume] = useState<number>(35);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const savedTrack = localStorage.getItem(
        "xp_study_ambience_track"
      ) as AmbienceType;
      const savedVol = localStorage.getItem("xp_study_ambience_volume");
      if (savedVol) {
        const v = parseInt(savedVol, 10);
        if (!isNaN(v)) {
          setVolume(v);
          ambientSynthesizer.setVolume(v / 100);
        }
      }
      if (savedTrack && savedTrack !== "none") {
        setActiveTrack(savedTrack);
      }
    } catch {
      // ignore localStorage errors
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isOpen]);

  const handleSelectTrack = (trackId: AmbienceType) => {
    if (activeTrack === trackId) {
      setActiveTrack("none");
      ambientSynthesizer.stop();
      try {
        localStorage.setItem("xp_study_ambience_track", "none");
      } catch {}
      onTrackChanged?.("none");
    } else {
      setActiveTrack(trackId);
      ambientSynthesizer.play(trackId);
      try {
        localStorage.setItem("xp_study_ambience_track", trackId);
      } catch {}
      onTrackChanged?.(trackId);
    }
  };

  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    ambientSynthesizer.setVolume(newVol / 100);
    try {
      localStorage.setItem("xp_study_ambience_volume", newVol.toString());
    } catch {}
  };

  const currentTrackInfo =
    AMBIENCE_TRACKS.find((t) => t.id === activeTrack) || AMBIENCE_TRACKS[0];
  const isPlaying = activeTrack !== "none";

  const renderIcon = (id: AmbienceType, size: string = "w-4 h-4") => {
    switch (id) {
      case "rain":
        return <CloudRain className={size} />;
      case "waves":
        return <Waves className={size} />;
      case "fireplace":
        return <Flame className={size} />;
      case "forest":
        return <Wind className={size} />;
      default:
        return <VolumeX className={size} />;
    }
  };

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      {/* Flat Hairline Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className={`flex items-center gap-2 h-8 px-3 rounded-lg text-xs font-semibold transition-colors border cursor-pointer select-none ${
          isPlaying
            ? "bg-sky-50/90 dark:bg-sky-950/50 border-[#0059bb]/45 dark:border-sky-500/45 text-[#0059bb] dark:text-sky-300"
            : "bg-[#f5f7fa] dark:bg-slate-900 border-slate-200/90 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 hover:border-[#0059bb]/40 dark:hover:border-sky-500/40"
        }`}
        title="Không gian âm thanh tập trung (Study With Me Ambience)"
        aria-label="Cài đặt âm thanh nền tập trung"
      >
        <div className="relative flex items-center justify-center">
          {renderIcon(activeTrack, "w-3.5 h-3.5")}
          {isPlaying && (
            <span className="absolute -top-1 -right-1 w-1.5 h-1.5 rounded-full bg-emerald-500" />
          )}
        </div>
        <span className="hidden sm:inline font-sans whitespace-nowrap">
          {isPlaying ? currentTrackInfo.nameVn : "Âm thanh tập trung"}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Unboxed Editorial Popover Menu (Full Untruncated Track Labels) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 4 }}
            transition={{ duration: 0.14 }}
            className="absolute right-0 top-full mt-2 w-72 sm:w-80 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-lg z-50"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-200/80 dark:border-slate-800">
              <span className="text-xs font-bold text-slate-900 dark:text-white tracking-tight">
                Âm thanh tập trung
              </span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Đóng bảng âm thanh tập trung"
                className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Clean Hairline List (Zero Truncation) */}
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {AMBIENCE_TRACKS.filter((t) => t.id !== "none").map((track) => {
                const isSelected = activeTrack === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => handleSelectTrack(track.id)}
                    className="w-full py-2.5 flex items-center justify-between gap-3 text-left cursor-pointer group transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`shrink-0 transition-colors ${
                          isSelected
                            ? "text-[#0059bb] dark:text-sky-400"
                            : "text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300"
                        }`}
                      >
                        {renderIcon(track.id, "w-4 h-4")}
                      </span>
                      <div className="min-w-0">
                        <div
                          className={`text-xs sm:text-[13px] leading-snug transition-colors ${
                            isSelected
                              ? "font-bold text-[#0059bb] dark:text-sky-400"
                              : "font-semibold text-slate-800 dark:text-slate-200 group-hover:text-[#0059bb] dark:group-hover:text-sky-400"
                          }`}
                        >
                          {track.nameVn}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {track.name}
                        </div>
                      </div>
                    </div>

                    {isSelected && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0059bb] dark:text-sky-400 shrink-0">
                        <Check className="w-3.5 h-3.5" />
                        <span>Bật</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Unboxed Volume Slider */}
            <div className="pt-3 mt-1 border-t border-slate-200/80 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="study-ambience-volume"
                  className="font-semibold text-slate-600 dark:text-slate-300"
                >
                  Âm lượng nền
                </label>
                <span className="font-mono font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                  {volume}%
                </span>
              </div>
              <div className="flex items-center gap-2">
                <VolumeX className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <input
                  id="study-ambience-volume"
                  type="range"
                  min="0"
                  max="100"
                  value={volume}
                  onChange={(e) =>
                    handleVolumeChange(parseInt(e.target.value, 10))
                  }
                  className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-[#0059bb] dark:accent-sky-400"
                />
                <Volume2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </div>

              {isPlaying && (
                <button
                  type="button"
                  onClick={() => handleSelectTrack("none")}
                  className="w-full pt-1 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                >
                  Tắt âm thanh nền
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
