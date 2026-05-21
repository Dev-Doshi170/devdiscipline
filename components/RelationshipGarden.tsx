"use client";

import { Card, CardContent } from "@/components/ui/card";
import type { CoupleXP } from "@/lib/coupleXP";

function getGarden(level: number) {
  if (level >= 11) return "🌺🌸🌷🌼🌻";
  if (level >= 7) return "🌸🌸🌷";
  if (level >= 4) return "🌿🌷";

  return "🌱";
}

export function RelationshipGarden({ xp }: { xp: CoupleXP | null }) {
  const level = xp?.level ?? 1;

  return (
    <Card className="border-pink-200 bg-white/80">
      <CardContent className="flex min-h-32 flex-col items-center justify-center gap-3 p-5 text-center">
        <p className="font-['Pacifico'] text-2xl text-pink-500">Relationship Garden</p>
        <div className="text-5xl" aria-hidden>
          {getGarden(level)}
        </div>
        <p className="text-sm font-bold text-[#9d5c8a]">
          Level {level} love is growing beautifully~
        </p>
      </CardContent>
    </Card>
  );
}
