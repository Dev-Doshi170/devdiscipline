"use client";

import Link from "next/link";

import { HabitCell } from "@/components/HabitCell";
import { Button } from "@/components/ui/button";
import { useUIMode } from "@/context/UIModeContext";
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
  const { isDev } = useUIMode();

  if (habits.length === 0) {
    return (
      <div className="mode-card border-dashed p-8 text-center">
        <div className="text-4xl">🌱</div>
        <h2 className="mt-4 text-xl font-semibold">
          {isDev ? "NO_HABITS_FOUND" : "No tiny rituals yet"}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {isDev
            ? "Add habits before marking daily progress."
            : "Add a soft habit and start collecting tiny wins together."}
        </p>
        <Button asChild className="mt-5">
          <Link href="/habits">Add habit</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className={cn("mode-card overflow-x-auto", !isDev && "p-1")}>
      <div
        className={cn("grid min-w-max text-sm", isDev ? "font-mono" : "font-sans")}
        style={{
          gridTemplateColumns: `minmax(11rem, 1.4fr) repeat(${dates.length}, 2.5rem)`,
        }}
      >
        <div className="sticky left-0 z-20 border-b border-r border-border bg-card p-3 font-semibold">
          {isDev ? "HABIT.EXE" : "Habit"}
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
                <div className="sticky left-0 z-10 flex items-center gap-3 border-r border-border bg-card p-3">
                  <span className="text-xl">{habit.icon ?? "✅"}</span>
                  <div className="min-w-0">
                    <span className="block max-w-[8rem] truncate font-medium">
                      {isDev ? habit.name.toUpperCase().replaceAll(" ", "_") : habit.name}
                    </span>
                    <span
                      className={cn(
                        "mt-1 block text-xs font-semibold text-muted-foreground",
                        weeklyProgress.isComplete && "text-emerald-600",
                      )}
                    >
                      {isDev
                        ? `> ${weeklyProgress.completed}/${weeklyProgress.target}`
                        : `${weeklyProgress.completed}/${weeklyProgress.target}`}
                      {weeklyProgress.isComplete ? (isDev ? " ✓" : " ⭐") : ""}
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
