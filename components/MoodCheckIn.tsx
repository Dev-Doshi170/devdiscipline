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
import { Label } from "@/components/ui/label";

const moodOptions = [
  { value: "happy", label: "😊 Happy" },
  { value: "sad", label: "😢 Sad" },
  { value: "stressed", label: "😤 Stressed" },
  { value: "excited", label: "🤩 Excited" },
  { value: "tired", label: "😴 Tired" },
  { value: "calm", label: "😌 Calm" },
];

export function MoodCheckIn({
  open,
  saving,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  saving: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (mood: string, energy: number) => Promise<void>;
}) {
  const [mood, setMood] = useState("happy");
  const [energy, setEnergy] = useState(3);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>How is your heart today?</DialogTitle>
          <DialogDescription>
            Share a tiny mood note for your soft evening check-in.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {moodOptions.map((option) => (
              <Button
                key={option.value}
                type="button"
                variant={mood === option.value ? "default" : "outline"}
                aria-pressed={mood === option.value}
                onClick={() => setMood(option.value)}
              >
                {option.label}
              </Button>
            ))}
          </div>
          <div className="space-y-2">
            <Label htmlFor="energy">Energy: {energy}</Label>
            <input
              id="energy"
              type="range"
              min={1}
              max={5}
              value={energy}
              onChange={(event) => setEnergy(Number(event.target.value))}
              className="w-full"
            />
          </div>
        </div>
        <DialogFooter>
          <Button disabled={saving} onClick={() => onSave(mood, energy)}>
            {saving ? "Saving..." : "Save mood softly"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
