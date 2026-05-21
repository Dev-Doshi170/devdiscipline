import { describe, expect, it } from "vitest";

import {
  areAllHabitsCompletedOnDate,
  calculateDailyPoints,
  calculateMonthlyCompletion,
  getTodoDueDate,
  getCurrentAllHabitsStreak,
  getHabitStreak,
} from "./points";

const habits = [
  {
    id: "habit-a",
    user_id: "user-1",
    name: "Read",
    icon: "📚",
    color: "#6366f1",
    weekly_target: 7,
  },
  {
    id: "habit-b",
    user_id: "user-1",
    name: "Run",
    icon: "🏃",
    color: "#22c55e",
    weekly_target: 7,
  },
];

const logs = [
  { habit_id: "habit-a", log_date: "2026-05-01", completed: true },
  { habit_id: "habit-b", log_date: "2026-05-01", completed: true },
  { habit_id: "habit-a", log_date: "2026-05-02", completed: true },
  { habit_id: "habit-b", log_date: "2026-05-02", completed: true },
  { habit_id: "habit-a", log_date: "2026-05-03", completed: true },
  { habit_id: "habit-b", log_date: "2026-05-03", completed: true },
  { habit_id: "habit-a", log_date: "2026-05-04", completed: true },
  { habit_id: "habit-b", log_date: "2026-05-04", completed: false },
];

describe("points calculations", () => {
  it("counts completed habits as 10 points each without adding habit bonuses", () => {
    const fourHabits = ["a", "b", "c", "d"].map((id) => ({
      id: `habit-${id}`,
      user_id: "user-1",
      name: `Habit ${id}`,
      icon: null,
      color: null,
      weekly_target: 7,
    }));
    const streakLogs = ["2026-05-01", "2026-05-02", "2026-05-03"].flatMap(
      (log_date) =>
        fourHabits.map((habit) => ({
          habit_id: habit.id,
          log_date,
          completed: true,
        })),
    );

    const result = calculateDailyPoints({
      habits: fourHabits,
      logs: streakLogs,
      date: "2026-05-03",
    });

    expect(result).toMatchObject({
      base_points: 40,
      streak_bonus: 0,
      total_points: 40,
    });
  });

  it("adds base points for completed habits", () => {
    const result = calculateDailyPoints({
      habits,
      logs,
      date: "2026-05-03",
    });

    expect(result).toEqual({
      base_points: 20,
      streak_bonus: 0,
      todo_points: 0,
      total_points: 20,
      current_streak: 3,
    });
  });

  it("stores todo points separately and includes them in total points", () => {
    const result = calculateDailyPoints({
      habits,
      logs,
      date: "2026-05-03",
      completedTodosForDate: [
        {
          id: "todo-today",
          user_id: "user-1",
          title: "Ship today",
          type: "today",
          completed: true,
          due_date: "2026-05-03",
          created_at: "2026-05-03T00:00:00Z",
        },
        {
          id: "todo-week",
          user_id: "user-1",
          title: "Ship this week",
          type: "week",
          completed: true,
          due_date: "2026-05-03",
          created_at: "2026-05-03T00:00:00Z",
        },
        {
          id: "todo-month",
          user_id: "user-1",
          title: "Ship this month",
          type: "month",
          completed: true,
          due_date: "2026-05-03",
          created_at: "2026-05-03T00:00:00Z",
        },
      ],
    });

    expect(result).toEqual({
      base_points: 20,
      streak_bonus: 0,
      todo_points: 95,
      total_points: 115,
      current_streak: 3,
    });
  });

  it("subtracts redeemed reward costs from the daily total", () => {
    const result = calculateDailyPoints({
      habits,
      logs,
      date: "2026-05-03",
      rewardCostsForDate: 25,
    });

    expect(result).toEqual({
      base_points: 20,
      streak_bonus: 0,
      todo_points: 0,
      total_points: 0,
      current_streak: 3,
    });
  });

  it("calculates todo due dates from the selected todo type", () => {
    expect(getTodoDueDate("today", new Date(2026, 4, 20))).toBe("2026-05-20");
    expect(getTodoDueDate("week", new Date(2026, 4, 20))).toBe("2026-05-24");
    expect(getTodoDueDate("month", new Date(2026, 4, 20))).toBe("2026-05-31");
  });

  it("counts only consecutive days where every habit is complete", () => {
    expect(getCurrentAllHabitsStreak(habits, logs, "2026-05-04")).toBe(0);
    expect(getCurrentAllHabitsStreak(habits, logs, "2026-05-03")).toBe(3);
  });

  it("treats streak freeze dates as completed for all-habit streaks", () => {
    expect(getCurrentAllHabitsStreak(habits, logs, "2026-05-04", ["2026-05-04"])).toBe(4);
  });

  it("detects when every daily habit is completed on a date", () => {
    expect(areAllHabitsCompletedOnDate(habits, logs, "2026-05-03")).toBe(true);
    expect(areAllHabitsCompletedOnDate(habits, logs, "2026-05-04")).toBe(false);
    expect(areAllHabitsCompletedOnDate([], logs, "2026-05-03")).toBe(false);
  });

  it("calculates weekly completion percentages for daily habits", () => {
    const result = calculateMonthlyCompletion(habits, logs, [
      "2026-05-01",
      "2026-05-04",
    ]);

    expect(result).toEqual([
      { date: "2026-05-01", day: 1, completion: 14 },
      { date: "2026-05-04", day: 4, completion: 7 },
    ]);
  });

  it("uses weekly targets as the completion denominator for each Monday to Sunday week", () => {
    const weeklyHabit = {
      id: "habit-weekly",
      user_id: "user-1",
      name: "Exercise",
      icon: "🏃",
      color: "#22c55e",
      weekly_target: 5,
    };
    const weeklyLogs = [
      { habit_id: "habit-weekly", log_date: "2026-05-04", completed: true },
      { habit_id: "habit-weekly", log_date: "2026-05-05", completed: true },
      { habit_id: "habit-weekly", log_date: "2026-05-06", completed: true },
      { habit_id: "habit-weekly", log_date: "2026-05-07", completed: true },
      { habit_id: "habit-weekly", log_date: "2026-05-08", completed: true },
    ];

    const result = calculateMonthlyCompletion([weeklyHabit], weeklyLogs, [
      "2026-05-06",
      "2026-05-08",
    ]);

    expect(result).toEqual([
      { date: "2026-05-06", day: 6, completion: 60 },
      { date: "2026-05-08", day: 8, completion: 100 },
    ]);
  });

  it("does not add a weekly target bonus to daily habit points", () => {
    const weeklyHabit = {
      id: "habit-weekly",
      user_id: "user-1",
      name: "Exercise",
      icon: "🏃",
      color: "#22c55e",
      weekly_target: 5,
    };
    const weeklyLogs = [
      { habit_id: "habit-weekly", log_date: "2026-05-04", completed: true },
      { habit_id: "habit-weekly", log_date: "2026-05-05", completed: true },
      { habit_id: "habit-weekly", log_date: "2026-05-06", completed: true },
      { habit_id: "habit-weekly", log_date: "2026-05-07", completed: true },
      { habit_id: "habit-weekly", log_date: "2026-05-08", completed: true },
      { habit_id: "habit-weekly", log_date: "2026-05-09", completed: true },
    ];

    expect(
      calculateDailyPoints({
        habits: [weeklyHabit],
        logs: weeklyLogs,
        date: "2026-05-08",
      }),
    ).toMatchObject({
      base_points: 10,
      streak_bonus: 0,
      total_points: 10,
    });
    expect(
      calculateDailyPoints({
        habits: [weeklyHabit],
        logs: weeklyLogs,
        date: "2026-05-09",
      }),
    ).toMatchObject({
      base_points: 10,
      streak_bonus: 0,
      total_points: 10,
    });
  });

  it("counts weekly habit streaks by consecutive completed target weeks", () => {
    const weeklyHabit = {
      id: "habit-weekly",
      user_id: "user-1",
      name: "Exercise",
      icon: "🏃",
      color: "#22c55e",
      weekly_target: 5,
    };
    const weeklyLogs = [
      "2026-04-20",
      "2026-04-21",
      "2026-04-22",
      "2026-04-23",
      "2026-04-24",
      "2026-04-27",
      "2026-04-28",
      "2026-04-29",
      "2026-04-30",
      "2026-05-01",
      "2026-05-04",
      "2026-05-05",
      "2026-05-06",
      "2026-05-07",
      "2026-05-08",
    ].map((log_date) => ({
      habit_id: "habit-weekly",
      log_date,
      completed: true,
    }));

    expect(getHabitStreak(weeklyHabit, weeklyLogs, "2026-05-08")).toBe(3);
    expect(
      calculateDailyPoints({
        habits: [weeklyHabit],
        logs: weeklyLogs,
        date: "2026-05-08",
      }),
    ).toMatchObject({
      base_points: 10,
      streak_bonus: 0,
      total_points: 10,
    });
  });
});
