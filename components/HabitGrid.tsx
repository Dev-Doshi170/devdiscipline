"use client";

import Link from "next/link";

import { HabitCell } from "@/components/HabitCell";
import { Button } from "@/components/ui/button";
import type { Habit, HabitLog } from "@/lib/points";
import { getHabitWeeklyProgress, hasCompletedHabitOnDate } from "@/lib/points";
import { cn } from "@/lib/utils";

type HabitGridProps = {
  habits: Habit[];
  logs: HabitLog[];
  dates: string[];
  today: string;
  togglingKey: string;
  onToggle: (habit: Habit, date: string) => void;
};

export function HabitGrid({
  habits,
  logs,
  dates,
  today,
  togglingKey,
  onToggle,
}: HabitGridProps) {
  if (habits.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center">
        <div className="text-4xl">🌱</div>
        <h2 className="mt-4 text-xl font-semibold">No habits to track yet</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Add habits before marking daily progress.
        </p>
        <Button asChild className="mt-5">
          <Link href="/habits">Add habit</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <div
        className="grid min-w-max font-mono text-sm"
        style={{
          gridTemplateColumns: `minmax(11rem, 1.4fr) repeat(${dates.length}, 2.5rem)`,
        }}
      >
        <div className="sticky left-0 z-20 border-b border-r border-border bg-card p-3 font-sans font-semibold">
          Habit
        </div>
        {dates.map((date) => (
          <div
            key={date}
            className={cn(
              "border-b border-border p-2 text-center text-xs text-muted-foreground",
              date === today && "bg-primary/10 text-primary",
            )}
          >
            {Number(date.slice(-2))}
          </div>
        ))}

        {habits.map((habit) => (
          <div key={habit.id} className="contents">
            {(() => {
              const weeklyProgress = getHabitWeeklyProgress(habit, logs, today);

              return (
                <div className="sticky left-0 z-10 flex items-center gap-3 border-r border-border bg-card p-3 font-sans">
                  <span className="text-xl">{habit.icon ?? "✅"}</span>
                  <div className="min-w-0">
                    <span className="block max-w-[8rem] truncate font-medium">
                      {habit.name}
                    </span>
                    <span
                      className={cn(
                        "mt-1 block text-xs font-semibold text-muted-foreground",
                        weeklyProgress.isComplete && "text-emerald-600",
                      )}
                    >
                      {weeklyProgress.completed}/{weeklyProgress.target}
                      {weeklyProgress.isComplete ? " ⭐" : ""}
                    </span>
                  </div>
                </div>
              );
            })()}
            {dates.map((date) => {
              const completed = hasCompletedHabitOnDate(habit.id, logs, date);
              const disabled = date > today;
              const key = `${habit.id}-${date}`;

              return (
                <div key={key} className="grid place-items-center border-t border-border p-1.5">
                  <HabitCell
                    completed={completed}
                    color={habit.color ?? "#6366f1"}
                    disabled={disabled}
                    isToday={date === today}
                    loading={togglingKey === key}
                    onToggle={() => onToggle(habit, date)}
                  />
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
