"use client";

import { AnimatePresence, motion } from "framer-motion";

export function CelebrationOverlay({ message }: { message: string }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          className="fixed inset-x-0 top-20 z-50 mx-auto w-fit rounded-full border border-primary/30 bg-background px-5 py-3 text-sm font-semibold shadow-lg"
          initial={{ opacity: 0, y: -12, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.95 }}
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
