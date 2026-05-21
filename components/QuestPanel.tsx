"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { AddQuestModal } from "@/components/AddQuestModal";
import { QuestItem } from "@/components/QuestItem";
import { Button } from "@/components/ui/button";
import type { Quest } from "@/lib/couples";

export function QuestPanel({
  quests,
  saving,
  completingId,
  onCreate,
  onComplete,
}: {
  quests: Quest[];
  saving: boolean;
  completingId: string;
  onCreate: Parameters<typeof AddQuestModal>[0]["onCreate"];
  onComplete: (quest: Quest) => void;
}) {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Quest
        </Button>
      </div>
      <div className="space-y-3">
        {quests.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            No quests yet.
          </p>
        ) : (
          quests.map((quest) => (
            <QuestItem
              key={quest.id}
              quest={quest}
              completing={completingId === quest.id}
              onComplete={onComplete}
            />
          ))
        )}
      </div>
      <AddQuestModal
        open={modalOpen}
        saving={saving}
        onOpenChange={setModalOpen}
        onCreate={onCreate}
      />
    </div>
  );
}
