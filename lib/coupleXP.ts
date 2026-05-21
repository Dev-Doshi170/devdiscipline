import type { SupabaseClient } from "@supabase/supabase-js";

export type Couple = {
  id: string;
  user1_id: string;
  user2_id: string;
  couple_name: string | null;
  created_at?: string;
};

export type CoupleXP = {
  id?: string;
  couple_id: string;
  total_xp: number;
  level: number;
  updated_at?: string;
};

export type XPLog = {
  id?: string;
  couple_id: string;
  user_id: string;
  xp_earned: number;
  reason: string | null;
  log_date: string;
  created_at?: string;
};

export type PartnerProfile = {
  id: string;
  username: string | null;
  last_active: string | null;
  love_language: string | null;
  xp_color: string | null;
};

export type CoupleXPContribution = {
  currentUserXp: number;
  partnerXp: number;
};

export const LEVEL_THRESHOLDS = [
  0, 200, 500, 900, 1400, 2000, 2700, 3500, 4400, 5400, 6500, 7700, 9000,
  10400, 12000,
];

export const LEVEL_UNLOCKS: Record<number, string> = {
  3: "Movie Night Coupon",
  5: "Surprise Voice Note",
  7: "Virtual Date Coupon",
  10: "Choose My Outfit",
  15: "Custom Reel",
};

export const DATE_NIGHT_SUGGESTIONS = [
  "🍿 Watch a movie together on call",
  "🎮 Play an online game together",
  "📖 Read the same book chapter and discuss",
  "🎵 Share 5 songs that remind you of each other",
  "💌 Write each other a letter",
  "🍳 Cook the same recipe on video call",
  "🎨 Draw each other and share",
];

export function getLevelThreshold(level: number) {
  if (level <= LEVEL_THRESHOLDS.length) return LEVEL_THRESHOLDS[level - 1];

  return LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1] + (level - 15) * 1500;
}

export function calculateCoupleLevel(totalXp: number) {
  let level = 1;

  while (totalXp >= getLevelThreshold(level + 1)) {
    level += 1;
  }

  return level;
}

export function calculateAdjustedCoupleXP(currentTotal: number, xpDelta: number) {
  const total_xp = Math.max(0, currentTotal + xpDelta);

  return {
    total_xp,
    level: calculateCoupleLevel(total_xp),
  };
}

export function getNextLevelProgress(totalXp: number) {
  const level = calculateCoupleLevel(totalXp);
  const currentLevelXp = getLevelThreshold(level);
  const nextLevelXp = getLevelThreshold(level + 1);

  return {
    level,
    currentLevelXp,
    nextLevelXp,
    earnedInLevel: totalXp - currentLevelXp,
    neededForLevel: nextLevelXp - currentLevelXp,
  };
}

export function getNextUnlock(level: number) {
  const nextUnlock = Object.entries(LEVEL_UNLOCKS)
    .map(([unlockLevel, label]) => ({ level: Number(unlockLevel), label }))
    .find((unlock) => unlock.level > level);

  return nextUnlock?.label ?? "All current unlocks earned";
}

export function getWeekNumber(date: string) {
  const cursor = new Date(`${date}T00:00:00`);
  const start = new Date(cursor.getFullYear(), 0, 1);
  const day = Math.floor((cursor.getTime() - start.getTime()) / 86400000);

  return Math.ceil((day + start.getDay() + 1) / 7);
}

export function summarizeCoupleXPContributions(
  rows: Array<{ user_id: string; xp_earned: number }>,
  currentUserId: string,
  partnerId: string,
): CoupleXPContribution {
  const totals: CoupleXPContribution = {
    currentUserXp: 0,
    partnerXp: 0,
  };

  for (const row of rows) {
    if (row.user_id === currentUserId) {
      totals.currentUserXp += row.xp_earned;
    }
    if (row.user_id === partnerId) {
      totals.partnerXp += row.xp_earned;
    }
  }

  return {
    currentUserXp: Math.max(0, totals.currentUserXp),
    partnerXp: Math.max(0, totals.partnerXp),
  };
}

export async function getCoupleXPContributions(
  client: SupabaseClient,
  couple: Couple,
  currentUserId: string,
) {
  const partnerId = couple.user1_id === currentUserId ? couple.user2_id : couple.user1_id;
  const { data, error } = await client
    .from("xp_log")
    .select("user_id,xp_earned")
    .eq("couple_id", couple.id);

  if (error) throw error;

  return summarizeCoupleXPContributions(
    (data ?? []) as Array<{ user_id: string; xp_earned: number }>,
    currentUserId,
    partnerId,
  );
}

export async function fetchCoupleXP(client: SupabaseClient, coupleId: string) {
  const { data, error } = await client
    .from("couple_xp")
    .select("id,couple_id,total_xp,level,updated_at")
    .eq("couple_id", coupleId)
    .maybeSingle();

  if (error) throw error;

  return data as CoupleXP | null;
}

export async function ensureCoupleXP(client: SupabaseClient, coupleId: string) {
  const existing = await fetchCoupleXP(client, coupleId);
  if (existing) return existing;

  const { data, error } = await client
    .from("couple_xp")
    .insert({ couple_id: coupleId, total_xp: 0, level: 1 })
    .select("id,couple_id,total_xp,level,updated_at")
    .single();

  if (error) throw error;

  return data as CoupleXP;
}

export async function awardCoupleXP({
  client,
  coupleId,
  userId,
  xp,
  reason,
  logDate,
  oncePerDay = false,
}: {
  client: SupabaseClient;
  coupleId: string;
  userId: string;
  xp: number;
  reason: string;
  logDate: string;
  oncePerDay?: boolean;
}) {
  if (xp <= 0) return { awarded: false, xp: await ensureCoupleXP(client, coupleId) };

  if (oncePerDay) {
    const { data: existing, error: existingError } = await client
      .from("xp_log")
      .select("id")
      .eq("couple_id", coupleId)
      .eq("reason", reason)
      .eq("log_date", logDate)
      .maybeSingle();

    if (existingError) throw existingError;
    if (existing) return { awarded: false, xp: await ensureCoupleXP(client, coupleId) };
  }

  const current = await ensureCoupleXP(client, coupleId);
  const total_xp = (current.total_xp ?? 0) + xp;
  const level = calculateCoupleLevel(total_xp);

  const [{ data, error }, { error: logError }] = await Promise.all([
    client
      .from("couple_xp")
      .upsert(
        {
          couple_id: coupleId,
          total_xp,
          level,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "couple_id" },
      )
      .select("id,couple_id,total_xp,level,updated_at")
      .single(),
    client.from("xp_log").insert({
      couple_id: coupleId,
      user_id: userId,
      xp_earned: xp,
      reason,
      log_date: logDate,
    }),
  ]);

  if (error) throw error;
  if (logError) throw logError;

  return { awarded: true, xp: data as CoupleXP, leveledUp: level > current.level };
}

export async function adjustCoupleXP({
  client,
  coupleId,
  userId,
  xpDelta,
  reason,
  logDate,
}: {
  client: SupabaseClient;
  coupleId: string;
  userId: string;
  xpDelta: number;
  reason: string;
  logDate: string;
}) {
  const current = await ensureCoupleXP(client, coupleId);
  if (xpDelta === 0) {
    return { adjusted: false, xp: current, leveledUp: false };
  }

  const { total_xp, level } = calculateAdjustedCoupleXP(
    current.total_xp ?? 0,
    xpDelta,
  );

  const [{ data, error }, { error: logError }] = await Promise.all([
    client
      .from("couple_xp")
      .upsert(
        {
          couple_id: coupleId,
          total_xp,
          level,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "couple_id" },
      )
      .select("id,couple_id,total_xp,level,updated_at")
      .single(),
    client.from("xp_log").insert({
      couple_id: coupleId,
      user_id: userId,
      xp_earned: xpDelta,
      reason,
      log_date: logDate,
    }),
  ]);

  if (error) throw error;
  if (logError) throw logError;

  return {
    adjusted: true,
    xp: data as CoupleXP,
    leveledUp: level > current.level,
  };
}

export async function getWeeklyLeaderboard(
  client: SupabaseClient,
  couple: Couple,
  weekStart: string,
  weekEnd: string,
) {
  const { data, error } = await client
    .from("xp_log")
    .select("user_id,xp_earned")
    .eq("couple_id", couple.id)
    .gte("log_date", weekStart)
    .lte("log_date", weekEnd);

  if (error) throw error;

  const totals: Record<string, number> = {
    [couple.user1_id]: 0,
    [couple.user2_id]: 0,
  };

  for (const row of (data ?? []) as Array<{ user_id: string; xp_earned: number }>) {
    totals[row.user_id] = (totals[row.user_id] ?? 0) + row.xp_earned;
  }

  return totals;
}
