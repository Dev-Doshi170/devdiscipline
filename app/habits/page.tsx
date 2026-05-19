"use client";

import { Edit2, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Habit } from "@/lib/points";
import { supabase } from "@/lib/supabase";

type HabitForm = {
  name: string;
  icon: string;
  color: string;
  weekly_target: number;
};

const emptyForm: HabitForm = {
  name: "",
  icon: "✅",
  color: "#6366f1",
  weekly_target: 7,
};

const weeklyTargetOptions = [1, 2, 3, 4, 5, 6, 7];

export default function HabitsPage() {
  const router = useRouter();
  const [userId, setUserId] = useState("");
  const [habits, setHabits] = useState<Habit[]>([]);
  const [form, setForm] = useState<HabitForm>(emptyForm);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadHabits() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/auth/login");
        return;
      }

      setUserId(user.id);
      const { data, error: habitsError } = await supabase
        .from("habits")
        .select("id,user_id,name,icon,color,weekly_target,created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true });

      if (habitsError) {
        setError(habitsError.message);
      } else {
        setHabits((data ?? []) as Habit[]);
      }

      setLoading(false);
    }

    loadHabits();
  }, [router]);

  function openCreateDialog() {
    setEditingHabit(null);
    setForm(emptyForm);
    setDialogOpen(true);
    setError("");
  }

  function openEditDialog(habit: Habit) {
    setEditingHabit(habit);
    setForm({
      name: habit.name,
      icon: habit.icon ?? "✅",
      color: habit.color ?? "#6366f1",
      weekly_target: habit.weekly_target ?? 7,
    });
    setDialogOpen(true);
    setError("");
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      user_id: userId,
      name: form.name.trim(),
      icon: form.icon.trim() || "✅",
      color: form.color,
      weekly_target: form.weekly_target,
    };

    const request = editingHabit
      ? supabase.from("habits").update(payload).eq("id", editingHabit.id)
      : supabase.from("habits").insert(payload);

    const { error: saveError } = await request;

    if (saveError) {
      setError(saveError.message);
      setSaving(false);
      return;
    }

    const { data, error: refreshError } = await supabase
      .from("habits")
      .select("id,user_id,name,icon,color,weekly_target,created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: true });

    if (refreshError) {
      setError(refreshError.message);
    } else {
      setHabits((data ?? []) as Habit[]);
      setDialogOpen(false);
    }

    setSaving(false);
  }

  async function handleDelete(habit: Habit) {
    const confirmed = window.confirm(
      `Delete "${habit.name}" and all of its logs? This cannot be undone.`,
    );

    if (!confirmed) return;

    const { error: deleteError } = await supabase
      .from("habits")
      .delete()
      .eq("id", habit.id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setHabits((currentHabits) =>
      currentHabits.filter((item) => item.id !== habit.id),
    );
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <p className="font-mono text-sm text-muted-foreground">Loading habits...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-sm uppercase tracking-[0.25em] text-primary">
            Habit Library
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">Your habits</h1>
          <p className="mt-2 text-muted-foreground">
            Create, customize, and manage the habits that appear on your dashboard.
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="h-4 w-4" />
          Add habit
        </Button>
      </div>

      {error && (
        <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {habits.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-4 p-10 text-center">
            <div className="text-4xl">🌱</div>
            <div>
              <h2 className="text-xl font-semibold">No habits yet</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Add your first habit to start building streaks.
              </p>
            </div>
            <Button onClick={openCreateDialog}>Create first habit</Button>
          </CardContent>
        </Card>
      ) : (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {habits.map((habit) => (
            <Card key={habit.id} className="overflow-hidden">
              <div
                className="h-2"
                style={{ backgroundColor: habit.color ?? "#6366f1" }}
              />
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <span className="text-3xl">{habit.icon ?? "✅"}</span>
                  <span>{habit.name}</span>
                </CardTitle>
                <CardDescription className="font-mono">
                  Weekly goal: {habit.weekly_target ?? 7}/7 days
                </CardDescription>
              </CardHeader>
              <CardContent className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openEditDialog(habit)}
                >
                  <Edit2 className="h-4 w-4" />
                  Edit
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDelete(habit)}
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </Button>
              </CardContent>
            </Card>
          ))}
        </section>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingHabit ? "Edit habit" : "Add habit"}</DialogTitle>
            <DialogDescription>
              Pick a name, emoji icon, color, and weekly goal for your habit grid.
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={handleSave}>
            <div className="space-y-2">
              <Label htmlFor="habit-name">Name</Label>
              <Input
                id="habit-name"
                value={form.name}
                onChange={(event) =>
                  setForm((currentForm) => ({
                    ...currentForm,
                    name: event.target.value,
                  }))
                }
                required
              />
            </div>
            <div className="grid grid-cols-[5rem_1fr] gap-4">
              <div className="space-y-2">
                <Label htmlFor="habit-icon">Icon</Label>
                <Input
                  id="habit-icon"
                  maxLength={4}
                  value={form.icon}
                  onChange={(event) =>
                    setForm((currentForm) => ({
                      ...currentForm,
                      icon: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="habit-color">Color</Label>
                <Input
                  id="habit-color"
                  type="color"
                  value={form.color}
                  onChange={(event) =>
                    setForm((currentForm) => ({
                      ...currentForm,
                      color: event.target.value,
                    }))
                  }
                  className="h-10 p-1"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Weekly goal</Label>
              <div className="grid grid-cols-7 gap-2" role="group" aria-label="Weekly goal days">
                {weeklyTargetOptions.map((target) => (
                  <Button
                    key={target}
                    type="button"
                    variant={form.weekly_target === target ? "default" : "outline"}
                    size="sm"
                    onClick={() =>
                      setForm((currentForm) => ({
                        ...currentForm,
                        weekly_target: target,
                      }))
                    }
                    aria-pressed={form.weekly_target === target}
                  >
                    {target}
                  </Button>
                ))}
              </div>
              <p className="text-sm text-muted-foreground">
                How many days per week? (7 = daily, 5 = weekdays, etc.)
              </p>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save habit"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}
