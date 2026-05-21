"use client";

import { motion } from "framer-motion";

import { useUIMode } from "@/context/UIModeContext";
import { cn } from "@/lib/utils";

export function ModeToggle() {
  const { currentMode, isDev, toggleMode } = useUIMode();

  return (
    <button
      type="button"
      onClick={toggleMode}
      className={cn(
        "grid grid-cols-2 border p-1 text-xs font-bold transition-all",
        isDev
          ? "rounded-none border-orange-500/40 bg-zinc-950 font-mono uppercase tracking-[0.18em]"
          : "rounded-full border-pink-200 bg-purple-50/70 font-sans text-[#9d5c8a] shadow-sm",
      )}
      aria-label={`Switch to ${currentMode === "dev" ? "mauli" : "dev"} mode`}
    >
      <span
        className={cn(
          "relative px-3 py-1.5",
          isDev ? "text-orange-400" : "text-[#9d5c8a]",
        )}
      >
        {isDev && (
          <motion.span
            layoutId="mode-toggle-active"
            className="absolute inset-0 rounded-none border border-orange-500/70 bg-orange-500/15"
          />
        )}
        <span className="relative">⚡ DEV</span>
      </span>
      <span
        className={cn(
          "relative px-3 py-1.5",
          isDev ? "text-zinc-500" : "text-[#5A4A52]",
        )}
      >
        {!isDev && (
          <motion.span
            layoutId="mode-toggle-active"
            className="absolute inset-0 rounded-full bg-gradient-to-r from-[#FFB6C1] to-[#E8D9FF]"
          />
        )}
        <span className="relative">{isDev ? "MAULI" : "🌸 MAULI"}</span>
      </span>
    </button>
  );
}
