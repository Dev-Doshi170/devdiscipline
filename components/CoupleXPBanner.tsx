"use client";

import { motion } from "framer-motion";
import { Heart } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { useUIMode } from "@/context/UIModeContext";
import {
  getNextLevelProgress,
  getNextUnlock,
  type CoupleXP,
} from "@/lib/coupleXP";

const DEFAULT_CURRENT_USER_XP_COLOR = "#fb923c";
const DEFAULT_PARTNER_XP_COLOR = "#f9a8d4";

type CoupleXPContributions = {
  currentUserXp: number;
  partnerXp: number;
  currentUserColor?: string | null;
  partnerColor?: string | null;
};

export function CoupleXPBanner({
  xp,
  contributions,
  pulse = false,
}: {
  xp: CoupleXP | null;
  contributions?: CoupleXPContributions | null;
  pulse?: boolean;
}) {
  const { isDev } = useUIMode();
  const totalXp = xp?.total_xp ?? 0;
  const progress = getNextLevelProgress(totalXp);
  const percent = Math.min(
    100,
    Math.round((progress.earnedInLevel / progress.neededForLevel) * 100),
  );

  const heartCount = Math.max(1, Math.min(8, Math.round(percent / 12.5)));
  const hearts = `${"💕".repeat(heartCount)}${"💗".repeat(8 - heartCount)}`;
  const currentUserXp = Math.max(0, contributions?.currentUserXp ?? 0);
  const partnerXp = Math.max(0, contributions?.partnerXp ?? 0);
  const contributionTotal = currentUserXp + partnerXp;
  const currentUserWidth =
    contributionTotal > 0 ? percent * (currentUserXp / contributionTotal) : 0;
  const partnerWidth =
    contributionTotal > 0 ? percent * (partnerXp / contributionTotal) : 0;
  const hasContributionSegments = contributionTotal > 0 && percent > 0;

  return (
    <motion.div
      animate={pulse ? { scale: [1, 1.02, 1], boxShadow: "0 0 28px rgba(236,72,153,0.35)" } : undefined}
      transition={{ duration: 0.6 }}
    >
      <Card className={isDev ? "border-orange-500/30 bg-orange-500/5" : "mauli-sticker-card border-pink-100 bg-white/90"}>
        <CardContent className={isDev ? "space-y-4 p-5 pt-5 sm:p-6 sm:pt-6" : "flex flex-col items-center space-y-4 p-5 pt-5 sm:p-6 sm:pt-6 text-center"}>
          <div className={isDev ? "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between" : "flex flex-col items-center gap-3 text-center"}>
            <div className={isDev ? "flex items-center gap-3" : "flex flex-col items-center gap-3"}>
              <div className="rounded-full bg-pink-500/20 text-pink-500 flex items-center justify-center h-12 w-12 shrink-0">
                <Heart className="h-5 w-5 fill-current" />
              </div>
              <div className={isDev ? "" : "flex flex-col items-center text-center"}>
                <p className="font-mono text-xs uppercase tracking-[0.25em] text-pink-500 text-center">
                  {isDev ? `COUPLE_LEVEL: ${String(progress.level).padStart(2, "0")}` : "Couple XP"}
                </p>
                <h2 className="text-xl font-bold text-center">
                  {isDev ? "SYNC_STATUS: BONDED" : `Level ${progress.level} together~`}
                </h2>
              </div>
            </div>
            <p className="text-sm text-muted-foreground text-center">
              {isDev
                ? `NEXT_UNLOCK: ${getNextUnlock(progress.level).toUpperCase().replaceAll(" ", "_")}`
                : `Next surprise: ${getNextUnlock(progress.level)} 🎬`}
            </p>
          </div>
          <div className={isDev ? "space-y-2" : "w-full space-y-2 text-center"}>
            {!isDev && <p className="text-2xl text-center">{hearts}</p>}
            <div className="mode-progress-track flex h-3">
              {hasContributionSegments ? (
                <>
                  <div
                    data-testid="current-user-xp-segment"
                    className="h-full transition-all"
                    style={{
                      width: `${currentUserWidth}%`,
                      backgroundColor: contributions?.currentUserColor ?? DEFAULT_CURRENT_USER_XP_COLOR,
                    }}
                  />
                  <div
                    data-testid="partner-xp-segment"
                    className="h-full transition-all"
                    style={{
                      width: `${partnerWidth}%`,
                      backgroundColor: contributions?.partnerColor ?? DEFAULT_PARTNER_XP_COLOR,
                    }}
                  />
                </>
              ) : (
                <div
                  className="mode-progress-fill transition-all"
                  style={{ width: `${percent}%` }}
                />
              )}
            </div>
            <p className="font-mono text-xs text-muted-foreground text-center">
              {isDev
                ? `XP: ${progress.earnedInLevel} / ${progress.neededForLevel}`
                : `${progress.earnedInLevel}/${progress.neededForLevel} XP to level ${progress.level + 1}`}
            </p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
