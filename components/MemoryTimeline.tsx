"use client";

import { useState } from "react";

import type { Tables } from "@/database.types";
import { cn } from "@/lib/utils";

type MemoryRow = Tables<"memory_timeline">;

const milestoneStyles: Record<string, { accent: string; badge: string; fallback: string }> = {
  anniversary: {
    accent: "border-l-rose-400",
    badge: "bg-rose-500/15 text-rose-600 dark:text-rose-300",
    fallback: "💗",
  },
  travel: {
    accent: "border-l-blue-400",
    badge: "bg-blue-500/15 text-blue-600 dark:text-blue-300",
    fallback: "✈️",
  },
  milestone: {
    accent: "border-l-purple-400",
    badge: "bg-purple-500/15 text-purple-600 dark:text-purple-300",
    fallback: "🏆",
  },
  "date night": {
    accent: "border-l-amber-400",
    badge: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    fallback: "🌙",
  },
  general: {
    accent: "border-l-muted-foreground",
    badge: "bg-muted text-muted-foreground",
    fallback: "✨",
  },
  other: {
    accent: "border-l-teal-400",
    badge: "bg-teal-500/15 text-teal-600 dark:text-teal-300",
    fallback: "🫶",
  },
};

function getMilestoneStyle(type: string | null) {
  return milestoneStyles[type ?? "general"] ?? milestoneStyles.other;
}

function formatMemoryDate(value: string | null) {
  if (!value) return "Unknown date";

  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function getSafeMediaHref(memory: MemoryRow) {
  const mediaUrl = memory.photo_url ?? memory.video_url;
  if (!mediaUrl) return null;

  try {
    const url = new URL(mediaUrl);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

function MemoryThumbnail({ memory }: { memory: MemoryRow }) {
  const safeMediaHref = getSafeMediaHref(memory);
  const style = getMilestoneStyle(memory.milestone_type);

  return (
    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-border bg-muted sm:h-28 sm:w-32">
      {!safeMediaHref && (
        <div className="flex h-full w-full items-center justify-center text-3xl">
          {style.fallback}
        </div>
      )}
      {safeMediaHref && memory.video_url && (
        <video
          className="h-full w-full object-cover"
          muted
          preload="metadata"
          src={safeMediaHref}
          title={`${memory.title} media`}
        />
      )}
      {safeMediaHref && memory.photo_url && (
        // Supabase upload URLs are runtime data, so avoid Next image domain config here.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt={`${memory.title} memory`}
          className="h-full w-full object-cover"
          src={safeMediaHref}
          title={`${memory.title} media`}
        />
      )}
      {memory.caption && (
        <span className="absolute left-2 top-2 rounded-full bg-background/90 px-2 py-0.5 text-[10px] font-bold text-primary">
          AI
        </span>
      )}
      {memory.video_url && (
        <span className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-background/90 text-xs font-bold">
          ▶
        </span>
      )}
    </div>
  );
}

export function MemoryTimeline({ memories }: { memories: MemoryRow[] }) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (memories.length === 0) {
    return (
      <section className="rounded-3xl border border-dashed border-border bg-card/60 p-8 text-center text-muted-foreground">
        No memories yet. Add your first memory above ❤️
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-primary">
          Memory timeline
        </p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight">Newest first</h2>
      </div>
      <div className="space-y-4">
        {memories.map((memory) => {
          const style = getMilestoneStyle(memory.milestone_type);
          const expanded = expandedId === memory.id;
          const safeMediaHref = getSafeMediaHref(memory);
          return (
            <button
              key={memory.id}
              type="button"
              aria-label={`${expanded ? "Collapse" : "Expand"} ${memory.title}`}
              onClick={() => setExpandedId(expanded ? null : memory.id)}
              className={cn(
                "mode-card w-full border-l-4 p-4 text-left transition-all hover:-translate-y-0.5",
                style.accent,
              )}
            >
              <div className="flex gap-4">
                <MemoryThumbnail memory={memory} />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold">{memory.title}</h3>
                    <span className={cn("rounded-full px-2 py-1 text-xs font-semibold", style.badge)}>
                      {memory.milestone_type ?? "general"}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {formatMemoryDate(memory.milestone_date)}
                  </p>
                  {memory.description && (
                    <p className={cn("text-sm text-muted-foreground", !expanded && "line-clamp-2")}>
                      {memory.description}
                    </p>
                  )}
                </div>
              </div>
              {expanded && (
                <div className="mt-4 space-y-4">
                  {safeMediaHref && memory.video_url && (
                    <video
                      className="aspect-video w-full rounded-2xl border border-border object-cover"
                      controls
                      preload="metadata"
                      src={safeMediaHref}
                      title={`${memory.title} full media`}
                    />
                  )}
                  {safeMediaHref && memory.photo_url && (
                    // Supabase upload URLs are runtime data, so avoid Next image domain config here.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      alt={`${memory.title} full memory`}
                      className="max-h-[32rem] w-full rounded-2xl border border-border object-cover"
                      src={safeMediaHref}
                    />
                  )}
                  {memory.caption && (
                    <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
                      <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                        AI Summary
                      </p>
                      <p className="mt-2 text-sm text-muted-foreground">{memory.caption}</p>
                    </div>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
