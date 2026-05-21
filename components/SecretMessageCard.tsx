"use client";

import { motion } from "framer-motion";

import { useUIMode } from "@/context/UIModeContext";
import type { SecretMessage } from "@/lib/couples";
import { cn } from "@/lib/utils";

export function SecretMessageCard({ message }: { message: SecretMessage }) {
  const { isDev } = useUIMode();

  return (
    <motion.article
      className={cn("p-4", isDev ? "mode-card" : "mauli-polaroid overflow-hidden")}
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        {message.unlock_condition}
      </p>
      {message.unlocked ? (
        isDev ? (
          <motion.p
            className="mt-3 text-lg"
            initial={{ filter: "blur(6px)" }}
            animate={{ filter: "blur(0px)" }}
          >
            ❤️ {message.message}
          </motion.p>
        ) : (
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="mt-4 text-center">
            <motion.div
              animate={{ rotateX: [0, 38, 0] }}
              transition={{ duration: 0.8 }}
              className="mx-auto w-fit text-5xl"
            >
              💌
            </motion.div>
            <motion.p
              className="mt-3 rounded-3xl bg-pink-50 p-4 text-lg text-pink-700"
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
            >
              💖 {message.message}
            </motion.p>
            <motion.div
              className="pointer-events-none absolute inset-x-0 top-6 text-2xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: -18 }}
            >
              💕 ✨ 💕
            </motion.div>
          </motion.div>
        )
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">
          {isDev ? "SECRET_MESSAGE: LOCKED" : "Locked secret message"}
        </p>
      )}
    </motion.article>
  );
}
