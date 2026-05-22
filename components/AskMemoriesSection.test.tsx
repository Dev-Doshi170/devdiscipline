/**
 * @vitest-environment jsdom
 */

import { fireEvent, render, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup } from "@testing-library/react";

import { AskMemoriesSection } from "./AskMemoriesSection";

afterEach(cleanup);

describe("AskMemoriesSection", () => {
  it("submits questions and renders the answer with source cards", async () => {
    const onAsk = vi.fn().mockResolvedValue(undefined);
    const onQuestionChange = vi.fn();

    const { getByPlaceholderText, getByRole, getByText } = render(
      <AskMemoriesSection
        answer="You celebrated at the beach."
        loading={false}
        onAsk={onAsk}
        onQuestionChange={onQuestionChange}
        question="Where did we celebrate?"
        searchReady
        sources={[
          {
            id: "memory-1",
            title: "Beach anniversary",
            description: "A sunset walk.",
            photo_url: "https://example.com/beach.jpg",
            video_url: null,
            caption: "A couple smiling near the ocean.",
            milestone_date: "2025-03-12",
            milestone_type: "anniversary",
            similarity: 0.87,
          },
        ]}
      />,
    );

    fireEvent.change(getByPlaceholderText(/ask anything/i), {
      target: { value: "Where was our anniversary?" },
    });
    fireEvent.click(getByRole("button", { name: /^ask$/i }));

    await waitFor(() => expect(onAsk).toHaveBeenCalledTimes(1));
    expect(onQuestionChange).toHaveBeenCalledWith("Where was our anniversary?");
    expect(getByText("You celebrated at the beach.")).toBeInTheDocument();
    expect(getByText("Beach anniversary")).toBeInTheDocument();
    expect(getByText("87% match")).toBeInTheDocument();
  });

  it("shows the search-not-ready message when no embeddings exist", () => {
    const { getByText } = render(
      <AskMemoriesSection
        answer=""
        loading={false}
        onAsk={vi.fn()}
        onQuestionChange={vi.fn()}
        question=""
        searchReady={false}
        sources={[]}
      />,
    );

    expect(getByText("Add some memories first to enable search")).toBeInTheDocument();
  });
});
