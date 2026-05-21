import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

const projectRoot = join(__dirname, "..");

function readProjectFile(path: string) {
  return readFileSync(join(projectRoot, path), "utf8");
}

describe("affection-drop XP removal", () => {
  it("does not award random affection-drop XP from app flows", () => {
    const dashboard = readProjectFile("app/dashboard/page.tsx");
    const quests = readProjectFile("app/quests/page.tsx");

    expect(dashboard).not.toContain('reason: "affection_drop"');
    expect(quests).not.toContain('reason: "affection_drop"');
    expect(dashboard).not.toContain("pickAffectionDrop");
    expect(quests).not.toContain("pickAffectionDrop");
  });

  it("includes one Supabase cleanup migration for historical affection-drop XP", () => {
    const migration = readProjectFile("supabase-migrations/16_remove_affection_drop_xp.sql");

    expect(migration).toContain("reason = 'affection_drop'");
    expect(migration).toContain("delete from xp_log");
  });
});
