import type { SupabaseClient } from "@supabase/supabase-js";

export const UI_MODE_STORAGE_KEY = "ui_mode";
export const SOUND_ENABLED_STORAGE_KEY = "devdiscipline_sound_enabled";

export type UIMode = "dev" | "mauli";
export type Gender = "male" | "female";

export function normalizeUIMode(value: unknown): UIMode {
  return value === "mauli" ? "mauli" : "dev";
}

export function getDefaultModeForGender(gender: Gender): UIMode {
  return gender === "female" ? "mauli" : "dev";
}

export function readStoredMode(): UIMode {
  if (!globalThis.localStorage) return "dev";

  return normalizeUIMode(globalThis.localStorage.getItem(UI_MODE_STORAGE_KEY));
}

export function writeStoredMode(mode: UIMode) {
  if (!globalThis.localStorage) return;

  globalThis.localStorage.setItem(UI_MODE_STORAGE_KEY, mode);
}

export function applyModeClass(mode: UIMode) {
  if (typeof document === "undefined") return;

  document.documentElement.classList.remove("mode-dev", "mode-mauli", "mauli-night");
  document.documentElement.classList.add(`mode-${mode}`);
}

export function readSoundEnabled() {
  if (!globalThis.localStorage) return false;

  return globalThis.localStorage.getItem(SOUND_ENABLED_STORAGE_KEY) === "true";
}

export function writeSoundEnabled(enabled: boolean) {
  if (!globalThis.localStorage) return;

  globalThis.localStorage.setItem(SOUND_ENABLED_STORAGE_KEY, String(enabled));
}

export async function fetchProfileMode(
  client: SupabaseClient,
  userId: string,
): Promise<UIMode | null> {
  const { data, error } = await client
    .from("profiles")
    .select("ui_mode")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw error;
  if (!data?.ui_mode) return null;

  return normalizeUIMode(data.ui_mode);
}

export async function updateProfileMode(
  client: SupabaseClient,
  userId: string,
  mode: UIMode,
) {
  const { error } = await client.from("profiles").update({ ui_mode: mode }).eq("id", userId);

  if (error) throw error;
}
