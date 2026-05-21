import { describe, expect, it } from "vitest";

import {
  DATE_NIGHT_SUGGESTIONS,
  calculateAdjustedCoupleXP,
  calculateCoupleLevel,
  getNextLevelProgress,
  getNextUnlock,
  getWeekNumber,
  summarizeCoupleXPContributions,
} from "./coupleXP";

describe("couple XP calculations", () => {
  it("calculates configured levels from total XP", () => {
    expect(calculateCoupleLevel(0)).toBe(1);
    expect(calculateCoupleLevel(200)).toBe(2);
    expect(calculateCoupleLevel(5400)).toBe(10);
    expect(calculateCoupleLevel(12000)).toBe(15);
    expect(calculateCoupleLevel(13500)).toBe(16);
    expect(calculateCoupleLevel(16500)).toBe(18);
  });

  it("returns progress toward the next level", () => {
    expect(getNextLevelProgress(3420)).toEqual({
      level: 7,
      currentLevelXp: 2700,
      nextLevelXp: 3500,
      earnedInLevel: 720,
      neededForLevel: 800,
    });
  });

  it("adds positive XP deltas and recalculates the level", () => {
    expect(calculateAdjustedCoupleXP(190, 20)).toEqual({
      total_xp: 210,
      level: 2,
    });
  });

  it("subtracts negative XP deltas and recalculates the level", () => {
    expect(calculateAdjustedCoupleXP(210, -20)).toEqual({
      total_xp: 190,
      level: 1,
    });
  });

  it("clamps negative XP adjustments at zero", () => {
    expect(calculateAdjustedCoupleXP(10, -50)).toEqual({
      total_xp: 0,
      level: 1,
    });
  });

  it("finds the next unlock above the current level", () => {
    expect(getNextUnlock(2)).toBe("Movie Night Coupon");
    expect(getNextUnlock(7)).toBe("Choose My Outfit");
    expect(getNextUnlock(15)).toBe("All current unlocks earned");
  });

  it("keeps date night suggestions available", () => {
    expect(DATE_NIGHT_SUGGESTIONS[getWeekNumber("2026-05-24") % 7]).toBeTruthy();
  });

  it("summarizes positive XP contributions for the current user and partner", () => {
    expect(
      summarizeCoupleXPContributions(
        [
          { user_id: "you", xp_earned: 30 },
          { user_id: "partner", xp_earned: 20 },
          { user_id: "you", xp_earned: -10 },
        ],
        "you",
        "partner",
      ),
    ).toEqual({
      currentUserXp: 20,
      partnerXp: 20,
    });
  });
});
