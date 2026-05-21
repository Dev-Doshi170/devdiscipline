"use client";

import { CheckCircle2, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

import { Button } from "@/components/ui/button";
import { useUIMode } from "@/context/UIModeContext";
import type { Quest } from "@/lib/couples";
import { cn } from "@/lib/utils";

export function QuestItem({
  quest,
  completing,
  onComplete,
}: {
  quest: Quest;
  completing: boolean;
  onComplete: (quest: Quest) => void;
}) {
  const { isDev } = useUIMode();

  return (
    <motion.div
      layout
      className={cn("p-4", isDev ? "mode-card" : "mauli-polaroid")}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex gap-3">
          <div className="text-2xl">{quest.is_couple_quest ? "💕" : "✨"}</div>
          <div>
            <h3 className={cn("font-semibold", isDev && "font-mono uppercase tracking-widest")}>
              {isDev ? quest.title.replaceAll(" ", "_") : quest.title}
            </h3>
            {quest.description && (
              <p className="mt-1 text-sm text-muted-foreground">{quest.description}</p>
            )}
            {quest.due_date && (
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                {isDev ? `DUE_DATE: ${quest.due_date}` : `Due ${quest.due_date}`}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-primary/10 px-2 py-1 font-mono text-xs text-primary">
            <Sparkles className="mr-1 inline h-3 w-3" />
            {isDev ? `${quest.xp_reward}_XP` : `${quest.xp_reward} XP`}
          </span>
          <Button
            size="sm"
            disabled={quest.completed || completing}
            onClick={() => onComplete(quest)}
          >
            <CheckCircle2 className="h-4 w-4" />
            {quest.completed
              ? isDev ? "DONE" : "Done"
              : completing ? "Saving..." : isDev ? "RUN" : "Complete"}
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
