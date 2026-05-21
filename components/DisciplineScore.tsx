"use client";

import { Card, CardContent } from "@/components/ui/card";
import { getHabitWeeklyProgress, type Habit, type HabitLog } from "@/lib/points";

export function calculateDisciplineScore(habits: Habit[], logs: HabitLog[], today: string) {
  if (habits.length === 0) return 0;

  const totals = habits.reduce(
    (score, habit) => {
      const progress = getHabitWeeklyProgress(habit, logs, today);
      return {
        completed: score.completed + progress.completed,
        possible: score.possible + progress.target,
      };
    },
    { completed: 0, possible: 0 },
  );

  return totals.possible === 0
    ? 0
    : Math.round((totals.completed / totals.possible) * 100);
}

export function DisciplineScore({
  habits,
  logs,
  today,
}: {
  habits: Habit[];
  logs: HabitLog[];
  today: string;
}) {
  const score = calculateDisciplineScore(habits, logs, today);
  const circumference = 2 * Math.PI * 42;
  const dashOffset = circumference - (score / 100) * circumference;

  return (
    <Card className="border-orange-500/30 bg-orange-500/5">
      <CardContent className="flex items-center gap-5 p-5">
        <div className="relative h-28 w-28">
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="var(--bg-secondary)"
              strokeWidth="8"
            />
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="var(--accent)"
              strokeLinecap="square"
              strokeWidth="8"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
          </svg>
          <span className="absolute inset-0 grid place-items-center font-mono text-xl font-bold text-orange-400">
            {score}%
          </span>
        </div>
        <div>
          <p className="mode-label text-xs text-orange-400">DISCIPLINE SCORE</p>
          <p className="mt-2 font-mono text-sm text-muted-foreground">
            &gt; WEEKLY_COMPLETION: {score}%
          </p>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            &gt; STATUS: {score >= 80 ? "LOCKED_IN" : "CALIBRATING"}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
