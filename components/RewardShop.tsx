"use client";

import { Plus } from "lucide-react";
import { useMemo, useState } from "react";

import { AddRewardModal } from "@/components/AddRewardModal";
import { RewardCard } from "@/components/RewardCard";
import { Button } from "@/components/ui/button";
import type { LoveLanguage, Reward, RewardRedemption } from "@/lib/couples";
import { LOVE_LANGUAGE_OPTIONS } from "@/lib/couples";

const tabs: Array<{ value: LoveLanguage | "all"; label: string }> = [
  { value: "all", label: "All" },
  ...LOVE_LANGUAGE_OPTIONS,
];

export function RewardShop({
  rewards,
  redemptions,
  saving,
  redeemingId,
  currentUserId,
  partnerLoveLanguage,
  onAddReward,
  onRedeem,
  onFulfill,
}: {
  rewards: Reward[];
  redemptions: RewardRedemption[];
  saving: boolean;
  redeemingId: string;
  currentUserId: string;
  partnerLoveLanguage: string | null;
  onAddReward: Parameters<typeof AddRewardModal>[0]["onCreate"];
  onRedeem: (reward: Reward) => void;
  onFulfill: (redemption: RewardRedemption) => void;
}) {
  const [activeTab, setActiveTab] = useState<LoveLanguage | "all">("all");
  const [modalOpen, setModalOpen] = useState(false);
  const rewardById = useMemo(
    () => new Map(rewards.map((reward) => [reward.id, reward])),
    [rewards],
  );
  const filteredRewards = rewards.filter(
    (reward) => activeTab === "all" || reward.love_language === activeTab,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter rewards by love language">
          {tabs.map((tab) => (
            <Button
              key={tab.value}
              size="sm"
              variant={activeTab === tab.value ? "default" : "outline"}
              onClick={() => setActiveTab(tab.value)}
              aria-pressed={activeTab === tab.value}
            >
              {tab.label}
            </Button>
          ))}
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Reward
        </Button>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredRewards.map((reward) => (
          <RewardCard
            key={reward.id}
            reward={reward}
            redeeming={redeemingId === reward.id}
            onRedeem={onRedeem}
          />
        ))}
      </section>

      <section className="mode-card p-4">
        <h2 className="text-lg font-semibold">Redemption history</h2>
        <div className="mt-4 space-y-3">
          {redemptions.length === 0 ? (
            <p className="text-sm text-muted-foreground">No sweet rewards redeemed yet.</p>
          ) : (
            redemptions.map((redemption) => {
              const reward = rewardById.get(redemption.reward_id);
              const match =
                reward?.love_language &&
                partnerLoveLanguage &&
                reward.love_language === partnerLoveLanguage;

              return (
                <div
                  key={redemption.id}
                  className="flex flex-col justify-between gap-3 rounded-lg border border-border p-3 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-medium">
                      {reward?.title ?? "Reward"}{" "}
                      {match && <span className="text-pink-500">+Love Language Match ❤️</span>}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Status: {redemption.status}
                    </p>
                  </div>
                  {redemption.status === "pending" &&
                    redemption.redeemed_by !== currentUserId && (
                      <Button size="sm" onClick={() => onFulfill(redemption)}>
                        Mark as fulfilled
                      </Button>
                    )}
                </div>
              );
            })
          )}
        </div>
      </section>

      <AddRewardModal
        open={modalOpen}
        saving={saving}
        onOpenChange={setModalOpen}
        onCreate={onAddReward}
      />
    </div>
  );
}
