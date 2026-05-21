import { beforeEach, describe, expect, test, vi } from "vitest";

import {
  UI_MODE_STORAGE_KEY,
  applyModeClass,
  getDefaultModeForGender,
  normalizeUIMode,
  readStoredMode,
  writeStoredMode,
} from "./uiMode";

function createStorage() {
  const values = new Map<string, string>();

  return {
    getItem: vi.fn((key: string) => values.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => {
      values.set(key, value);
    }),
    removeItem: vi.fn((key: string) => {
      values.delete(key);
    }),
  };
}

describe("ui mode helpers", () => {
  beforeEach(() => {
    const storage = createStorage();
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: storage,
    });
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        documentElement: {
          classList: {
            add: vi.fn(),
            remove: vi.fn(),
          },
        },
      },
    });
  });

  test("normalizes unknown profile values to dev", () => {
    expect(normalizeUIMode("mauli")).toBe("mauli");
    expect(normalizeUIMode("dev")).toBe("dev");
    expect(normalizeUIMode("retro")).toBe("dev");
    expect(normalizeUIMode(null)).toBe("dev");
  });

  test("maps gender to the requested default mode", () => {
    expect(getDefaultModeForGender("male")).toBe("dev");
    expect(getDefaultModeForGender("female")).toBe("mauli");
  });

  test("reads and writes the ui mode localStorage key", () => {
    writeStoredMode("mauli");

    expect(localStorage.setItem).toHaveBeenCalledWith(UI_MODE_STORAGE_KEY, "mauli");
    expect(readStoredMode()).toBe("mauli");
  });

  test("applies exactly one html mode class", () => {
    applyModeClass("mauli");

    expect(document.documentElement.classList.remove).toHaveBeenCalledWith(
      "mode-dev",
      "mode-mauli",
      "mauli-night",
    );
    expect(document.documentElement.classList.add).toHaveBeenCalledWith("mode-mauli");
  });

  test("removes legacy Mauli night class when applying a mode", () => {
    applyModeClass("mauli");

    expect(document.documentElement.classList.remove).toHaveBeenCalledWith(
      "mode-dev",
      "mode-mauli",
      "mauli-night",
    );
    expect(document.documentElement.classList.add).toHaveBeenCalledWith("mode-mauli");
  });
});
