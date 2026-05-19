"use client";

import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import { CompletionChart } from "@/components/CompletionChart";
import { HabitGrid } from "@/components/HabitGrid";
import { PointsChart } from "@/components/PointsChart";
import { StreakBadge } from "@/components/StreakBadge";
import { Button } from "@/components/ui/button";
import {
  buildPointsChartData,
  calculateDailyPoints,
  calculateMonthlyCompletion,
  formatDate,
  getCurrentAllHabitsStreak,
  getMonthDates,
  getWeekStart,
  recalculateAndUpsertDailyPoints,
  type DailyPoints,
  type Habit,
  type HabitLog,
} from "@/lib/points";
import { supabase } from "@/lib/supabase";

export default function DashboardPage() {
  const router = useRouter();
  const today = formatDate(new Date());
  const monthDates = useMemo(() => getMonthDates(new Date()), []);
  const chartDates = useMemo(
    () => monthDates.filter((date) => date <= today),
    [monthDates, today],
  );
  const [userId, setUserId] = useState("");
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [points, setPoints] = useState<DailyPoints[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [togglingKey, setTogglingKey] = useState("");
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(
    async (activeUserId: string) => {
      const monthStartDate = monthDates[0];
      const logsStartDate = getWeekStart(monthStartDate);
      const endDate = monthDates[monthDates.length - 1];

      const [
        { data: habitsData, error: habitsError },
        { data: logsData, error: logsError },
        { data: pointsData, error: pointsError },
      ] = await Promise.all([
        supabase
          .from("habits")
          .select("id,user_id,name,icon,color,weekly_target,created_at")
          .eq("user_id", activeUserId)
          .order("created_at", { ascending: true }),
        supabase
          .from("habit_logs")
          .select("id,user_id,habit_id,log_date,completed,created_at")
          .eq("user_id", activeUserId)
          .gte("log_date", logsStartDate)
          .lte("log_date", endDate),
        supabase
          .from("daily_points")
          .select(
            "id,user_id,log_date,base_points,streak_bonus,total_points,current_streak",
          )
          .eq("user_id", activeUserId)
          .gte("log_date", monthStartDate)
          .lte("log_date", endDate),
      ]);

      if (habitsError) throw habitsError;
      if (logsError) throw logsError;
      if (pointsError) throw pointsError;

      setHabits((habitsData ?? []) as Habit[]);
      setLogs((logsData ?? []) as HabitLog[]);
      setPoints((pointsData ?? []) as DailyPoints[]);
    },
    [monthDates],
  );

  useEffect(() => {
    async function initializeDashboard() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/auth/login");
        return;
      }

      setUserId(user.id);

      try {
        await fetchDashboard(user.id);
      } catch (dashboardError) {
        setError(
          dashboardError instanceof Error
            ? dashboardError.message
            : "Unable to load dashboard.",
        );
      } finally {
        setLoading(false);
      }
    }

    initializeDashboard();
  }, [fetchDashboard, router]);

  async function refresh() {
    if (!userId) return;

    setRefreshing(true);
    setError("");

    try {
      await fetchDashboard(userId);
    } catch (refreshError) {
      setError(
        refreshError instanceof Error
          ? refreshError.message
          : "Unable to refresh dashboard.",
      );
    } finally {
      setRefreshing(false);
    }
  }

  async function handleToggle(habit: Habit, date: string) {
    if (!userId || date > today) return;

    const key = `${habit.id}-${date}`;
    setTogglingKey(key);
    setError("");

    const existingLog = logs.find(
      (log) => log.habit_id === habit.id && log.log_date === date,
    );

    try {
      if (existingLog?.id) {
        const { error: updateError } = await supabase
          .from("habit_logs")
          .update({ completed: !existingLog.completed })
          .eq("id", existingLog.id);

        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase.from("habit_logs").insert({
          user_id: userId,
          habit_id: habit.id,
          log_date: date,
          completed: true,
        });

        if (insertError) throw insertError;
      }

      const affectedDates = monthDates.filter(
        (monthDate) => monthDate >= date && monthDate <= today,
      );

      await Promise.all(
        affectedDates.map((affectedDate) =>
          recalculateAndUpsertDailyPoints(supabase, userId, affectedDate),
        ),
      );
      await fetchDashboard(userId);
    } catch (toggleError) {
      setError(
        toggleError instanceof Error
          ? toggleError.message
          : "Unable to update habit log.",
      );
    } finally {
      setTogglingKey("");
    }
  }

  const todaySummary = calculateDailyPoints({
    habits,
    logs,
    date: today,
  });
  const currentStreak = getCurrentAllHabitsStreak(habits, logs, today);
  const pointsChartData = buildPointsChartData(points, chartDates);
  const completionChartData = calculateMonthlyCompletion(
    habits,
    logs,
    chartDates,
  );

  if (loading) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <p className="font-mono text-sm text-muted-foreground">
          Loading dashboard...
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-sm uppercase tracking-[0.25em] text-primary">
            Dashboard
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            Monthly habit grid
          </h1>
          <p className="mt-2 text-muted-foreground">
            Mark habits through today, earn streak bonuses, and review your
            progress.
          </p>
        </div>
        <Button variant="outline" onClick={refresh} disabled={refreshing}>
          <RefreshCw className="h-4 w-4" />
          {refreshing ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      {error && (
        <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <StreakBadge
        streak={currentStreak}
        todayPoints={todaySummary.total_points}
      />

      <HabitGrid
        habits={habits}
        logs={logs}
        dates={monthDates}
        today={today}
        togglingKey={togglingKey}
        onToggle={handleToggle}
      />

      <section className="grid gap-6 lg:grid-cols-2">
        <PointsChart data={pointsChartData} />
        <CompletionChart data={completionChartData} />
      </section>
    </main>
  );
}
