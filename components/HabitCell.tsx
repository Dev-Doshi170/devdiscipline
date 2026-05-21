"use client";

import { Check, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useUIMode } from "@/context/UIModeContext";
import { cn } from "@/lib/utils";

type HabitCellProps = {
  completed: boolean;
  color: string;
  disabled: boolean;
  isToday: boolean;
  loading: boolean;
  onToggle: () => void;
};

export function HabitCell({
  completed,
  color,
  disabled,
  isToday,
  loading,
  onToggle,
}: HabitCellProps) {
  const { isDev } = useUIMode();

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      disabled={disabled || loading}
      onClick={onToggle}
      className={cn(
        "h-8 w-8 border border-border bg-muted/50 p-0 font-mono transition-all duration-200 hover:scale-105 active:scale-95",
        isDev ? "rounded-none" : "rounded-full",
        isToday && "ring-2 ring-primary ring-offset-2 ring-offset-background",
        completed && "border-transparent text-primary-foreground shadow-[var(--shadow)] hover:opacity-95",
        disabled && "cursor-not-allowed opacity-40",
      )}
      style={completed ? { backgroundColor: color } : undefined}
      aria-label={completed ? "Mark incomplete" : "Mark complete"}
    >
      {completed ? (
        <Check className="h-4 w-4" />
      ) : disabled ? null : (
        <X className="h-3 w-3 text-muted-foreground/60" />
      )}
    </Button>
  );
}
