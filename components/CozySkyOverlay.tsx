"use client";

import { useUIMode } from "@/context/UIModeContext";

const petals = [
  ["10%", "18%", "0s", "12deg"],
  ["22%", "42%", "1.6s", "-10deg"],
  ["68%", "16%", "0.8s", "18deg"],
  ["84%", "36%", "2.2s", "-16deg"],
  ["46%", "72%", "1.1s", "8deg"],
] as const;

export function CozySkyOverlay() {
  const { currentMode } = useUIMode();

  if (currentMode !== "mauli") return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div className="mauli-blob pointer-events-none fixed left-[-5rem] top-24 z-0 h-64 w-64 rounded-[60%_40%_70%_30%] bg-pink-300 opacity-10 blur-[2px]" />
      <div className="mauli-blob pointer-events-none fixed right-[-4rem] top-40 z-0 h-72 w-72 rounded-[60%_40%_70%_30%] bg-purple-300 opacity-10 blur-[2px]" />
      {petals.map(([left, top, delay, rotate]) => (
        <span
          key={`${left}-${top}`}
          className="mauli-petal"
          style={{ left, top, animationDelay: delay, rotate }}
          aria-hidden="true"
        >
          🌸
        </span>
      ))}
    </div>
  );
}
