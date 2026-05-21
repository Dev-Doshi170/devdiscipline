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
import { LOVE_LANGUAGE_OPTIONS, type LoveLanguage } from "@/lib/couples";

export function AddRewardModal({
  open,
  saving,
  onOpenChange,
  onCreate,
}: {
  open: boolean;
  saving: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (reward: {
    title: string;
    description: string | null;
    cost_points: number;
    love_language: LoveLanguage;
  }) => Promise<boolean>;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [cost, setCost] = useState(100);
  const [loveLanguage, setLoveLanguage] = useState<LoveLanguage>("words");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const created = await onCreate({
      title: title.trim(),
      description: description.trim() || null,
      cost_points: cost,
      love_language: loveLanguage,
    });

    if (created) {
      setTitle("");
      setDescription("");
      setCost(100);
      setLoveLanguage("words");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a sweet reward</DialogTitle>
          <DialogDescription>Create something your partner can redeem.</DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="reward-title">Title</Label>
            <Input id="reward-title" value={title} onChange={(event) => setTitle(event.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="reward-description">Description</Label>
            <Textarea id="reward-description" value={description} onChange={(event) => setDescription(event.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="reward-cost">Cost</Label>
            <Input
              id="reward-cost"
              type="number"
              min={1}
              value={cost}
              onChange={(event) => setCost(Number(event.target.value))}
            />
          </div>
          <div className="space-y-2">
            <Label>Love language</Label>
            <div className="grid grid-cols-4 gap-2" role="group" aria-label="Reward love language">
              {LOVE_LANGUAGE_OPTIONS.map((option) => (
                <Button
                  key={option.value}
                  type="button"
                  size="sm"
                  variant={loveLanguage === option.value ? "default" : "outline"}
                  onClick={() => setLoveLanguage(option.value)}
                  aria-pressed={loveLanguage === option.value}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving || !title.trim()}>
              {saving ? "Adding..." : "Add reward"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
