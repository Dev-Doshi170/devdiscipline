import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";

import { ensureCouplePet } from "./couples";

describe("ensureCouplePet", () => {
  it("creates a default plant pet when a couple has no pet", async () => {
    const createdPet = {
      id: "pet-1",
      couple_id: "couple-1",
      pet_type: "plant",
      pet_name: "Love Plant",
      health: 100,
      last_fed: null,
      updated_at: "2026-05-22T00:00:00.000Z",
    };
    const selectQuery = {
      eq: vi.fn(() => selectQuery),
      maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
    };
    const insertQuery = {
      select: vi.fn(() => insertQuery),
      single: vi.fn().mockResolvedValue({ data: createdPet, error: null }),
    };
    const table = {
      select: vi.fn(() => selectQuery),
      insert: vi.fn(() => insertQuery),
    };
    const client = {
      from: vi.fn(() => table),
    } as unknown as SupabaseClient;

    const pet = await ensureCouplePet(client, "couple-1");

    expect(table.insert).toHaveBeenCalledWith({
      couple_id: "couple-1",
      pet_type: "plant",
      pet_name: "Love Plant",
      health: 100,
    });
    expect(pet).toEqual(createdPet);
  });
});
