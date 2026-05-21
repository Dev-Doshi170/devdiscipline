"use client";

import { Trophy } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useUIMode } from "@/context/UIModeContext";

type Entry = {
  userId: string;
  name: string;
  xp: number;
};

export function WeeklyLeaderboard({
  entries,
  isSunday,
}: {
  entries: Entry[];
  isSunday: boolean;
}) {
  const { isDev } = useUIMode();
  const max = Math.max(1, ...entries.map((entry) => entry.xp));
  const winner = entries.reduce((best, entry) => (entry.xp > best.xp ? entry : best), entries[0]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-primary" />
          {isDev ? "WEEKLY_LEADERBOARD" : "Weekly leaderboard"}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {entries.map((entry) => (
          <div key={entry.userId} className="space-y-1">
            <div className="flex justify-between text-sm">
              <span>{entry.name}</span>
              <span className="font-mono">{entry.xp} XP</span>
            </div>
            <div className="mode-progress-track h-2">
              <div
                className="mode-progress-fill"
                style={{ width: `${Math.round((entry.xp / max) * 100)}%` }}
              />
            </div>
          </div>
        ))}
        {isSunday && winner && (
          <p className="rounded-lg bg-primary/10 p-3 text-sm font-medium text-primary">
            👑 {winner.name} won this week
          </p>
        )}
      </CardContent>
    </Card>
  );
}
