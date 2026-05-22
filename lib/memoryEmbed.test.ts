/**
 * @vitest-environment jsdom
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

const supabaseMocks = vi.hoisted(() => ({
  eq: vi.fn(),
  from: vi.fn(),
  getPublicUrl: vi.fn(),
  maybeSingle: vi.fn(),
  rpc: vi.fn(),
  select: vi.fn(),
  selectEq: vi.fn(),
  storageFrom: vi.fn(),
  update: vi.fn(),
  upload: vi.fn(),
}));

vi.mock("@/lib/supabase", () => ({
  supabase: {
    from: supabaseMocks.from,
    rpc: supabaseMocks.rpc,
    storage: {
      from: supabaseMocks.storageFrom,
    },
  },
}));

describe("memory RAG helpers", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_OPENROUTER_API_KEY = "openrouter-key";
    process.env.NEXT_PUBLIC_GROK_API_KEY = "grok-key";

    supabaseMocks.eq.mockResolvedValue({ error: null });
    supabaseMocks.maybeSingle.mockResolvedValue({ data: null, error: null });
    supabaseMocks.selectEq.mockReturnValue({ maybeSingle: supabaseMocks.maybeSingle });
    supabaseMocks.select.mockReturnValue({ eq: supabaseMocks.selectEq });
    supabaseMocks.update.mockReturnValue({ eq: supabaseMocks.eq });
    supabaseMocks.from.mockReturnValue({
      select: supabaseMocks.select,
      update: supabaseMocks.update,
    });
    supabaseMocks.upload.mockResolvedValue({ error: null });
    supabaseMocks.getPublicUrl.mockReturnValue({
      data: { publicUrl: "https://cdn.example.com/memory.mp4" },
    });
    supabaseMocks.storageFrom.mockReturnValue({
      getPublicUrl: supabaseMocks.getPublicUrl,
      upload: supabaseMocks.upload,
    });
    supabaseMocks.rpc.mockResolvedValue({ data: [], error: null });
    global.fetch = vi.fn();
  });

  it("requests OpenRouter embeddings with the required client headers", async () => {
    (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
      json: async () => ({ data: [{ embedding: [0.1, 0.2] }] }),
    });
    const { embedText } = await import("./memoryEmbed");

    await expect(embedText("first date")).resolves.toEqual([0.1, 0.2]);

    expect(global.fetch).toHaveBeenCalledWith(
      "https://openrouter.ai/api/v1/embeddings",
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer openrouter-key",
          "Content-Type": "application/json",
          "HTTP-Referer": window.location.origin,
          "X-Title": "Memory RAG",
        }),
      }),
    );
  });

  it("throws the full OpenRouter response JSON when an embedding is missing", async () => {
    (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
      json: async () => ({ error: { message: "no embedding" } }),
    });
    const { embedText } = await import("./memoryEmbed");

    await expect(embedText("missing")).rejects.toThrow(
      JSON.stringify({ error: { message: "no embedding" } }),
    );
  });

  it("returns an empty caption instead of throwing when media captioning fails", async () => {
    (global.fetch as ReturnType<typeof vi.fn>).mockRejectedValue(new Error("network down"));
    const { captionMedia } = await import("./memoryEmbed");

    await expect(
      captionMedia(new File(["image"], "memory.png", { type: "image/png" })),
    ).resolves.toBe("");
  });

  it("uploads video memories and updates caption, embedding, and video_url", async () => {
    (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
      json: async () => ({ data: [{ embedding: [0.3, 0.4] }] }),
    });
    const { saveMemoryWithEmbedding } = await import("./memoryEmbed");
    const file = new File(["video"], "clip.mp4", { type: "video/mp4" });

    await saveMemoryWithEmbedding({
      caption: "A cheerful dinner video.",
      coupleId: "couple-1",
      description: "Dinner together",
      mediaFile: file,
      memoryId: "memory-1",
      title: "Date night",
    });

    expect(supabaseMocks.storageFrom).toHaveBeenCalledWith("memory-videos");
    expect(supabaseMocks.upload).toHaveBeenCalledWith("couple-1/memory-1.mp4", file, {
      cacheControl: "3600",
      contentType: "video/mp4",
      upsert: true,
    });
    expect(supabaseMocks.update).toHaveBeenCalledWith({
      caption: "A cheerful dinner video.",
      embedding: [0.3, 0.4],
      video_url: "https://cdn.example.com/memory.mp4",
    });
    expect(supabaseMocks.eq).toHaveBeenCalledWith("id", "memory-1");
  });

  it("reuses an existing video_url instead of uploading a video twice", async () => {
    (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
      json: async () => ({ data: [{ embedding: [0.7, 0.8] }] }),
    });
    supabaseMocks.maybeSingle.mockResolvedValue({
      data: { video_url: "https://cdn.example.com/pre-uploaded.mp4" },
      error: null,
    });
    const { saveMemoryWithEmbedding } = await import("./memoryEmbed");
    const file = new File(["video"], "clip.mp4", { type: "video/mp4" });

    await saveMemoryWithEmbedding({
      caption: "A quiet beach clip.",
      coupleId: "couple-1",
      description: "Beach walk",
      mediaFile: file,
      memoryId: "memory-1",
      title: "Beach",
    });

    expect(supabaseMocks.upload).not.toHaveBeenCalled();
    expect(supabaseMocks.update).toHaveBeenCalledWith({
      caption: "A quiet beach clip.",
      embedding: [0.7, 0.8],
      video_url: "https://cdn.example.com/pre-uploaded.mp4",
    });
  });

  it("queries matching memories and answers from Grok using scoped sources", async () => {
    (global.fetch as ReturnType<typeof vi.fn>)
      .mockResolvedValueOnce({
        json: async () => ({ data: [{ embedding: [0.5, 0.6] }] }),
      })
      .mockResolvedValueOnce({
        json: async () => ({
          choices: [{ message: { content: "You went to the beach on May 1." } }],
        }),
      });
    const source = {
      caption: "A sunny beach selfie.",
      description: "We watched the sunset.",
      id: "memory-1",
      milestone_date: "2026-05-01",
      milestone_type: "trip",
      photo_url: "https://example.com/beach.jpg",
      similarity: 0.91,
      title: "Beach day",
      video_url: null,
    };
    supabaseMocks.rpc.mockResolvedValue({ data: [source], error: null });
    const { queryMemories } = await import("./memoryEmbed");

    const result = await queryMemories("Where did we watch a sunset?", "couple-1");

    expect(supabaseMocks.rpc).toHaveBeenCalledWith("match_memories", {
      match_count: 5,
      match_couple_id: "couple-1",
      query_embedding: [0.5, 0.6],
    });
    const [, chatRequest] = (global.fetch as ReturnType<typeof vi.fn>).mock.calls.at(-1) ?? [];
    const chatBody = JSON.parse(String((chatRequest as RequestInit).body));
    expect(chatBody.messages[0].content).toContain('Memory 1: "Beach day"');
    expect(result).toEqual({
      answer: "You went to the beach on May 1.",
      sources: [source],
    });
  });
});
