/**
 * @vitest-environment jsdom
 */

import { fireEvent, render, waitFor } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";

import { MemoryTimeline } from "./MemoryTimeline";

const uiModeState = vi.hoisted(() => ({
  isDev: true,
}));

vi.mock("@/context/UIModeContext", () => ({
  useUIMode: () => uiModeState,
}));

describe("MemoryTimeline", () => {
  test("uses a direct media file picker when creating memories", async () => {
    const onCreate = vi.fn().mockResolvedValue(true);
    const file = new File(["memory"], "date-night.png", { type: "image/png" });
    const { getByLabelText, getByPlaceholderText, queryByPlaceholderText, getByRole } =
      render(<MemoryTimeline memories={[]} saving={false} onCreate={onCreate} />);

    fireEvent.change(getByPlaceholderText("Title"), { target: { value: "Date night" } });
    fireEvent.change(getByLabelText("Memory photo or video"), {
      target: { files: [file] },
    });
    fireEvent.click(getByRole("button", { name: /add memory/i }));

    await waitFor(() => {
      expect(onCreate).toHaveBeenCalledWith({
        title: "Date night",
        description: null,
        media_file: file,
      });
    });
    expect(queryByPlaceholderText("Photo URL")).toBeNull();
  });

  test("renders uploaded video media in the timeline", () => {
    const { getByTitle } = render(
      <MemoryTimeline
        saving={false}
        onCreate={vi.fn()}
        memories={[
          {
            id: "memory-1",
            couple_id: "couple-1",
            title: "Movie night",
            description: null,
            milestone_type: "manual",
            photo_url: "https://example.com/memories/movie-night.mp4",
            milestone_date: "2026-05-21",
            created_at: "2026-05-21T00:00:00Z",
          },
        ]}
      />,
    );

    expect(getByTitle("Movie night media").tagName).toBe("VIDEO");
  });
});
