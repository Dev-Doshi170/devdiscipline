/**
 * @vitest-environment jsdom
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, test, vi } from "vitest";

import { MemoryTimeline } from "./MemoryTimeline";
import type { Tables } from "@/database.types";

const uiModeState = vi.hoisted(() => ({
  isDev: true,
}));

vi.mock("@/context/UIModeContext", () => ({
  useUIMode: () => uiModeState,
}));

afterEach(cleanup);

describe("MemoryTimeline", () => {
  const baseMemory: Tables<"memory_timeline"> = {
    caption: "Two people laughing during a cozy movie night.",
    couple_id: "couple-1",
    created_at: "2026-05-21T00:00:00Z",
    description: "We watched our favorite movie and made popcorn.",
    embedding: "[0.1,0.2]",
    id: "memory-1",
    milestone_date: "2026-05-21",
    milestone_type: "date night",
    photo_url: null,
    title: "Movie night",
    video_url: "https://example.com/memories/movie-night.mp4",
  };

  test("renders uploaded video memories with timeline badges and overlays", () => {
    const { getByText, getByTitle } = render(<MemoryTimeline memories={[baseMemory]} />);

    expect(getByTitle("Movie night media").tagName).toBe("VIDEO");
    expect(getByText("date night")).toBeInTheDocument();
    expect(getByText("AI")).toBeInTheDocument();
    expect(getByText("▶")).toBeInTheDocument();
    expect(getByText("May 21, 2026")).toBeInTheDocument();
  });

  test("expands a memory card to show full media and AI summary", async () => {
    const { getByRole, getByText } = render(<MemoryTimeline memories={[baseMemory]} />);

    fireEvent.click(getByRole("button", { name: /expand movie night/i }));

    await waitFor(() => {
      expect(getByText("AI Summary")).toBeInTheDocument();
      expect(getByText("Two people laughing during a cozy movie night.")).toBeInTheDocument();
    });
  });

  test("renders the requested empty state", () => {
    const { getByText } = render(<MemoryTimeline memories={[]} />);

    expect(getByText("No memories yet. Add your first memory above ❤️")).toBeInTheDocument();
  });
});
