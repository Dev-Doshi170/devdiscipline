/**
 * @vitest-environment jsdom
 */

import { render } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";

import { CoupleXPBanner } from "./CoupleXPBanner";

const uiModeState = vi.hoisted(() => ({
  isDev: false,
}));

vi.mock("@/context/UIModeContext", () => ({
  useUIMode: () => uiModeState,
}));

describe("CoupleXPBanner", () => {
  test("centers Mauli card content so it aligns with neighboring soft-mode cards", () => {
    const { container } = render(<CoupleXPBanner xp={null} />);

    const content = container.querySelector(
      ".mauli-sticker-card [data-slot='card-content']",
    );
    const header = content?.firstElementChild;

    expect(content?.className).toContain("text-center");
    expect(content?.className).toContain("items-center");
    expect(header?.className).toContain("items-center");
    expect(header?.className).not.toContain("sm:flex-row");
  });

  test("splits progress fill by each partner's contribution colors", () => {
    const { getByTestId } = render(
      <CoupleXPBanner
        xp={{ couple_id: "couple-1", total_xp: 100, level: 1 }}
        contributions={{
          currentUserXp: 40,
          partnerXp: 60,
          currentUserColor: "#fb923c",
          partnerColor: "#f9a8d4",
        }}
      />,
    );

    const currentUserSegment = getByTestId("current-user-xp-segment");
    const partnerSegment = getByTestId("partner-xp-segment");

    expect(currentUserSegment.style.width).toBe("20%");
    expect(currentUserSegment.style.backgroundColor).toBe("rgb(251, 146, 60)");
    expect(partnerSegment.style.width).toBe("30%");
    expect(partnerSegment.style.backgroundColor).toBe("rgb(249, 168, 212)");
  });
});
