"use client";

import { X } from "lucide-react";

import { HabitGrid } from "@/components/HabitGrid";
import { Button } from "@/components/ui/button";
import type { Habit, HabitLog } from "@/lib/points";

export function FocusMode({
  active,
  habits,
  logs,
  today,
  streak,
  togglingKey,
  onToggle,
  onClose,
}: {
  active: boolean;
  habits: Habit[];
  logs: HabitLog[];
  today: string;
  streak: number;
  togglingKey: string;
  onToggle: (habit: Habit, date: string) => void;
  onClose: () => void;
}) {
  if (!active) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-auto bg-black px-4 py-6 text-white">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="mode-label text-xs text-orange-400">FOCUS_MODE: ACTIVE</p>
            <h1 className="mt-2 font-mono text-3xl font-bold">TODAY_ONLY</h1>
            <p className="mt-1 font-mono text-sm text-zinc-500">
              &gt; STREAK_{String(streak).padStart(2, "0")} / TIMER_25:00
            </p>
          </div>
          <Button variant="outline" onClick={onClose}>
            <X className="h-4 w-4" />
            EXIT
          </Button>
        </div>
        <HabitGrid
          habits={habits}
          logs={logs}
          dates={[today]}
          today={today}
          togglingKey={togglingKey}
          onToggle={onToggle}
        />
      </div>
    </div>
  );
}
