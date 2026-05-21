"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { ConnectPartnerPrompt } from "@/components/ConnectPartnerPrompt";
import { QuestPanel } from "@/components/QuestPanel";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import type { Couple } from "@/lib/coupleXP";
import { awardCoupleXP } from "@/lib/coupleXP";
import { getCurrentCouple, type Quest } from "@/lib/couples";
import { fireConfetti } from "@/lib/celebrations";
import { formatDate } from "@/lib/points";
import { supabase } from "@/lib/supabase";

export default function QuestsPage() {
  const router = useRouter();
  const [userId, setUserId] = useState("");
  const [couple, setCouple] = useState<Couple | null>(null);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [completingId, setCompletingId] = useState("");
  const [celebration, setCelebration] = useState("");
  const [error, setError] = useState("");

  const loadQuests = useCallback(async (activeUserId: string) => {
    const currentCouple = await getCurrentCouple(supabase, activeUserId);
    setCouple(currentCouple);

    if (!currentCouple) return;

    const { data, error: questsError } = await supabase
      .from("quests")
      .select("id,user_id,couple_id,title,description,xp_reward,is_couple_quest,completed,completed_at,due_date,created_at")
      .or(`user_id.eq.${activeUserId},and(is_couple_quest.eq.true,couple_id.eq.${currentCouple.id})`)
      .order("created_at", { ascending: false });

    if (questsError) throw questsError;

    setQuests((data ?? []) as Quest[]);
  }, []);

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
      await loadQuests(user.id);
      setLoading(false);
    }

    initialize().catch((loadError) => {
      setError(loadError instanceof Error ? loadError.message : "Unable to load quests.");
      setLoading(false);
    });
  }, [loadQuests, router]);

  async function createQuest(quest: {
    title: string;
    description: string | null;
    xp_reward: number;
    is_couple_quest: boolean;
    due_date: string | null;
  }) {
    if (!couple) return false;
    setSaving(true);
    setError("");

    try {
      const { error: insertError } = await supabase.from("quests").insert({
        ...quest,
        user_id: userId,
        couple_id: quest.is_couple_quest ? couple.id : null,
      });

      if (insertError) throw insertError;

      await loadQuests(userId);
      return true;
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Unable to create quest.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function completeQuest(quest: Quest) {
    if (!couple || quest.completed) return;
    setCompletingId(quest.id);
    setError("");

    try {
      const { error: updateError } = await supabase
        .from("quests")
        .update({ completed: true, completed_at: new Date().toISOString() })
        .eq("id", quest.id);

      if (updateError) throw updateError;

      await awardCoupleXP({
        client: supabase,
        coupleId: couple.id,
        userId,
        xp: quest.xp_reward,
        reason: "quest_complete",
        logDate: formatDate(new Date()),
      });

      fireConfetti();
      setCelebration(`+${quest.xp_reward} XP`);
      setTimeout(() => setCelebration(""), 1800);

      await loadQuests(userId);
    } catch (completeError) {
      setError(completeError instanceof Error ? completeError.message : "Unable to complete quest.");
    } finally {
      setCompletingId("");
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <p className="font-mono text-sm text-muted-foreground">Loading quests...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <CelebrationOverlay message={celebration} />
      <div>
        <p className="font-mono text-sm uppercase tracking-[0.25em] text-primary">
          Quests
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Daily quests</h1>
      </div>
      {error && (
        <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
      {!couple ? (
        <ConnectPartnerPrompt />
      ) : (
        <QuestPanel
          quests={quests}
          saving={saving}
          completingId={completingId}
          onCreate={createQuest}
          onComplete={completeQuest}
        />
      )}
    </main>
  );
}
