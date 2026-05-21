"use client";

import { ChevronDown, Plus } from "lucide-react";
import { useMemo, useState } from "react";

import { AddTodoModal } from "@/components/AddTodoModal";
import { TodoItem } from "@/components/TodoItem";
import { Button } from "@/components/ui/button";
import { useUIMode } from "@/context/UIModeContext";
import {
  getTodoDueDate,
  recalculateAndUpsertDailyPoints,
  type Todo,
  type TodoType,
} from "@/lib/points";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

type TodoPanelProps = {
  userId: string;
  todos: Todo[];
  today: string;
  onTodosChanged: () => Promise<void>;
  onTodoPointsChanged?: (pointsDelta: number, logDate: string) => Promise<void>;
  onError: (message: string) => void;
};

type SectionConfig = {
  type: TodoType;
  devTitle: string;
  mauliTitle: string;
  devAccentClass: string;
  mauliAccentClass: string;
};

const sections: SectionConfig[] = [
  {
    type: "today",
    devTitle: "TODAY",
    mauliTitle: "Today",
    devAccentClass: "border-blue-500 text-blue-400",
    mauliAccentClass: "border-[#FFB6C1] text-[#d65f83]",
  },
  {
    type: "week",
    devTitle: "THIS WEEK",
    mauliTitle: "This Week",
    devAccentClass: "border-purple-500 text-purple-400",
    mauliAccentClass: "border-[#E8D9FF] text-[#8f6fd8]",
  },
  {
    type: "month",
    devTitle: "THIS MONTH",
    mauliTitle: "This Month",
    devAccentClass: "border-orange-500 text-orange-400",
    mauliAccentClass: "border-[#B8E6C1] text-[#5f9f6b]",
  },
];

const todoPointsByType: Record<TodoType, number> = {
  today: 15,
  week: 30,
  month: 50,
};

function isOverdue(todo: Todo, today: string) {
  return !todo.completed && todo.due_date < today;
}

export function TodoPanel({
  userId,
  todos,
  today,
  onTodosChanged,
  onTodoPointsChanged,
  onError,
}: TodoPanelProps) {
  const { isDev } = useUIMode();
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTodoId, setActiveTodoId] = useState("");
  const [openSections, setOpenSections] = useState<Record<TodoType, boolean>>({
    today: true,
    week: true,
    month: true,
  });
  const referenceDate = useMemo(() => new Date(`${today}T00:00:00`), [today]);

  async function createTodo(todo: {
    title: string;
    description: string | null;
    type: TodoType;
  }) {
    setSaving(true);
    onError("");

    try {
      const { error } = await supabase.from("todos").insert({
        user_id: userId,
        title: todo.title,
        description: todo.description,
        type: todo.type,
        due_date: getTodoDueDate(todo.type, referenceDate),
      });

      if (error) throw error;

      setModalOpen(false);
      await onTodosChanged();
      return true;
    } catch (createError) {
      onError(
        createError instanceof Error
          ? createError.message
          : "Unable to create todo.",
      );
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function toggleTodo(todo: Todo) {
    const nextCompleted = !todo.completed;
    const pointsDate = nextCompleted
      ? today
      : todo.completed_at?.slice(0, 10) ?? today;

    setActiveTodoId(todo.id);
    onError("");

    try {
      const { error } = await supabase
        .from("todos")
        .update({
          completed: nextCompleted,
          completed_at: nextCompleted ? new Date().toISOString() : null,
        })
        .eq("id", todo.id);

      if (error) throw error;

      await recalculateAndUpsertDailyPoints(supabase, userId, pointsDate);
      await onTodoPointsChanged?.(nextCompleted ? 10 : -10, pointsDate);
      await onTodosChanged();
    } catch (toggleError) {
      onError(
        toggleError instanceof Error
          ? toggleError.message
          : "Unable to update todo.",
      );
    } finally {
      setActiveTodoId("");
    }
  }

  async function deleteTodo(todo: Todo) {
    const pointsDate = todo.completed
      ? todo.completed_at?.slice(0, 10) ?? today
      : null;

    setActiveTodoId(todo.id);
    onError("");

    try {
      const { error } = await supabase.from("todos").delete().eq("id", todo.id);

      if (error) throw error;

      if (pointsDate) {
        await recalculateAndUpsertDailyPoints(supabase, userId, pointsDate);
      }

      await onTodosChanged();
    } catch (deleteError) {
      onError(
        deleteError instanceof Error
          ? deleteError.message
          : "Unable to delete todo.",
      );
    } finally {
      setActiveTodoId("");
    }
  }

  return (
    <aside className="mode-card p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="mode-label text-xs text-primary">
            {isDev ? "TASK_QUEUE" : "To-Do"}
          </p>
          <h2 className="mt-1 text-xl font-semibold">{isDev ? "TASKS.EXE" : "Tasks"}</h2>
        </div>
        <Button size="sm" onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Todo
        </Button>
      </div>

      <div className="mt-5 space-y-4">
        {sections.map((section) => {
          const dueDate = getTodoDueDate(section.type, referenceDate);
          const sectionTodos = todos.filter(
            (todo) =>
              todo.type === section.type &&
              (todo.due_date === dueDate || isOverdue(todo, today)),
          );
          const pendingCount = sectionTodos.filter((todo) => !todo.completed).length;
          const isOpen = openSections[section.type];
          const sectionTitle = isDev ? section.devTitle : section.mauliTitle;
          const sectionContentId = `todo-section-${section.type}`;

          return (
            <section
              key={section.type}
              className={cn(
                "border border-border bg-background/30",
                isDev ? "rounded-none" : "rounded-2xl",
              )}
            >
              <button
                type="button"
                onClick={() =>
                  setOpenSections((currentSections) => ({
                    ...currentSections,
                    [section.type]: !currentSections[section.type],
                  }))
                }
                aria-expanded={isOpen}
                aria-controls={sectionContentId}
                className={cn(
                  "flex w-full items-center justify-between border-l-4 px-3 py-3 text-left text-sm font-bold",
                  isDev ? "font-mono uppercase tracking-widest" : "font-sans normal-case tracking-normal",
                  isDev ? section.devAccentClass : section.mauliAccentClass,
                )}
              >
                <span>
                  {sectionTitle} ({pendingCount})
                </span>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 transition-transform",
                    !isOpen && "-rotate-90",
                  )}
                />
              </button>

              {isOpen && (
                <div id={sectionContentId} className="space-y-2 p-3 pt-0">
                  {sectionTodos.length > 0 ? (
                    sectionTodos.map((todo) => (
                      <TodoItem
                        key={todo.id}
                        todo={todo}
                        overdue={isOverdue(todo, today)}
                        loading={activeTodoId === todo.id}
                        onToggle={toggleTodo}
                        onDelete={deleteTodo}
                      />
                    ))
                  ) : (
                    <p className="rounded-lg border border-dashed border-border px-3 py-4 text-center text-sm text-muted-foreground">
                      {isDev ? "No todos here yet." : "Nothing waiting here. Soft little win."}
                    </p>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>

      <AddTodoModal
        open={modalOpen}
        saving={saving}
        onOpenChange={setModalOpen}
        onCreate={createTodo}
      />
    </aside>
  );
}
