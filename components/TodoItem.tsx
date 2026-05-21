"use client";

import { Trash2 } from "lucide-react";

import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { useUIMode } from "@/context/UIModeContext";
import type { Todo } from "@/lib/points";
import { cn } from "@/lib/utils";

type TodoItemProps = {
  todo: Todo;
  overdue: boolean;
  loading: boolean;
  onToggle: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
};

export function TodoItem({
  todo,
  overdue,
  loading,
  onToggle,
  onDelete,
}: TodoItemProps) {
  const { isDev } = useUIMode();

  return (
    <div
      className={cn(
        "group flex items-start gap-3 border border-border bg-background/60 p-3 transition-colors",
        isDev ? "rounded-none font-mono" : "rounded-2xl",
        todo.completed && "opacity-50",
        overdue &&
          (isDev
            ? "border-red-900 bg-red-950 text-red-100"
            : "border-destructive/40 bg-destructive/10 text-foreground"),
      )}
    >
      <Checkbox
        checked={todo.completed}
        disabled={loading}
        onCheckedChange={() => onToggle(todo)}
        aria-label={todo.completed ? "Mark todo incomplete" : "Mark todo complete"}
        className="mt-1"
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p
            className={cn(
              "truncate text-sm font-medium",
              isDev && "uppercase tracking-widest",
              todo.completed && "line-through",
            )}
          >
            {isDev ? todo.title.replaceAll(" ", "_") : todo.title}
          </p>
          {overdue && (
            <span
              className={cn(
                "rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
                isDev
                  ? "border-red-800 bg-red-900/60 text-red-200"
                  : "border-destructive/40 bg-white/80 text-destructive",
              )}
            >
              Overdue
            </span>
          )}
        </div>
        {todo.description && (
          <p
            className={cn(
              "mt-1 text-xs text-muted-foreground",
              overdue && (isDev ? "text-red-200/80" : "text-foreground/80"),
              todo.completed && "line-through",
            )}
          >
            {todo.description}
          </p>
        )}
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        disabled={loading}
        onClick={() => onDelete(todo)}
        className="h-8 w-8 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
        aria-label="Delete todo"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}
