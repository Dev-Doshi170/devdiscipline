"use client";

import { AnimatePresence, motion } from "framer-motion";

export function DevAchievementBadge({ message }: { message: string }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: -16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -16, scale: 0.96 }}
          className="dev-achievement-glow fixed right-4 top-24 z-50 border border-orange-500/50 bg-black px-5 py-4 font-mono text-sm text-orange-300"
        >
          <p className="text-xs uppercase tracking-[0.25em]">ACHIEVEMENT UNLOCKED</p>
          <p className="mt-2 text-orange-500">▓▓▓▓▓▓▓▓▓▓</p>
          <p className="mt-2 font-bold">{message}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
