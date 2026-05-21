"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";

import { useUIMode } from "@/context/UIModeContext";

export function PageModeTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { isTransitioning } = useUIMode();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={pathname}
        initial={{ opacity: 0, scale: 0.98, filter: "blur(4px)" }}
        animate={{
          opacity: 1,
          scale: isTransitioning ? 0.995 : 1,
          filter: isTransitioning ? "blur(1px)" : "blur(0px)",
        }}
        exit={{ opacity: 0, scale: 0.98, filter: "blur(4px)" }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
