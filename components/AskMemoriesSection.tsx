"use client";

import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { MemorySource } from "@/lib/memoryEmbed";
import { cn } from "@/lib/utils";

function formatMemoryDate(value: string | null) {
  if (!value) return "Unknown date";

  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getSafeMediaHref(photoUrl: string | null, videoUrl: string | null) {
  const mediaUrl = photoUrl ?? videoUrl;
  if (!mediaUrl) return null;

  try {
    const url = new URL(mediaUrl);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

function SourceThumbnail({ source }: { source: MemorySource }) {
  const safeMediaHref = getSafeMediaHref(source.photo_url, source.video_url);

  if (!safeMediaHref) {
    return (
      <div className="flex h-20 w-full items-center justify-center rounded-lg bg-muted text-2xl">
        ✨
      </div>
    );
  }

  if (source.video_url) {
    return (
      <video
        className="h-20 w-full rounded-lg object-cover"
        muted
        preload="metadata"
        src={safeMediaHref}
        title={`${source.title} source media`}
      />
    );
  }

  return (
    // Supabase upload URLs are runtime data, so avoid Next image domain config here.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt={`${source.title} source`}
      className="h-20 w-full rounded-lg object-cover"
      src={safeMediaHref}
    />
  );
}

export function AskMemoriesSection({
  question,
  answer,
  sources,
  loading,
  searchReady,
  onQuestionChange,
  onAsk,
}: {
  question: string;
  answer: string;
  sources: MemorySource[];
  loading: boolean;
  searchReady: boolean;
  onQuestionChange: (question: string) => void;
  onAsk: () => Promise<void> | void;
}) {
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!question.trim() || loading || !searchReady) return;

    await onAsk();
  }

  return (
    <section className="rounded-3xl border border-primary/20 bg-primary/5 p-4 shadow-sm sm:p-6">
      <div className="space-y-2">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-primary">
          Ask your memories
        </p>
        <h2 className="text-2xl font-bold tracking-tight">Search the moments you saved</h2>
      </div>
      <form className="mt-4 flex flex-col gap-3 sm:flex-row" onSubmit={handleSubmit}>
        <Input
          value={question}
          onChange={(event) => onQuestionChange(event.target.value)}
          placeholder="Ask anything... e.g. Where did we go for our anniversary?"
        />
        <Button disabled={loading || !searchReady || !question.trim()} type="submit">
          <Search className="h-4 w-4" />
          {loading ? "Asking..." : "Ask"}
        </Button>
      </form>

      {!searchReady && (
        <p className="mt-3 rounded-2xl border border-border bg-card/80 p-3 text-sm text-muted-foreground">
          Add some memories first to enable search
        </p>
      )}

      {answer && (
        <div className="mt-5 rounded-2xl border border-border bg-card/90 p-4">
          <p className="text-sm leading-6">{answer}</p>
        </div>
      )}

      {sources.length > 0 && (
        <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
          {sources.map((source) => (
            <article
              key={source.id}
              className="min-w-52 rounded-2xl border border-border bg-card/90 p-3"
            >
              <SourceThumbnail source={source} />
              <div className="mt-3 space-y-2">
                <h3 className="line-clamp-1 font-semibold">{source.title}</h3>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-muted px-2 py-1 text-muted-foreground">
                    {formatMemoryDate(source.milestone_date)}
                  </span>
                  <span className="rounded-full bg-primary/10 px-2 py-1 text-primary">
                    {source.milestone_type ?? "general"}
                  </span>
                </div>
                <p className={cn("text-xs font-semibold text-primary")}>
                  {Math.round(source.similarity * 100)}% match
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
