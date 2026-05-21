"use client";

import { Flame, Trophy } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { useUIMode } from "@/context/UIModeContext";

type StreakBadgeProps = {
  streak: number;
  todayPoints: number;
};

export function StreakBadge({ streak, todayPoints }: StreakBadgeProps) {
  const { isDev } = useUIMode();

  return (
    <Card className={isDev ? "border-primary/20 bg-primary/10" : "mauli-sticker-card border-pink-100 bg-white/90"}>
      <CardContent className="grid gap-4 p-5 pt-5 sm:p-6 sm:pt-6 sm:grid-cols-2 items-center">
        <div className={isDev ? "flex items-center gap-3" : "flex items-center gap-3 sm:justify-center"}>
          <div className="rounded-full bg-primary/20 text-primary flex items-center justify-center h-12 w-12 shrink-0">
            <Flame className="h-6 w-6" />
          </div>
          <div className="flex flex-col justify-center">
            <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground leading-none mb-1">
              {isDev ? "STREAK_COUNTER" : "Little streak bloom"}
            </p>
            <p className="text-2xl font-bold leading-none">
              {isDev ? `> STREAK_${String(streak).padStart(2, "0")}` : `${streak} soft days`}
            </p>
          </div>
        </div>
        <div className={isDev ? "flex items-center gap-3" : "flex items-center gap-3 sm:justify-center"}>
          <div className="rounded-full bg-primary/20 text-primary flex items-center justify-center h-12 w-12 shrink-0">
            <Trophy className="h-6 w-6" />
          </div>
          <div className="flex flex-col justify-center">
            <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground leading-none mb-1">
              {isDev ? "POINTS_BUFFER" : "Today's tiny wins"}
            </p>
            <p className="text-2xl font-bold leading-none">
              {isDev ? `> POINTS: ${todayPoints}` : `${todayPoints} pts of care`}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
