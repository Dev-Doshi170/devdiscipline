"use client";

import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import { CompletionChart } from "@/components/CompletionChart";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import { ConnectPartnerPrompt } from "@/components/ConnectPartnerPrompt";
import { ConsistencyHeatmap } from "@/components/ConsistencyHeatmap";
import { CouplePet } from "@/components/CouplePet";
import { CoupleXPBanner } from "@/components/CoupleXPBanner";
import { DateNightBanner } from "@/components/DateNightBanner";
import { DevAchievementBadge } from "@/components/DevAchievementBadge";
import { DisciplineScore } from "@/components/DisciplineScore";
import { FocusMode } from "@/components/FocusMode";
import { HabitGrid } from "@/components/HabitGrid";
import { MauliCompletionSticker } from "@/components/MauliCompletionSticker";
import { MoodCheckIn } from "@/components/MoodCheckIn";
import { MoodDisplay } from "@/components/MoodDisplay";
import { PointsChart } from "@/components/PointsChart";
import { PartnerNameBanner } from "@/components/PartnerNameBanner";
import { PresenceIndicator } from "@/components/PresenceIndicator";
import { RelationshipGarden } from "@/components/RelationshipGarden";
import { StreakBadge } from "@/components/StreakBadge";
import { StreakFreezeButton } from "@/components/StreakFreezeButton";
import { SyncBonusBanner } from "@/components/SyncBonusBanner";
import { TodoPanel } from "@/components/TodoPanel";
import { WeeklyLeaderboard } from "@/components/WeeklyLeaderboard";
import { Button } from "@/components/ui/button";
import { useUIMode } from "@/context/UIModeContext";
import {
  DATE_NIGHT_SUGGESTIONS,
  adjustCoupleXP,
  awardCoupleXP,
  fetchCoupleXP,
  getCoupleXPContributions,
  getWeekNumber,
  getWeeklyLeaderboard,
  type Couple,
  type CoupleXPContribution,
  type CoupleXP,
  type PartnerProfile,
} from "@/lib/coupleXP";
import {
  getCurrentCouple,
  getPartnerId,
  getPartnerProfile,
  updateLastActive,
  type CouplePetRecord,
  type MoodLog,
} from "@/lib/couples";
import { fireConfetti, playLevelUpChime } from "@/lib/celebrations";
import {
  addDays,
  buildPointsChartData,
  calculateDailyPoints,
  calculateMonthlyCompletion,
  formatDate,
  getCurrentAllHabitsStreak,
  getHabitWeeklyProgress,
  getWeekEnd,
  getMonthDates,
  getWeekStart,
  recalculateAndUpsertDailyPoints,
  type DailyPoints,
  type Habit,
  type HabitLog,
  type Todo,
} from "@/lib/points";
import { supabase } from "@/lib/supabase";
import { playAchievementUnlock, playMechanicalClick } from "@/lib/sound";
import { cn } from "@/lib/utils";

type ColoredCoupleXPContribution = CoupleXPContribution & {
  currentUserColor?: string | null;
  partnerColor?: string | null;
};

async function ensureMemoryMilestone(
  coupleId: string,
  milestoneType: string,
  title: string,
  description: string,
  milestoneDate: string,
) {
  const { data: existing, error: existingError } = await supabase
    .from("memory_timeline")
    .select("id")
    .eq("couple_id", coupleId)
    .eq("milestone_type", milestoneType)
    .eq("milestone_date", milestoneDate)
    .maybeSingle();

  if (existingError) throw existingError;
  if (existing) return;

  const { error: insertError } = await supabase.from("memory_timeline").insert({
    couple_id: coupleId,
    title,
    description,
    milestone_type: milestoneType,
    milestone_date: milestoneDate,
  });

  if (insertError) throw insertError;
}

export default function DashboardPage() {
  const router = useRouter();
  const { isDev, soundEnabled } = useUIMode();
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
  const [todos, setTodos] = useState<Todo[]>([]);
  const [couple, setCouple] = useState<Couple | null>(null);
  const [partner, setPartner] = useState<PartnerProfile | null>(null);
  const [coupleXP, setCoupleXP] = useState<CoupleXP | null>(null);
  const [coupleXPContributions, setCoupleXPContributions] =
    useState<ColoredCoupleXPContribution | null>(null);
  const [pet, setPet] = useState<CouplePetRecord | null>(null);
  const [moods, setMoods] = useState<MoodLog[]>([]);
  const [leaderboard, setLeaderboard] = useState<Array<{ userId: string; name: string; xp: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [togglingKey, setTogglingKey] = useState("");
  const [streakFreezeLoading, setStreakFreezeLoading] = useState(false);
  const [syncBonusVisible, setSyncBonusVisible] = useState(false);
  const [dateNightSuggestion, setDateNightSuggestion] = useState<string | null>(null);
  const [moodOpen, setMoodOpen] = useState(false);
  const [moodSaving, setMoodSaving] = useState(false);
  const [celebration, setCelebration] = useState("");
  const [devAchievement, setDevAchievement] = useState("");
  const [mauliStickerSeed, setMauliStickerSeed] = useState("");
  const [focusModeActive, setFocusModeActive] = useState(false);
  const [remainingFreezes, setRemainingFreezes] = useState(0);
  const [freezeDates, setFreezeDates] = useState<string[]>([]);
  const [partnerMissedYesterday, setPartnerMissedYesterday] = useState(false);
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
        { data: todosData, error: todosError },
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
            "id,user_id,log_date,base_points,streak_bonus,todo_points,total_points,current_streak",
          )
          .eq("user_id", activeUserId)
          .gte("log_date", monthStartDate)
          .lte("log_date", endDate),
        supabase
          .from("todos")
          .select(
            "id,user_id,title,description,type,completed,completed_at,due_date,created_at",
          )
          .eq("user_id", activeUserId)
          .order("created_at", { ascending: false }),
      ]);

      if (habitsError) throw habitsError;
      if (logsError) throw logsError;
      if (pointsError) throw pointsError;
      if (todosError) throw todosError;

      const nextHabits = (habitsData ?? []) as Habit[];
      const nextLogs = (logsData ?? []) as HabitLog[];
      const nextPoints = (pointsData ?? []) as DailyPoints[];
      const nextTodos = (todosData ?? []) as Todo[];

      setHabits(nextHabits);
      setLogs(nextLogs);
      setPoints(nextPoints);
      setTodos(nextTodos);

      const currentCouple = await getCurrentCouple(supabase, activeUserId);
      setCouple(currentCouple);

      if (!currentCouple) {
        setPartner(null);
        setCoupleXP(null);
        setCoupleXPContributions(null);
        setPet(null);
        setMoods([]);
        setLeaderboard([]);
        setFreezeDates([]);
        setDateNightSuggestion(null);
        return;
      }

      const partnerId = getPartnerId(currentCouple, activeUserId);
      const weekStart = getWeekStart(today);
      const weekEnd = getWeekEnd(today);
      const yesterday = addDays(today, -1);
      const monthStart = `${today.slice(0, 8)}01`;
      const [
        partnerProfile,
        nextCoupleXP,
        nextContributions,
        { data: currentProfile, error: currentProfileError },
        { data: petData, error: petError },
        { data: moodData, error: moodError },
        leaderboardTotals,
        { data: freezeData, error: freezeError },
        { data: savedFreezeData, error: savedFreezeError },
        { data: partnerHabits, error: partnerHabitsError },
        { data: partnerLogs, error: partnerLogsError },
      ] = await Promise.all([
        getPartnerProfile(supabase, currentCouple, activeUserId),
        fetchCoupleXP(supabase, currentCouple.id),
        getCoupleXPContributions(supabase, currentCouple, activeUserId),
        supabase
          .from("profiles")
          .select("id,xp_color")
          .eq("id", activeUserId)
          .single(),
        supabase
          .from("couple_pet")
          .select("id,couple_id,pet_type,pet_name,health,last_fed,updated_at")
          .eq("couple_id", currentCouple.id)
          .maybeSingle(),
        supabase
          .from("mood_logs")
          .select("id,user_id,couple_id,mood,energy,log_date,created_at")
          .eq("couple_id", currentCouple.id)
          .eq("log_date", today),
        getWeeklyLeaderboard(supabase, currentCouple, weekStart, weekEnd),
        supabase
          .from("streak_freezes")
          .select("id")
          .eq("couple_id", currentCouple.id)
          .gte("freeze_date", monthStart)
          .lte("freeze_date", today),
        supabase
          .from("streak_freezes")
          .select("freeze_date")
          .eq("saved_user", activeUserId)
          .lte("freeze_date", today),
        supabase
          .from("habits")
          .select("id,user_id,name,icon,color,weekly_target,created_at")
          .eq("user_id", partnerId),
        supabase
          .from("habit_logs")
          .select("id,user_id,habit_id,log_date,completed,created_at")
          .eq("user_id", partnerId)
          .gte("log_date", weekStart)
          .lte("log_date", today),
      ]);

      if (currentProfileError) throw currentProfileError;
      if (petError) throw petError;
      if (moodError) throw moodError;
      if (freezeError) throw freezeError;
      if (savedFreezeError) throw savedFreezeError;
      if (partnerHabitsError) throw partnerHabitsError;
      if (partnerLogsError) throw partnerLogsError;

      setPartner(partnerProfile);
      setCoupleXP(nextCoupleXP);
      setCoupleXPContributions({
        ...nextContributions,
        currentUserColor: (currentProfile as { xp_color: string | null } | null)?.xp_color,
        partnerColor: partnerProfile?.xp_color,
      });
      setPet(petData as CouplePetRecord | null);
      setMoods((moodData ?? []) as MoodLog[]);
      const savedFreezeDates = ((savedFreezeData ?? []) as Array<{ freeze_date: string }>).map(
        (freeze) => freeze.freeze_date,
      );
      setRemainingFreezes(Math.max(0, 2 - (freezeData?.length ?? 0)));
      setFreezeDates(savedFreezeDates);
      setLeaderboard([
        {
          userId: activeUserId,
          name: "You",
          xp: leaderboardTotals[activeUserId] ?? 0,
        },
        {
          userId: partnerId,
          name: partnerProfile?.username ?? "Partner",
          xp: leaderboardTotals[partnerId] ?? 0,
        },
      ]);

      const partnerHabitRows = (partnerHabits ?? []) as Habit[];
      const partnerLogRows = (partnerLogs ?? []) as HabitLog[];
      const partnerMissed =
        partnerHabitRows.length > 0 &&
        !partnerHabitRows.some((habit) =>
          partnerLogRows.some(
            (log) =>
              log.habit_id === habit.id &&
              log.log_date === yesterday &&
              log.completed === true,
          ),
        );
      setPartnerMissedYesterday(partnerMissed);

      if (new Date(`${today}T00:00:00`).getDay() === 0) {
        const userWeeklyComplete =
          nextHabits.length > 0 &&
          nextHabits.every((habit) =>
            getHabitWeeklyProgress(habit, nextLogs, today).isComplete,
          );
        const partnerWeeklyComplete =
          partnerHabitRows.length > 0 &&
          partnerHabitRows.every((habit) =>
            getHabitWeeklyProgress(habit, partnerLogRows, today).isComplete,
          );

        if (userWeeklyComplete && partnerWeeklyComplete) {
          const suggestion =
            DATE_NIGHT_SUGGESTIONS[getWeekNumber(today) % DATE_NIGHT_SUGGESTIONS.length];
          setDateNightSuggestion(suggestion);
          await ensureMemoryMilestone(
            currentCouple.id,
            "weekly_goal_completed",
            "Weekly Goal Completed",
            suggestion,
            today,
          );
        } else {
          setDateNightSuggestion(null);
        }
      } else {
        setDateNightSuggestion(null);
      }

      const streakForMilestone = getCurrentAllHabitsStreak(
        nextHabits,
        nextLogs,
        today,
        savedFreezeDates,
      );
      if (streakForMilestone === 7 || streakForMilestone === 30) {
        await ensureMemoryMilestone(
          currentCouple.id,
          `${streakForMilestone}_day_streak`,
          `${streakForMilestone} day streak reached`,
          "You protected a meaningful streak together.",
          today,
        );
      }

      const hour = new Date().getHours();
      const currentUserMood = ((moodData ?? []) as MoodLog[]).some(
        (mood) => mood.user_id === activeUserId,
      );
      setMoodOpen(hour >= 20 && !currentUserMood);
    },
    [monthDates, today],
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
        await updateLastActive(supabase, user.id);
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

  useEffect(() => {
    if (!userId) return;

    const interval = window.setInterval(async () => {
      try {
        await updateLastActive(supabase, userId);
        const currentCouple = couple ?? (await getCurrentCouple(supabase, userId));
        if (currentCouple) {
          setPartner(await getPartnerProfile(supabase, currentCouple, userId));
        }
      } catch {
        // Presence polling should not interrupt dashboard use.
      }
    }, 60000);

    return () => window.clearInterval(interval);
  }, [couple, userId]);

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
    const nextCompleted = existingLog ? !existingLog.completed : true;
    try {
      // Fetch the current daily points directly from the database to avoid
      // stale React state when habits are toggled in quick succession.
      const { data: freshPoint } = await supabase
        .from("daily_points")
        .select("total_points")
        .eq("user_id", userId)
        .eq("log_date", date)
        .maybeSingle();
      const beforePoints = (freshPoint as { total_points: number } | null)?.total_points ?? 0;
      if (existingLog?.id) {
        const { error: updateError } = await supabase
          .from("habit_logs")
          .update({ completed: nextCompleted })
          .eq("id", existingLog.id);

        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase.from("habit_logs").insert({
          user_id: userId,
          habit_id: habit.id,
          log_date: date,
          completed: nextCompleted,
        });

        if (insertError) throw insertError;
      }

      const affectedDates = monthDates.filter(
        (monthDate) => monthDate >= date && monthDate <= today,
      );

      const recalculated = await Promise.all(
        affectedDates.map((affectedDate) =>
          recalculateAndUpsertDailyPoints(supabase, userId, affectedDate),
        ),
      );
      await updateLastActive(supabase, userId);

      if (nextCompleted && date === today) {
        if (isDev && soundEnabled) playMechanicalClick();
        if (isDev) {
          setDevAchievement(
            `${habit.name.toUpperCase().replaceAll(" ", "_")} — +10 XP EARNED`,
          );
          setTimeout(() => setDevAchievement(""), 1800);
        } else {
          setMauliStickerSeed(key);
          setTimeout(() => setMauliStickerSeed(""), 1500);
        }
      }

      if (couple && date === today) {
        const todayPointsAfter =
          recalculated.find((point) => point.log_date === today)?.total_points ?? beforePoints;
        const xpDelta = todayPointsAfter - beforePoints;

        if (xpDelta !== 0) {
          const result = await adjustCoupleXP({
            client: supabase,
            coupleId: couple.id,
            userId,
            xpDelta,
            reason: "habit_points",
            logDate: today,
          });
          setCoupleXP(result.xp);

          if (xpDelta > 0 && result.leveledUp) {
            fireConfetti();
            playLevelUpChime();
            if (isDev && soundEnabled) playAchievementUnlock();
            await ensureMemoryMilestone(
              couple.id,
              `couple_level_${result.xp.level}`,
              `Couple level ${result.xp.level} reached`,
              "Your shared XP unlocked a new couple level.",
              today,
            );
            setCelebration("Couple level up!");
            setTimeout(() => setCelebration(""), 1800);
          }
        }

        await checkSyncBonus(couple);
        await updatePetHealth(couple);
      }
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

  async function handleTodoPointsChanged(pointsDelta: number, logDate: string) {
    if (!couple || pointsDelta === 0) return;

    const result = await adjustCoupleXP({
      client: supabase,
      coupleId: couple.id,
      userId,
      xpDelta: pointsDelta,
      reason: "todo_points",
      logDate,
    });
    setCoupleXP(result.xp);
    await fetchDashboard(userId);
  }

  async function checkSyncBonus(activeCouple: Couple) {
    const partnerId = getPartnerId(activeCouple, userId);
    const [{ data: allHabits }, { data: todayLogs }] = await Promise.all([
      supabase
        .from("habits")
        .select("id,user_id,name,icon,color,weekly_target,created_at")
        .in("user_id", [userId, partnerId]),
      supabase
        .from("habit_logs")
        .select("id,user_id,habit_id,log_date,completed,created_at")
        .in("user_id", [userId, partnerId])
        .eq("log_date", today),
    ]);
    const habitRows = (allHabits ?? []) as Habit[];
    const logRows = (todayLogs ?? []) as HabitLog[];
    const bothComplete = [userId, partnerId].every((id) => {
      const userHabits = habitRows.filter((habit) => habit.user_id === id);
      return (
        userHabits.length > 0 &&
        userHabits.every((habit) =>
          logRows.some((log) => log.habit_id === habit.id && log.completed === true),
        )
      );
    });

    if (!bothComplete) return;

    const result = await awardCoupleXP({
      client: supabase,
      coupleId: activeCouple.id,
      userId,
      xp: 100,
      reason: "sync_bonus",
      logDate: today,
      oncePerDay: true,
    });

    if (result.awarded) {
      fireConfetti();
      setSyncBonusVisible(true);
      setCoupleXP(result.xp);
    }
  }

  async function updatePetHealth(activeCouple: Couple) {
    if (!pet) return;
    const partnerId = getPartnerId(activeCouple, userId);
    const [{ data: allHabits }, { data: todayLogs }] = await Promise.all([
      supabase
        .from("habits")
        .select("id,user_id,name,icon,color,weekly_target,created_at")
        .in("user_id", [userId, partnerId]),
      supabase
        .from("habit_logs")
        .select("id,user_id,habit_id,log_date,completed,created_at")
        .in("user_id", [userId, partnerId])
        .eq("log_date", today),
    ]);
    const habitRows = (allHabits ?? []) as Habit[];
    const logRows = (todayLogs ?? []) as HabitLog[];
    const completions = [userId, partnerId].filter((id) => {
      const userHabits = habitRows.filter((habit) => habit.user_id === id);

      return (
        userHabits.length > 0 &&
        userHabits.every((habit) =>
          logRows.some((log) => log.habit_id === habit.id && log.completed === true),
        )
      );
    }).length;
    const healthDelta = completions === 2 ? 10 : completions === 1 ? 2 : -15;
    const nextHealth = Math.max(0, Math.min(100, pet.health + healthDelta));
    await supabase
      .from("couple_pet")
      .update({
        health: nextHealth,
        last_fed: today,
        updated_at: new Date().toISOString(),
      })
      .eq("couple_id", activeCouple.id);
  }

  async function saveMood(mood: string, energy: number) {
    if (!couple) return;
    setMoodSaving(true);
    setError("");

    const { error: moodError } = await supabase.from("mood_logs").insert({
      user_id: userId,
      couple_id: couple.id,
      mood,
      energy,
      log_date: today,
    });

    if (moodError) setError(moodError.message);
    else {
      setMoodOpen(false);
      await fetchDashboard(userId);
    }

    setMoodSaving(false);
  }

  async function useStreakFreeze() {
    if (!couple || !partner) return;
    setStreakFreezeLoading(true);
    const { error: freezeError } = await supabase.from("streak_freezes").insert({
      couple_id: couple.id,
      used_by: userId,
      saved_user: partner.id,
      freeze_date: addDays(today, -1),
    });

    if (freezeError) setError(freezeError.message);
    else {
      setCelebration(`❤️ You used a Streak Save for ${partner.username ?? "your partner"}`);
      setTimeout(() => setCelebration(""), 1800);
      await fetchDashboard(userId);
    }

    setStreakFreezeLoading(false);
  }

  const todaySummary = calculateDailyPoints({
    habits,
    logs,
    date: today,
    completedTodosForDate: todos.filter(
      (todo) => todo.completed && todo.completed_at?.slice(0, 10) === today,
    ),
  });
  const currentStreak = getCurrentAllHabitsStreak(habits, logs, today, freezeDates);
  const pointsChartData = buildPointsChartData(points, chartDates);
  const completionChartData = calculateMonthlyCompletion(
    habits,
    logs,
    chartDates,
  );
  const partnerDisplayName = partner?.username?.trim() || "your partner";

  if (loading) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <p
          className={cn(
            "inline-block text-sm text-muted-foreground",
            isDev ? "font-mono" : "mode-card px-4 py-3 font-sans",
          )}
        >
          {isDev ? "Loading dashboard..." : "Preparing your soft little dashboard..."}
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <CelebrationOverlay message={celebration} />
      {isDev && <DevAchievementBadge message={devAchievement} />}
      {!isDev && <MauliCompletionSticker seed={mauliStickerSeed} />}
      {isDev && (
        <FocusMode
          active={focusModeActive}
          habits={habits}
          logs={logs}
          today={today}
          streak={currentStreak}
          togglingKey={togglingKey}
          onToggle={handleToggle}
          onClose={() => setFocusModeActive(false)}
        />
      )}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-sm uppercase tracking-[0.25em] text-primary">
            {isDev ? "DASHBOARD_SYS" : "MAULI MODE"}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            {isDev
              ? "Monthly habit grid".toUpperCase().replaceAll(" ", "_")
              : "A softer day together"}
          </h1>
          <p className="mt-2 text-muted-foreground">
            {isDev
              ? "Mark habits through today, earn streak bonuses, and review your progress."
              : "Track tiny wins, care for your bond, and let today feel a little lighter."}
          </p>
          {couple && (
            <p className="mt-2 text-sm font-medium text-primary">
              {isDev
                ? `PARTNER: ${partnerDisplayName.toUpperCase().replaceAll(" ", "_")}`
                : `With ${partnerDisplayName}`}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {isDev && (
            <Button variant="secondary" onClick={() => setFocusModeActive(true)}>
              FOCUS_MODE
            </Button>
          )}
          <Button variant="outline" onClick={refresh} disabled={refreshing}>
            <RefreshCw className="h-4 w-4" />
            {refreshing ? "Refreshing..." : isDev ? "Refresh" : "Refresh softly"}
          </Button>
        </div>
      </div>
      <PresenceIndicator partner={partner} />

      {error && (
        <p className="rounded-[var(--radius)] border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <StreakBadge
        streak={currentStreak}
        todayPoints={todaySummary.total_points}
      />

      {isDev && (
        <section className="grid gap-6 lg:grid-cols-2">
          <DisciplineScore habits={habits} logs={logs} today={today} />
          <ConsistencyHeatmap habits={habits} logs={logs} today={today} />
        </section>
      )}
      {!isDev && couple && <RelationshipGarden xp={coupleXP} />}

      {couple ? (
        <>
          <CoupleXPBanner
            xp={coupleXP}
            contributions={coupleXPContributions}
            pulse={Boolean(celebration)}
          />
          <PartnerNameBanner partnerName={partner?.username} />
          <SyncBonusBanner visible={syncBonusVisible} />
          <DateNightBanner suggestion={dateNightSuggestion} />
          <MoodDisplay moods={moods} />
          {partnerMissedYesterday && (
            <StreakFreezeButton
              remaining={remainingFreezes}
              partnerName={partner?.username ?? "Partner"}
              loading={streakFreezeLoading}
              onUse={useStreakFreeze}
            />
          )}
        </>
      ) : (
        <ConnectPartnerPrompt message="Connect with your partner to unlock couple XP, rewards, quests, pet, mood, and memory features." />
      )}

      <section className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(20rem,2fr)]">
        <div className="min-w-0">
          <HabitGrid
            habits={habits}
            logs={logs}
            dates={monthDates}
            today={today}
            togglingKey={togglingKey}
            onToggle={handleToggle}
          />
        </div>
        <TodoPanel
          userId={userId}
          todos={todos}
          today={today}
          onTodosChanged={() => fetchDashboard(userId)}
          onTodoPointsChanged={handleTodoPointsChanged}
          onError={setError}
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <PointsChart data={pointsChartData} />
        <CompletionChart data={completionChartData} />
      </section>

      {couple && (
        <section className="grid gap-6 lg:grid-cols-2">
          <WeeklyLeaderboard
            entries={leaderboard}
            isSunday={new Date(`${today}T00:00:00`).getDay() === 0}
          />
          <CouplePet pet={pet} saving={false} onRename={async () => undefined} />
        </section>
      )}

      <MoodCheckIn
        open={moodOpen}
        saving={moodSaving}
        onOpenChange={setMoodOpen}
        onSave={saveMood}
      />
    </main>
  );
}
