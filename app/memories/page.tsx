"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";

import { AddMemoryModal, type AddMemoryInput } from "@/components/AddMemoryModal";
import { AskMemoriesSection } from "@/components/AskMemoriesSection";
import { ConnectPartnerPrompt } from "@/components/ConnectPartnerPrompt";
import { MemoryTimeline } from "@/components/MemoryTimeline";
import { SecretMessageCard } from "@/components/SecretMessageCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Tables } from "@/database.types";
import type { Couple } from "@/lib/coupleXP";
import { calculateCoupleLevel, fetchCoupleXP } from "@/lib/coupleXP";
import { getCurrentCouple, type SecretMessage } from "@/lib/couples";
import {
  queryMemories,
  saveMemoryWithEmbedding,
  type MemorySource,
} from "@/lib/memoryEmbed";
import {
  formatDate,
  getCurrentAllHabitsStreak,
  getWeekEnd,
  getWeekStart,
  type Habit,
  type HabitLog,
} from "@/lib/points";
import { supabase } from "@/lib/supabase";

const unlockOptions = [
  "Complete 5 habits",
  "Reach Level 5",
  "Hit 7-day streak",
  "Earn 500 XP this week",
];

const memoryMediaBucket = "memory-media";
const memoryVideoBucket = "memory-videos";

type MemoryRow = Tables<"memory_timeline">;

function getMemoryMediaPath(coupleId: string, userId: string, file: File) {
  const extension = file.name.includes(".") ? file.name.split(".").pop() : "";
  const safeBaseName = file.name
    .replace(/\.[^/.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  const fileName = `${Date.now()}-${safeBaseName || "memory"}${extension ? `.${extension}` : ""}`;

  return `${coupleId}/${userId}/${fileName}`;
}

function getMemoryVideoPath(coupleId: string, memoryId: string, file: File) {
  const extension = file.name.includes(".") ? file.name.split(".").pop() : "";
  const safeExtension = extension || file.type.split("/")[1] || "mp4";

  return `${coupleId}/${memoryId}.${safeExtension.toLowerCase()}`;
}

export default function MemoriesPage() {
  const router = useRouter();
  const [userId, setUserId] = useState("");
  const [couple, setCouple] = useState<Couple | null>(null);
  const [memories, setMemories] = useState<MemoryRow[]>([]);
  const [messages, setMessages] = useState<SecretMessage[]>([]);
  const [secretText, setSecretText] = useState("");
  const [unlockCondition, setUnlockCondition] = useState(unlockOptions[0]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [indexing, setIndexing] = useState(false);
  const [secretSaving, setSecretSaving] = useState(false);
  const [error, setError] = useState("");
  const [memoryFormError, setMemoryFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [unlockedNotice, setUnlockedNotice] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState<MemorySource[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [addMemoryOpen, setAddMemoryOpen] = useState(false);

  const searchReady = memories.some((memory) => memory.embedding !== null);

  const loadMemories = useCallback(async (activeUserId: string) => {
    const currentCouple = await getCurrentCouple(supabase, activeUserId);
    setCouple(currentCouple);

    if (!currentCouple) return;

    const [
      { data: memoryData, error: memoryError },
      { data: messageData, error: messageError },
    ] = await Promise.all([
      supabase
        .from("memory_timeline")
        .select("id,couple_id,title,description,milestone_type,photo_url,video_url,caption,embedding,milestone_date,created_at")
        .eq("couple_id", currentCouple.id)
        .order("milestone_date", { ascending: false }),
      supabase
        .from("secret_messages")
        .select("id,couple_id,sender_id,message,unlock_condition,unlock_xp_threshold,unlocked,unlocked_at,created_at")
        .eq("couple_id", currentCouple.id)
        .order("created_at", { ascending: false }),
    ]);

    if (memoryError) throw memoryError;
    if (messageError) throw messageError;

    const currentMessages = (messageData ?? []) as SecretMessage[];
    const today = formatDate(new Date());
    const weekStart = getWeekStart(today);
    const weekEnd = getWeekEnd(today);
    const [
      xp,
      { data: habitLogs },
      { data: habits },
      { data: userLogs },
      { data: weekXp },
    ] = await Promise.all([
      fetchCoupleXP(supabase, currentCouple.id),
      supabase
        .from("habit_logs")
        .select("id")
        .eq("user_id", activeUserId)
        .eq("completed", true),
      supabase
        .from("habits")
        .select("id,user_id,name,icon,color,weekly_target,created_at")
        .eq("user_id", activeUserId),
      supabase
        .from("habit_logs")
        .select("id,user_id,habit_id,log_date,completed,created_at")
        .eq("user_id", activeUserId)
        .lte("log_date", today),
      supabase
        .from("xp_log")
        .select("xp_earned")
        .eq("couple_id", currentCouple.id)
        .gte("log_date", weekStart)
        .lte("log_date", weekEnd),
    ]);
    const level = calculateCoupleLevel(xp?.total_xp ?? 0);
    const completedHabitCount = habitLogs?.length ?? 0;
    const currentStreak = getCurrentAllHabitsStreak(
      (habits ?? []) as Habit[],
      (userLogs ?? []) as HabitLog[],
      today,
    );
    const weeklyXp = ((weekXp ?? []) as Array<{ xp_earned: number }>).reduce(
      (total, log) => total + log.xp_earned,
      0,
    );
    const shouldUnlockIds = currentMessages
      .filter((message) => !message.unlocked)
      .filter((message) => {
        if (message.unlock_condition === "Complete 5 habits") {
          return completedHabitCount >= 5;
        }
        if (message.unlock_condition === "Reach Level 5") {
          return level >= 5;
        }
        if (message.unlock_condition === "Hit 7-day streak") {
          return currentStreak >= 7;
        }
        if (message.unlock_condition === "Earn 500 XP this week") {
          return weeklyXp >= 500;
        }

        return false;
      })
      .map((message) => message.id);

    if (shouldUnlockIds.length > 0) {
      const { error: unlockError } = await supabase
        .from("secret_messages")
        .update({ unlocked: true, unlocked_at: new Date().toISOString() })
        .in("id", shouldUnlockIds);

      if (unlockError) throw unlockError;
      setUnlockedNotice("❤️ A secret message was unlocked");
    }

    setMemories((memoryData ?? []) as MemoryRow[]);
    setMessages(
      currentMessages.map((message) =>
        shouldUnlockIds.includes(message.id)
          ? { ...message, unlocked: true, unlocked_at: new Date().toISOString() }
          : message,
      ),
    );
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
      await loadMemories(user.id);
      setLoading(false);
    }

    initialize().catch((loadError) => {
      setError(loadError instanceof Error ? loadError.message : "Unable to load memories.");
      setLoading(false);
    });
  }, [loadMemories, router]);

  const askMemoryQuestion = useCallback(async () => {
    if (!couple || !question.trim()) return;

    setAiLoading(true);
    setError("");

    try {
      const result = await queryMemories(question.trim(), couple.id);
      setAnswer(result.answer);
      setSources(result.sources);
    } catch {
      setError("Could not search memories. Please try again.");
    } finally {
      setAiLoading(false);
    }
  }, [couple, question]);

  async function createMemory(entry: AddMemoryInput) {
    if (!couple) return false;
    setSaving(true);
    setIndexing(false);
    setError("");
    setMemoryFormError("");
    setNotice("");

    try {
      const memoryId = crypto.randomUUID();
      let photoUrl: string | null = null;
      let videoUrl: string | null = null;

      if (entry.mediaFile && entry.mediaFile.type.startsWith("image/")) {
        const mediaPath = getMemoryMediaPath(couple.id, userId, entry.mediaFile);
        const { error: uploadError } = await supabase.storage
          .from(memoryMediaBucket)
          .upload(mediaPath, entry.mediaFile, {
            cacheControl: "3600",
            contentType: entry.mediaFile.type,
            upsert: false,
          });

        if (uploadError) {
          setMemoryFormError("Failed to save memory. Please try again.");
          return false;
        }

        const { data } = supabase.storage.from(memoryMediaBucket).getPublicUrl(mediaPath);
        photoUrl = data.publicUrl;
      }

      if (entry.mediaFile && entry.mediaFile.type.startsWith("video/")) {
        const videoPath = getMemoryVideoPath(couple.id, memoryId, entry.mediaFile);
        const { error: uploadError } = await supabase.storage
          .from(memoryVideoBucket)
          .upload(videoPath, entry.mediaFile, {
            cacheControl: "3600",
            contentType: entry.mediaFile.type,
            upsert: true,
          });

        if (uploadError) {
          setMemoryFormError("Failed to save memory. Please try again.");
          return false;
        }

        const { data } = supabase.storage.from(memoryVideoBucket).getPublicUrl(videoPath);
        videoUrl = data.publicUrl;
      }

      const { data: newMemory, error: insertError } = await supabase
        .from("memory_timeline")
        .insert({
          id: memoryId,
          couple_id: couple.id,
          description: entry.description,
          milestone_date: entry.milestoneDate,
          milestone_type: entry.milestoneType,
          photo_url: photoUrl,
          video_url: videoUrl,
          title: entry.title,
        })
        .select("id")
        .single();

      if (insertError) {
        setMemoryFormError("Failed to save memory. Please try again.");
        return false;
      }

      try {
        setIndexing(true);
        await saveMemoryWithEmbedding({
          coupleId: couple.id,
          description: entry.description,
          mediaFile: entry.mediaFile,
          memoryId: newMemory.id,
          title: entry.title,
        });
        setNotice("Memory saved!");
      } catch {
        setNotice("Search indexing failed, memory saved without search");
      }

      await loadMemories(userId);
      setAddMemoryOpen(false);
      return true;
    } catch {
      setMemoryFormError("Failed to save memory. Please try again.");
      return false;
    } finally {
      setIndexing(false);
      setSaving(false);
    }
  }

  async function createSecretMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!couple) return;
    setSecretSaving(true);
    setError("");

    const { error: insertError } = await supabase.from("secret_messages").insert({
      couple_id: couple.id,
      sender_id: userId,
      message: secretText.trim(),
      unlock_condition: unlockCondition,
      unlock_xp_threshold: unlockCondition === "Reach Level 5" ? 500 : null,
    });

    if (insertError) {
      setError(insertError.message);
    } else {
      setSecretText("");
      await loadMemories(userId);
    }

    setSecretSaving(false);
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <p className="font-mono text-sm text-muted-foreground">Loading memories...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <p className="font-mono text-sm uppercase tracking-[0.25em] text-primary">
          Memories
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Memory timeline</h1>
      </div>
      {error && (
        <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
      {notice && (
        <p className="rounded-md border border-primary/30 bg-primary/10 px-3 py-2 text-sm text-primary">
          {notice}
        </p>
      )}
      {!couple ? (
        <ConnectPartnerPrompt />
      ) : (
        <>
          <AskMemoriesSection
            answer={answer}
            loading={aiLoading}
            onAsk={askMemoryQuestion}
            onQuestionChange={setQuestion}
            question={question}
            searchReady={searchReady}
            sources={sources}
          />
          <div className="flex justify-end">
            <Button size="lg" onClick={() => setAddMemoryOpen(true)}>
              <Plus className="h-4 w-4" />
              Add Memory
            </Button>
          </div>
          <AddMemoryModal
            error={memoryFormError}
            indexing={indexing}
            open={addMemoryOpen}
            onCreate={createMemory}
            onOpenChange={(open) => {
              setAddMemoryOpen(open);
              if (open) setMemoryFormError("");
            }}
            saving={saving}
          />
          {unlockedNotice && (
            <p className="rounded-lg border border-pink-500/30 bg-pink-500/10 p-3 text-pink-500">
              {unlockedNotice}
            </p>
          )}
          <MemoryTimeline memories={memories} />
          <section className="space-y-4">
            <h2 className="text-xl font-semibold">Secret messages</h2>
            <form className="space-y-3 rounded-xl border border-border bg-card p-4" onSubmit={createSecretMessage}>
              <Textarea value={secretText} onChange={(event) => setSecretText(event.target.value)} placeholder="Write a secret message" required />
              <Input
                value={unlockCondition}
                onChange={(event) => setUnlockCondition(event.target.value)}
                list="unlock-options"
              />
              <datalist id="unlock-options">
                {unlockOptions.map((option) => (
                  <option key={option} value={option} />
                ))}
              </datalist>
              <Button disabled={secretSaving || !secretText.trim()}>
                {secretSaving ? "Saving..." : "Create secret message"}
              </Button>
            </form>
            <div className="grid gap-4 md:grid-cols-2">
              {messages.map((message) => (
                <SecretMessageCard key={message.id} message={message} />
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
