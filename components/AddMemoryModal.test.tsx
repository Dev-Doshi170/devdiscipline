/**
 * @vitest-environment jsdom
 */

import { fireEvent, render, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AddMemoryModal } from "./AddMemoryModal";

afterEach(cleanup);

describe("AddMemoryModal", () => {
  it("collects memory details and selected media", async () => {
    const onCreate = vi.fn().mockResolvedValue(true);
    const file = new File(["image"], "anniversary.png", { type: "image/png" });
    const { getByLabelText, getByRole, getByText } = render(
      <AddMemoryModal
        indexing={false}
        open
        onCreate={onCreate}
        onOpenChange={vi.fn()}
        saving={false}
      />,
    );

    fireEvent.change(getByLabelText("Title"), { target: { value: "Anniversary" } });
    fireEvent.change(getByLabelText("Description"), {
      target: { value: "Dinner by the sea" },
    });
    fireEvent.change(getByLabelText("Milestone Type"), {
      target: { value: "anniversary" },
    });
    fireEvent.change(getByLabelText("Milestone Date"), {
      target: { value: "2025-03-12" },
    });
    fireEvent.change(getByLabelText("Photo or Video"), {
      target: { files: [file] },
    });

    expect(getByText("anniversary.png")).toBeInTheDocument();
    fireEvent.click(getByRole("button", { name: /save memory/i }));

    await waitFor(() =>
      expect(onCreate).toHaveBeenCalledWith({
        description: "Dinner by the sea",
        mediaFile: file,
        milestoneDate: "2025-03-12",
        milestoneType: "anniversary",
        title: "Anniversary",
      }),
    );
  });

  it("shows AI indexing progress while generating captions", () => {
    const { getByText } = render(
      <AddMemoryModal
        indexing
        open
        onCreate={vi.fn()}
        onOpenChange={vi.fn()}
        saving
      />,
    );

    expect(getByText("Generating AI caption...")).toBeInTheDocument();
  });
});
