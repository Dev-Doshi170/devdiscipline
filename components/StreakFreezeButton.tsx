"use client";

import { Snowflake } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useUIMode } from "@/context/UIModeContext";

export function StreakFreezeButton({
  remaining,
  partnerName,
  loading,
  onUse,
}: {
  remaining: number;
  partnerName: string;
  loading: boolean;
  onUse: () => void;
}) {
  const { isDev } = useUIMode();

  if (remaining <= 0) return null;

  return (
    <div className="mode-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-semibold">
          {isDev ? `PARTNER_MISSED: ${partnerName}` : `❤️ ${partnerName} missed yesterday`}
        </p>
        <p className="text-sm text-muted-foreground">
          {isDev
            ? `❄ STREAK_SHIELD: ${remaining} REMAINING`
            : `❄️ ${remaining} Streak Saves remaining this month`}
        </p>
      </div>
      <Button variant="outline" disabled={loading} onClick={onUse}>
        <Snowflake className="h-4 w-4" />
        {loading ? "Saving..." : "Use Streak Save"}
      </Button>
    </div>
  );
}
