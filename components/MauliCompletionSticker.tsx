"use client";

import { AnimatePresence, motion } from "framer-motion";

const stickerMessages = [
  "🐰 Good girl energy +20",
  "🌸 You did amazing today",
  "💖 Dev is proud of you",
  "✨ Another win for the books",
  "🍓 Soft life activated",
  "🎀 That's my girl",
  "🌷 Pretty AND productive",
  "💕 Obsessed with your effort",
  "🧸 You showed up, that's everything",
  "🌙 Stars aligned today",
];

export function getMauliStickerMessage(seed: string) {
  const index = Math.abs(
    seed.split("").reduce((total, char) => total + char.charCodeAt(0), 0),
  ) % stickerMessages.length;

  return stickerMessages[index];
}

export function MauliCompletionSticker({ seed }: { seed: string }) {
  return (
    <AnimatePresence>
      {seed && (
        <motion.div
          key={seed}
          className="pointer-events-none fixed left-1/2 top-1/2 z-50 -translate-x-1/2 rounded-[2rem] border border-pink-200 bg-white px-6 py-4 text-center text-lg font-bold text-pink-600 shadow-[var(--shadow)]"
          initial={{ opacity: 0, y: 20, scale: 0.8, rotate: -4 }}
          animate={{ opacity: 1, y: -80, scale: 1, rotate: 2 }}
          exit={{ opacity: 0, y: -130, scale: 0.9 }}
          transition={{ duration: 1.5, type: "spring", bounce: 0.45 }}
        >
          {getMauliStickerMessage(seed)}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
