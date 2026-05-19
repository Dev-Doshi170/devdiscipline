import { describe, expect, it } from "vitest";

import {
  calculateDailyPoints,
  calculateMonthlyCompletion,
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
  it("adds base points and per-habit streak bonuses for completed habits", () => {
    const result = calculateDailyPoints({
      habits,
      logs,
      date: "2026-05-03",
    });

    expect(result).toEqual({
      base_points: 20,
      streak_bonus: 10,
      total_points: 30,
      current_streak: 3,
    });
  });

  it("counts only consecutive days where every habit is complete", () => {
    expect(getCurrentAllHabitsStreak(habits, logs, "2026-05-04")).toBe(0);
    expect(getCurrentAllHabitsStreak(habits, logs, "2026-05-03")).toBe(3);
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

  it("awards the weekly target bonus once on the day the habit reaches its target", () => {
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
      streak_bonus: 20,
      total_points: 30,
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
      streak_bonus: 25,
      total_points: 35,
    });
  });
});
