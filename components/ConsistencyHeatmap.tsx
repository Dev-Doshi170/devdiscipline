"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { addDays, hasCompletedHabitOnDate, type Habit, type HabitLog } from "@/lib/points";

function getCompletionPercent(habits: Habit[], logs: HabitLog[], date: string) {
  if (habits.length === 0) return 0;
  const completed = habits.filter((habit) =>
    hasCompletedHabitOnDate(habit.id, logs, date),
  ).length;

  return completed / habits.length;
}

function getHeatColor(percent: number) {
  if (percent <= 0) return "#1a1a1a";
  if (percent < 0.34) return "rgba(249,115,22,0.35)";
  if (percent < 0.67) return "rgba(249,115,22,0.65)";

  return "#f97316";
}

export function ConsistencyHeatmap({
  habits,
  logs,
  today,
}: {
  habits: Habit[];
  logs: HabitLog[];
  today: string;
}) {
  const cells = Array.from({ length: 28 }, (_, index) => {
    const date = addDays(today, index - 27);
    const percent = getCompletionPercent(habits, logs, date);

    return { date, percent };
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="mode-label text-sm text-orange-400">
          CONSISTENCY MATRIX
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-2">
          {cells.map((cell) => (
            <div
              key={cell.date}
              className="h-8 border border-border"
              style={{ backgroundColor: getHeatColor(cell.percent) }}
              title={`${cell.date}: ${Math.round(cell.percent * 100)}%`}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
