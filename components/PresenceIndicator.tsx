"use client";

import { useMemo } from "react";

import { useUIMode } from "@/context/UIModeContext";
import type { PartnerProfile } from "@/lib/coupleXP";
import { cn } from "@/lib/utils";

function getMinutesAgo(value: string | null) {
  if (!value) return null;

  return Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000));
}

export function PresenceIndicator({ partner }: { partner: PartnerProfile | null }) {
  const { isDev } = useUIMode();
  const minutesAgo = useMemo(() => getMinutesAgo(partner?.last_active ?? null), [partner]);

  if (!partner) return null;

  const active = minutesAgo !== null && minutesAgo <= 5;

  return (
    <div
      className={cn(
        "border border-border px-3 py-1 text-xs text-muted-foreground",
        isDev ? "rounded-none font-mono uppercase tracking-widest" : "mauli-chat-bubble w-fit",
      )}
    >
      {active ? (
        <span>🟢 {partner.username ?? "Partner"} is active</span>
      ) : (
        <span>
          {partner.username ?? "Partner"} last active{" "}
          {minutesAgo === null ? "recently" : `${minutesAgo} mins ago`}
        </span>
      )}
    </div>
  );
}
