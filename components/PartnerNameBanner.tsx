"use client";

import { Users } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { useUIMode } from "@/context/UIModeContext";

export function PartnerNameBanner({
  partnerName,
}: {
  partnerName: string | null | undefined;
}) {
  const { isDev } = useUIMode();
  const displayName = partnerName?.trim() || "your partner";

  return (
    <Card className={isDev ? "border-primary/30 bg-primary/5" : "border-pink-100 bg-white/90"}>
      <CardContent className="flex items-center gap-3 p-4 sm:p-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Users className="h-5 w-5" />
        </div>
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-primary">
            {isDev ? "PARTNER_LINK" : "Partner connected"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            You are tracking today with {displayName}.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
