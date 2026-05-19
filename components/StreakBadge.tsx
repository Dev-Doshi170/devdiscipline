import { Flame, Trophy } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

type StreakBadgeProps = {
  streak: number;
  todayPoints: number;
};

export function StreakBadge({ streak, todayPoints }: StreakBadgeProps) {
  return (
    <Card className="border-primary/20 bg-primary/10">
      <CardContent className="grid gap-4 p-5 sm:grid-cols-2">
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-primary/20 p-3 text-primary">
            <Flame className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Current streak</p>
            <p className="text-2xl font-bold">{streak} days</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-primary/20 p-3 text-primary">
            <Trophy className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Today&apos;s points</p>
            <p className="text-2xl font-bold">{todayPoints} pts</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
