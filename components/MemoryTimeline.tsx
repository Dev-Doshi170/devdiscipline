"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useUIMode } from "@/context/UIModeContext";
import type { MemoryEntry } from "@/lib/couples";
import { cn } from "@/lib/utils";

const videoExtensions = [".mp4", ".webm", ".ogg", ".mov", ".m4v"];

function getSafeMediaHref(photoUrl: string | null) {
  if (!photoUrl) return null;

  try {
    const url = new URL(photoUrl);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

export function MemoryTimeline({
  memories,
  saving,
  onCreate,
}: {
  memories: MemoryEntry[];
  saving: boolean;
  onCreate: (entry: {
    title: string;
    description: string | null;
    media_file: File | null;
  }) => Promise<boolean>;
}) {
  const { isDev } = useUIMode();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [mediaFile, setMediaFile] = useState<File | null>(null);

  return (
    <div className="space-y-6">
      <form
        className="mode-card space-y-3 p-4"
        onSubmit={async (event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const created = await onCreate({
            title: title.trim(),
            description: description.trim() || null,
            media_file: mediaFile,
          });

          if (created) {
            setTitle("");
            setDescription("");
            setMediaFile(null);
            form.reset();
          }
        }}
      >
        <h2 className={cn("font-semibold", isDev && "mode-label text-sm text-orange-400")}>
          {isDev ? "WRITE_MEMORY_LOG" : "Save a little memory"}
        </h2>
        <Input placeholder="Title" value={title} onChange={(event) => setTitle(event.target.value)} required />
        <Textarea placeholder="Description" value={description} onChange={(event) => setDescription(event.target.value)} />
        <label className="block space-y-2 text-sm font-medium">
          <span>Memory photo or video</span>
          <Input
            accept="image/*,video/*"
            aria-label="Memory photo or video"
            type="file"
            onChange={(event) => setMediaFile(event.target.files?.[0] ?? null)}
          />
        </label>
        <Button disabled={saving || !title.trim()}>
          <Plus className="h-4 w-4" />
          {saving ? "Adding..." : isDev ? "Add memory" : "Save memory"}
        </Button>
      </form>

      <div className={cn("space-y-4", isDev ? "border-l border-border pl-4" : "grid gap-5 border-0 pl-0 sm:grid-cols-2")}>
        {memories.map((memory, index) => {
          const safeMediaHref = getSafeMediaHref(memory.photo_url);
          const isVideo = safeMediaHref
            ? videoExtensions.some((extension) =>
                new URL(safeMediaHref).pathname.toLowerCase().endsWith(extension),
              )
            : false;

          return (
            <article
              key={memory.id}
              className={cn(
                "relative p-4",
                isDev ? "mode-card" : "mauli-polaroid",
                !isDev && (index % 2 === 0 ? "-rotate-1" : "rotate-1"),
              )}
            >
              {isDev && (
                <span className="absolute -left-[1.6rem] top-5 h-3 w-3 rounded-full bg-primary" />
              )}
              <p className="font-mono text-xs text-muted-foreground">{memory.milestone_date}</p>
              <h3 className={cn("mt-1 font-semibold", !isDev && "font-['Pacifico'] text-xl text-pink-500")}>
                {memory.title}
              </h3>
              {memory.description && (
                <p className="mt-2 text-sm text-muted-foreground">{memory.description}</p>
              )}
              {!isDev && <span className="absolute right-3 top-3 text-xl">💖</span>}
              {safeMediaHref && (
                isVideo ? (
                  <video
                    className="mt-3 aspect-video w-full rounded-lg border border-border object-cover"
                    controls
                    preload="metadata"
                    src={safeMediaHref}
                    title={`${memory.title} media`}
                  />
                ) : (
                  // Supabase upload URLs are runtime data, so avoid Next image domain config here.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    alt={`${memory.title} memory`}
                    className="mt-3 max-h-72 w-full rounded-lg border border-border object-cover"
                    src={safeMediaHref}
                    title={`${memory.title} media`}
                  />
                )
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
