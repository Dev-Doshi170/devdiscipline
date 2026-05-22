/**
 * @vitest-environment jsdom
 */

import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup } from "@testing-library/react";

import MemoriesPage from "./page";

const replace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
}));

vi.mock("@/lib/couples", async () => {
  const actual = await vi.importActual<typeof import("@/lib/couples")>("@/lib/couples");

  return {
    ...actual,
    getCurrentCouple: vi.fn().mockResolvedValue({ id: "couple-1" }),
  };
});

vi.mock("@/lib/coupleXP", async () => {
  const actual = await vi.importActual<typeof import("@/lib/coupleXP")>("@/lib/coupleXP");

  return {
    ...actual,
    fetchCoupleXP: vi.fn().mockResolvedValue({ total_xp: 0 }),
  };
});

function queryResult(data: unknown) {
  const query = {
    eq: () => query,
    gte: () => query,
    in: () => query,
    insert: () => query,
    is: () => query,
    lte: () => query,
    order: () => query,
    select: () => query,
    single: () => query,
    update: () => query,
    then: (resolve: (value: { data: unknown; error: null }) => unknown) =>
      Promise.resolve({ data, error: null }).then(resolve),
  };

  return query;
}

const memories = [
  {
    id: "memory-1",
    couple_id: "couple-1",
    title: "Beach day",
    description: "A sunny walk",
    milestone_type: "date",
    photo_url: null,
    video_url: null,
    caption: null,
    embedding: null,
    milestone_date: "2026-05-01",
    created_at: "2026-05-01T00:00:00Z",
  },
];

vi.mock("@/lib/supabase", () => ({
  supabase: {
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: { id: "user-1" } } }),
    },
    from: (table: string) => {
      if (table === "memory_timeline") return queryResult(memories);
      if (table === "secret_messages") return queryResult([]);
      if (table === "habit_logs") return queryResult([]);
      if (table === "habits") return queryResult([]);
      if (table === "xp_log") return queryResult([]);

      return queryResult([]);
    },
    storage: {
      from: () => ({
        getPublicUrl: () => ({ data: { publicUrl: "https://example.com/media.jpg" } }),
        upload: vi.fn().mockResolvedValue({ error: null }),
      }),
    },
  },
}));

afterEach(() => {
  cleanup();
  replace.mockClear();
});

describe("MemoriesPage", () => {
  it("keeps memory search visible without exposing temporary backfill controls", async () => {
    render(<MemoriesPage />);

    await waitFor(() => {
      expect(screen.getByText("Search the moments you saved")).toBeInTheDocument();
    });

    expect(screen.queryByText("Temporary admin backfill")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /backfill memory embeddings/i }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/total processed/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/success count/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/failed count/i)).not.toBeInTheDocument();
  });
});
