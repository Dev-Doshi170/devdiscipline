import type { SupabaseClient } from "@supabase/supabase-js";

export type Habit = {
  id: string;
  user_id: string;
  name: string;
  icon: string | null;
  color: string | null;
  weekly_target: number;
  created_at?: string;
};

export type HabitLog = {
  id?: string;
  user_id?: string;
  habit_id: string;
  log_date: string;
  completed: boolean | null;
  created_at?: string;
};

export type DailyPoints = {
  id?: string;
  user_id: string;
  log_date: string;
  base_points: number;
  streak_bonus: number;
  todo_points: number;
  total_points: number;
  current_streak: number;
};

export type DailyPointSummary = Pick<
  DailyPoints,
  | "base_points"
  | "streak_bonus"
  | "todo_points"
  | "total_points"
  | "current_streak"
>;

export type TodoType = "today" | "week" | "month";

export type Todo = {
  id: string;
  user_id: string;
  title: string;
  description?: string | null;
  type: TodoType;
  completed: boolean;
  completed_at?: string | null;
  due_date: string;
  created_at: string;
};

type RewardRedemptionRow = {
  reward_id: string;
};

type RewardCostRow = {
  id: string;
  cost_points: number;
};

export type ChartPoint = {
  date: string;
  day: number;
  total_points: number;
};

export type CompletionPoint = {
  date: string;
  day: number;
  completion: number;
};

const BASE_POINTS = 10;
const DEFAULT_WEEKLY_TARGET = 7;
const TODO_POINTS_BY_TYPE: Record<TodoType, number> = {
  today: 15,
  week: 30,
  month: 50,
};

export function formatDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function addDays(date: string, amount: number) {
  const [year, month, day] = date.split("-").map(Number);
  const nextDate = new Date(year, month - 1, day);
  nextDate.setDate(nextDate.getDate() + amount);

  return formatDate(nextDate);
}

function parseLocalDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);

  return new Date(year, month - 1, day);
}

export function getWeekStart(date: string) {
  const cursor = parseLocalDate(date);
  const day = cursor.getDay();
  const daysSinceMonday = day === 0 ? 6 : day - 1;
  cursor.setDate(cursor.getDate() - daysSinceMonday);

  return formatDate(cursor);
}

export function getWeekEnd(date: string) {
  return addDays(getWeekStart(date), 6);
}

export function getTodoDueDate(type: TodoType, referenceDate = new Date()) {
  if (type === "today") return formatDate(referenceDate);

  if (type === "week") {
    return getWeekEnd(formatDate(referenceDate));
  }

  return formatDate(
    new Date(referenceDate.getFullYear(), referenceDate.getMonth() + 1, 0),
  );
}

function getWeeklyTarget(habit: Habit) {
  return habit.weekly_target ?? DEFAULT_WEEKLY_TARGET;
}

export function getMonthDates(referenceDate = new Date()) {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  return Array.from({ length: daysInMonth }, (_, index) =>
    formatDate(new Date(year, month, index + 1)),
  );
}

export function getStreakBonus(streak: number) {
  if (streak >= 30) return 60;
  if (streak >= 14) return 30;
  if (streak >= 7) return 15;
  if (streak >= 3) return 5;

  return 0;
}

export function hasCompletedHabitOnDate(
  habitId: string,
  logs: HabitLog[],
  date: string,
  freezeDates: string[] = [],
) {
  if (freezeDates.includes(date)) return true;

  return logs.some(
    (log) =>
      log.habit_id === habitId &&
      log.log_date === date &&
      log.completed === true,
  );
}

export function areAllHabitsCompletedOnDate(
  habits: Habit[],
  logs: HabitLog[],
  date: string,
) {
  return (
    habits.length > 0 &&
    habits.every((habit) => hasCompletedHabitOnDate(habit.id, logs, date))
  );
}

export function getHabitWeeklyProgress(
  habit: Habit,
  logs: HabitLog[],
  date: string,
) {
  const weekStart = getWeekStart(date);
  const target = getWeeklyTarget(habit);
  const completed = logs.filter(
    (log) =>
      log.habit_id === habit.id &&
      log.completed === true &&
      log.log_date >= weekStart &&
      log.log_date <= date,
  ).length;

  return {
    completed: Math.min(completed, target),
    target,
    isComplete: completed >= target,
  };
}

export function getHabitStreak(
  habit: Habit | string,
  logs: HabitLog[],
  date: string,
  freezeDates: string[] = [],
) {
  const habitId = typeof habit === "string" ? habit : habit.id;
  const weeklyTarget =
    typeof habit === "string" ? DEFAULT_WEEKLY_TARGET : getWeeklyTarget(habit);

  if (weeklyTarget < DEFAULT_WEEKLY_TARGET && typeof habit !== "string") {
    let streak = 0;
    let cursor = date;

    while (getHabitWeeklyProgress(habit, logs, cursor).isComplete) {
      streak += 1;
      cursor = addDays(getWeekStart(cursor), -1);
    }

    return streak;
  }

  let streak = 0;
  let cursor = date;

  while (hasCompletedHabitOnDate(habitId, logs, cursor, freezeDates)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return streak;
}

export function getCurrentAllHabitsStreak(
  habits: Habit[],
  logs: HabitLog[],
  date: string,
  freezeDates: string[] = [],
) {
  if (habits.length === 0) return 0;

  return Math.min(...habits.map((habit) => getHabitStreak(habit, logs, date, freezeDates)));
}

export function calculateDailyPoints({
  habits,
  logs,
  date,
  completedTodosForDate = [],
  rewardCostsForDate = 0,
  freezeDates = [],
}: {
  habits: Habit[];
  logs: HabitLog[];
  date: string;
  completedTodosForDate?: Todo[];
  rewardCostsForDate?: number;
  freezeDates?: string[];
}): DailyPointSummary {
  const completedHabitIds = new Set(
    logs
      .filter(
        (log) =>
          log.completed === true &&
          hasCompletedHabitOnDate(log.habit_id, logs, date, freezeDates),
      )
      .map((log) => log.habit_id),
  );
  const basePoints = completedHabitIds.size * BASE_POINTS;
  const streakBonus = 0;
  const todoPoints = Math.max(
    0,
    completedTodosForDate.reduce(
      (total, todo) => total + TODO_POINTS_BY_TYPE[todo.type],
      0,
    ),
  );

  return {
    base_points: basePoints,
    streak_bonus: streakBonus,
    todo_points: todoPoints,
    total_points: Math.max(0, basePoints + streakBonus + todoPoints - rewardCostsForDate),
    current_streak: getCurrentAllHabitsStreak(habits, logs, date, freezeDates),
  };
}

export function calculateMonthlyCompletion(
  habits: Habit[],
  logs: HabitLog[],
  dates: string[],
): CompletionPoint[] {
  return dates.map((date) => {
    const completedCount = habits.reduce((total, habit) => {
      return total + getHabitWeeklyProgress(habit, logs, date).completed;
    }, 0);
    const targetCount = habits.reduce((total, habit) => {
      return total + getWeeklyTarget(habit);
    }, 0);

    return {
      date,
      day: Number(date.slice(-2)),
      completion:
        targetCount === 0
          ? 0
          : Math.round((completedCount / targetCount) * 100),
    };
  });
}

export function buildPointsChartData(
  points: DailyPoints[],
  dates: string[],
): ChartPoint[] {
  return dates.map((date) => {
    const point = points.find((item) => item.log_date === date);

    return {
      date,
      day: Number(date.slice(-2)),
      total_points: point?.total_points ?? 0,
    };
  });
}

export async function recalculateAndUpsertDailyPoints(
  client: SupabaseClient,
  userId: string,
  date: string,
) {
  const [
    { data: habits, error: habitsError },
    { data: logs, error: logsError },
    { data: todos, error: todosError },
  ] = await Promise.all([
      client
        .from("habits")
        .select("id,user_id,name,icon,color,weekly_target,created_at")
        .eq("user_id", userId),
      client
        .from("habit_logs")
        .select("id,user_id,habit_id,log_date,completed,created_at")
        .eq("user_id", userId)
        .lte("log_date", date),
      client
        .from("todos")
        .select(
          "id,user_id,title,description,type,completed,completed_at,due_date,created_at",
        )
        .eq("user_id", userId)
        .eq("completed", true)
        .gte("completed_at", `${date}T00:00:00`)
        .lt("completed_at", `${addDays(date, 1)}T00:00:00`),
    ]);

  if (habitsError) throw habitsError;
  if (logsError) throw logsError;
  if (todosError) throw todosError;

  const { data: redemptions, error: redemptionsError } = await client
    .from("reward_redemptions")
    .select("reward_id")
    .eq("redeemed_by", userId)
    .gte("redeemed_at", `${date}T00:00:00`)
    .lt("redeemed_at", `${addDays(date, 1)}T00:00:00`);

  if (redemptionsError) throw redemptionsError;

  const rewardIds = ((redemptions ?? []) as RewardRedemptionRow[]).map(
    (redemption) => redemption.reward_id,
  );
  let rewardCostsForDate = 0;

  if (rewardIds.length > 0) {
    const { data: rewards, error: rewardsError } = await client
      .from("rewards")
      .select("id,cost_points")
      .in("id", rewardIds);

    if (rewardsError) throw rewardsError;

    rewardCostsForDate = ((rewards ?? []) as RewardCostRow[]).reduce(
      (total, reward) => total + reward.cost_points,
      0,
    );
  }

  const { data: freezes, error: freezesError } = await client
    .from("streak_freezes")
    .select("freeze_date")
    .eq("saved_user", userId)
    .lte("freeze_date", date);

  if (freezesError) throw freezesError;

  const summary = calculateDailyPoints({
    habits: (habits ?? []) as Habit[],
    logs: (logs ?? []) as HabitLog[],
    date,
    completedTodosForDate: (todos ?? []) as Todo[],
    rewardCostsForDate,
    freezeDates: ((freezes ?? []) as Array<{ freeze_date: string }>).map(
      (freeze) => freeze.freeze_date,
    ),
  });

  const { data, error } = await client
    .from("daily_points")
    .upsert(
      {
        user_id: userId,
        log_date: date,
        ...summary,
      },
      { onConflict: "user_id,log_date" },
    )
    .select()
    .single();

  if (error) throw error;

  return data as DailyPoints;
}
