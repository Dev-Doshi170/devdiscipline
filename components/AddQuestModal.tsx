"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const xpOptions = [10, 20, 30, 50];

export function AddQuestModal({
  open,
  saving,
  onOpenChange,
  onCreate,
}: {
  open: boolean;
  saving: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (quest: {
    title: string;
    description: string | null;
    xp_reward: number;
    is_couple_quest: boolean;
    due_date: string | null;
  }) => Promise<boolean>;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [xpReward, setXpReward] = useState(20);
  const [isCoupleQuest, setIsCoupleQuest] = useState(false);
  const [dueDate, setDueDate] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const created = await onCreate({
      title: title.trim(),
      description: description.trim() || null,
      xp_reward: xpReward,
      is_couple_quest: isCoupleQuest,
      due_date: dueDate || null,
    });

    if (created) {
      setTitle("");
      setDescription("");
      setXpReward(20);
      setIsCoupleQuest(false);
      setDueDate("");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a sweet quest</DialogTitle>
          <DialogDescription>Quests add couple XP when you complete them together.</DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="quest-title">Title</Label>
            <Input id="quest-title" value={title} onChange={(event) => setTitle(event.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="quest-description">Description</Label>
            <Textarea id="quest-description" value={description} onChange={(event) => setDescription(event.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>XP reward</Label>
            <div className="grid grid-cols-4 gap-2" role="group" aria-label="XP reward">
              {xpOptions.map((option) => (
                <Button
                  key={option}
                  type="button"
                  size="sm"
                  variant={xpReward === option ? "default" : "outline"}
                  onClick={() => setXpReward(option)}
                  aria-pressed={xpReward === option}
                >
                  {option}
                </Button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label>Quest type</Label>
            <div className="grid grid-cols-2 gap-2" role="group" aria-label="Quest type">
              <Button
                type="button"
                variant={!isCoupleQuest ? "default" : "outline"}
                onClick={() => setIsCoupleQuest(false)}
                aria-pressed={!isCoupleQuest}
              >
                Personal
              </Button>
              <Button
                type="button"
                variant={isCoupleQuest ? "default" : "outline"}
                onClick={() => setIsCoupleQuest(true)}
                aria-pressed={isCoupleQuest}
              >
                Couple
              </Button>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="quest-due">Due date</Label>
            <Input id="quest-due" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving || !title.trim()}>
              {saving ? "Adding..." : "Add sweet quest"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
