/**
 * @vitest-environment jsdom
 */

import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";

import { PartnerNameBanner } from "./PartnerNameBanner";

const uiModeState = vi.hoisted(() => ({
  isDev: false,
}));

vi.mock("@/context/UIModeContext", () => ({
  useUIMode: () => uiModeState,
}));

describe("PartnerNameBanner", () => {
  test("shows the partner username when available", () => {
    render(<PartnerNameBanner partnerName="Priya" />);

    expect(screen.getByText("Partner connected")).toBeInTheDocument();
    expect(screen.getByText("You are tracking today with Priya.")).toBeInTheDocument();
  });

  test("falls back when the partner username is missing", () => {
    render(<PartnerNameBanner partnerName={null} />);

    expect(screen.getByText("You are tracking today with your partner.")).toBeInTheDocument();
  });
});
