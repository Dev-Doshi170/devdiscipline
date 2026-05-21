"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { ConnectPartnerPrompt } from "@/components/ConnectPartnerPrompt";
import { RewardShop } from "@/components/RewardShop";
import type { Couple, PartnerProfile } from "@/lib/coupleXP";
import {
  getCurrentCouple,
  getPartnerProfile,
  type LoveLanguage,
  type Reward,
  type RewardRedemption,
} from "@/lib/couples";
import { formatDate, recalculateAndUpsertDailyPoints } from "@/lib/points";
import { supabase } from "@/lib/supabase";

export default function RewardsPage() {
  const router = useRouter();
  const [userId, setUserId] = useState("");
  const [couple, setCouple] = useState<Couple | null>(null);
  const [partner, setPartner] = useState<PartnerProfile | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [redemptions, setRedemptions] = useState<RewardRedemption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [redeemingId, setRedeemingId] = useState("");
  const [error, setError] = useState("");

  const loadRewards = useCallback(
    async (activeUserId: string) => {
      const currentCouple = await getCurrentCouple(supabase, activeUserId);
      setCouple(currentCouple);

      if (!currentCouple) return;

      const [
        partnerProfile,
        { data: rewardsData, error: rewardsError },
        { data: redemptionsData, error: redemptionsError },
      ] = await Promise.all([
        getPartnerProfile(supabase, currentCouple, activeUserId),
        supabase
          .from("rewards")
          .select("id,couple_id,created_by,title,description,cost_points,is_default,love_language,created_at")
          .eq("couple_id", currentCouple.id)
          .order("created_at", { ascending: true }),
        supabase
          .from("reward_redemptions")
          .select("id,reward_id,redeemed_by,couple_id,redeemed_at,status")
          .eq("couple_id", currentCouple.id)
          .order("redeemed_at", { ascending: false }),
      ]);

      if (rewardsError) throw rewardsError;
      if (redemptionsError) throw redemptionsError;

      setPartner(partnerProfile);
      setRewards((rewardsData ?? []) as Reward[]);
      setRedemptions((redemptionsData ?? []) as RewardRedemption[]);
    },
    [],
  );

  useEffect(() => {
    async function initialize() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/auth/login");
        return;
      }

      setUserId(user.id);
      await loadRewards(user.id);
      setLoading(false);
    }

    initialize().catch((loadError) => {
      setError(loadError instanceof Error ? loadError.message : "Unable to load rewards.");
      setLoading(false);
    });
  }, [loadRewards, router]);

  async function addReward(reward: {
    title: string;
    description: string | null;
    cost_points: number;
    love_language: LoveLanguage;
  }) {
    if (!couple) return false;
    setSaving(true);
    setError("");

    try {
      const { error: insertError } = await supabase.from("rewards").insert({
        ...reward,
        couple_id: couple.id,
        created_by: userId,
        is_default: false,
      });

      if (insertError) throw insertError;

      await loadRewards(userId);
      return true;
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Unable to add reward.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function redeemReward(reward: Reward) {
    if (!couple) return;
    setRedeemingId(reward.id);
    setError("");

    try {
      const { error: insertError } = await supabase.from("reward_redemptions").insert({
        reward_id: reward.id,
        redeemed_by: userId,
        couple_id: couple.id,
        status: "pending",
      });

      if (insertError) throw insertError;

      await recalculateAndUpsertDailyPoints(supabase, userId, formatDate(new Date()));
      await loadRewards(userId);
    } catch (redeemError) {
      setError(redeemError instanceof Error ? redeemError.message : "Unable to redeem reward.");
    } finally {
      setRedeemingId("");
    }
  }

  async function fulfillRedemption(redemption: RewardRedemption) {
    const { error: updateError } = await supabase
      .from("reward_redemptions")
      .update({ status: "fulfilled" })
      .eq("id", redemption.id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    await loadRewards(userId);
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <p className="font-mono text-sm text-muted-foreground">Loading rewards...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <p className="font-mono text-sm uppercase tracking-[0.25em] text-primary">
          Rewards
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Reward shop</h1>
      </div>
      {error && (
        <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
      {!couple ? (
        <ConnectPartnerPrompt />
      ) : (
        <RewardShop
          rewards={rewards}
          redemptions={redemptions}
          saving={saving}
          redeemingId={redeemingId}
          currentUserId={userId}
          partnerLoveLanguage={partner?.love_language ?? null}
          onAddReward={addReward}
          onRedeem={redeemReward}
          onFulfill={fulfillRedemption}
        />
      )}
    </main>
  );
}
