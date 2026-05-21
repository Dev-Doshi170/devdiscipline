"use client";

import { Gift } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useUIMode } from "@/context/UIModeContext";
import type { Reward } from "@/lib/couples";

export function RewardCard({
  reward,
  redeeming,
  onRedeem,
}: {
  reward: Reward;
  redeeming: boolean;
  onRedeem: (reward: Reward) => void;
}) {
  const { isDev } = useUIMode();

  return (
    <Card className={isDev ? undefined : "mauli-sticker-card"}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Gift className="h-5 w-5 text-primary" />
          {isDev ? reward.title.replaceAll(" ", "_").toUpperCase() : reward.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {reward.description && (
          <p className="text-sm text-muted-foreground">{reward.description}</p>
        )}
        <div className="flex items-center justify-between text-sm">
          <span className="rounded-full bg-primary/10 px-2 py-1 font-mono text-primary">
            {isDev ? `COST: ${reward.cost_points}` : `${reward.cost_points} pts`}
          </span>
          <span className="capitalize text-muted-foreground">
            {reward.love_language ?? "Any"}
          </span>
        </div>
      </CardContent>
      <CardFooter>
        <Button className="w-full" disabled={redeeming} onClick={() => onRedeem(reward)}>
          {redeeming ? "Redeeming..." : isDev ? "REDEEM_REWARD" : "Redeem sweetly"}
        </Button>
      </CardFooter>
    </Card>
  );
}
