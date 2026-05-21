/**
 * @vitest-environment jsdom
 */

import { render } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";

import { CozySkyOverlay } from "./CozySkyOverlay";

const uiModeState = vi.hoisted(() => ({
  currentMode: "mauli",
}));

vi.mock("@/context/UIModeContext", () => ({
  useUIMode: () => uiModeState,
}));

describe("CozySkyOverlay", () => {
  afterEach(() => {
    uiModeState.currentMode = "mauli";
    document.documentElement.className = "";
  });

  test("keeps Mauli decorative blobs out of document layout", () => {
    const { container } = render(<CozySkyOverlay />);

    const blobs = Array.from(container.querySelectorAll(".mauli-blob"));

    expect(blobs).toHaveLength(2);
    for (const blob of blobs) {
      expect(blob.className).toContain("fixed");
      expect(blob.className).toContain("pointer-events-none");
      expect(blob.className).toContain("z-0");
    }
  });

  test("does not render Mauli overlay decorations in dev mode", () => {
    uiModeState.currentMode = "dev";

    const { container } = render(<CozySkyOverlay />);

    expect(container.querySelector(".mauli-blob")).toBeNull();
  });

  test("keeps Mauli mode light-only at night", () => {
    vi.useFakeTimers();

    try {
      vi.setSystemTime(new Date("2026-05-20T22:00:00"));

      const { container } = render(<CozySkyOverlay />);

      expect(document.documentElement.classList.contains("mauli-night")).toBe(false);
      expect(container.querySelector(".mauli-star")).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});
