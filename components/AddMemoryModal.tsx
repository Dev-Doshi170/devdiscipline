"use client";

import { useEffect, useMemo, useState } from "react";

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

export type MilestoneType =
  | "general"
  | "anniversary"
  | "travel"
  | "milestone"
  | "date night"
  | "other";

export type AddMemoryInput = {
  title: string;
  description: string | null;
  milestoneType: MilestoneType;
  milestoneDate: string;
  mediaFile: File | null;
};

const milestoneTypes: MilestoneType[] = [
  "general",
  "anniversary",
  "travel",
  "milestone",
  "date night",
  "other",
];

function getToday() {
  return new Date().toISOString().slice(0, 10);
}

function formatFileSize(file: File) {
  if (file.size < 1024 * 1024) return `${Math.max(1, Math.round(file.size / 1024))} KB`;

  return `${(file.size / (1024 * 1024)).toFixed(1)} MB`;
}

export function AddMemoryModal({
  open,
  saving,
  indexing,
  onOpenChange,
  onCreate,
  error,
}: {
  open: boolean;
  saving: boolean;
  indexing: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (memory: AddMemoryInput) => Promise<boolean>;
  error?: string;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [milestoneType, setMilestoneType] = useState<MilestoneType>("general");
  const [milestoneDate, setMilestoneDate] = useState(getToday);
  const [mediaFile, setMediaFile] = useState<File | null>(null);

  const previewUrl = useMemo(
    () => (mediaFile ? URL.createObjectURL(mediaFile) : null),
    [mediaFile],
  );

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;

    const created = await onCreate({
      description: description.trim() || null,
      mediaFile,
      milestoneDate,
      milestoneType,
      title: title.trim(),
    });

    if (created) {
      setTitle("");
      setDescription("");
      setMilestoneType("general");
      setMilestoneDate(getToday());
      setMediaFile(null);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Memory</DialogTitle>
          <DialogDescription>
            Save a moment with optional media and make it searchable with AI.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="memory-title">Title</Label>
            <Input
              id="memory-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="memory-description">Description</Label>
            <Textarea
              id="memory-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="memory-type">Milestone Type</Label>
              <select
                id="memory-type"
                className="flex h-10 w-full rounded-[var(--radius)] border border-input bg-card/80 px-3 py-2 text-sm shadow-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                value={milestoneType}
                onChange={(event) => setMilestoneType(event.target.value as MilestoneType)}
              >
                {milestoneTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="memory-date">Milestone Date</Label>
              <Input
                id="memory-date"
                type="date"
                value={milestoneDate}
                onChange={(event) => setMilestoneDate(event.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="memory-media">Photo or Video</Label>
            <Input
              id="memory-media"
              accept="image/*,video/*"
              type="file"
              onChange={(event) => setMediaFile(event.target.files?.[0] ?? null)}
            />
          </div>
          {mediaFile && (
            <div className="rounded-2xl border border-border bg-card/70 p-3">
              {previewUrl && mediaFile.type.startsWith("video/") && (
                <video
                  className="aspect-video w-full rounded-xl object-cover"
                  controls
                  preload="metadata"
                  src={previewUrl}
                  title="Selected memory preview"
                />
              )}
              {previewUrl && mediaFile.type.startsWith("image/") && (
                // Object URLs are local previews, so avoid Next image handling.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  alt="Selected memory preview"
                  className="max-h-64 w-full rounded-xl object-cover"
                  src={previewUrl}
                />
              )}
              <div className="mt-3 flex flex-wrap gap-2 text-sm text-muted-foreground">
                <span className="font-medium text-foreground">{mediaFile.name}</span>
                <span>{formatFileSize(mediaFile)}</span>
              </div>
            </div>
          )}
          {indexing && (
            <p className="rounded-2xl border border-primary/20 bg-primary/5 p-3 text-sm text-primary">
              Generating AI caption...
            </p>
          )}
          {error && (
            <p className="rounded-2xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving || !title.trim()}>
              {saving ? "Saving memory..." : "Save Memory"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
