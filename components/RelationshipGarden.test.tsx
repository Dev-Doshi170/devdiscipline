/**
 * @vitest-environment jsdom
 */

import { render } from "@testing-library/react";
import { describe, expect, test } from "vitest";

import { RelationshipGarden } from "./RelationshipGarden";

describe("RelationshipGarden", () => {
  test("vertically centers the Mauli dashboard garden content", () => {
    const { container } = render(<RelationshipGarden xp={null} />);

    const content = container.querySelector("[data-slot='card-content']");

    expect(content?.className).toContain("flex");
    expect(content?.className).toContain("flex-col");
    expect(content?.className).toContain("items-center");
    expect(content?.className).toContain("justify-center");
  });
});
