"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useUIMode } from "@/context/UIModeContext";
import { LOVE_LANGUAGE_OPTIONS, type LoveLanguage } from "@/lib/couples";
import { supabase } from "@/lib/supabase";

const DEFAULT_XP_COLOR = "#fb923c";

type Profile = {
  id: string;
  username: string | null;
  love_language: LoveLanguage | null;
  xp_color: string | null;
  last_active: string | null;
};

export default function ProfilePage() {
  const router = useRouter();
  const { isDev } = useUIMode();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/auth/login");
        return;
      }

      const { data, error: profileError } = await supabase
        .from("profiles")
        .select("id,username,love_language,xp_color,last_active")
        .eq("id", user.id)
        .single();

      if (profileError) throw profileError;

      setProfile(data as Profile);
      setLoading(false);
    }

    loadProfile().catch((loadError) => {
      setError(loadError instanceof Error ? loadError.message : "Unable to load profile.");
      setLoading(false);
    });
  }, [router]);

  async function saveLoveLanguage(loveLanguage: LoveLanguage) {
    if (!profile) return;
    setSaving(true);
    setError("");

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ love_language: loveLanguage })
      .eq("id", profile.id);

    if (updateError) {
      setError(updateError.message);
    } else {
      setProfile({ ...profile, love_language: loveLanguage });
    }

    setSaving(false);
  }

  async function saveXPColor(color: string) {
    if (!profile) return;
    setSaving(true);
    setError("");

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ xp_color: color })
      .eq("id", profile.id);

    if (updateError) {
      setError(updateError.message);
    } else {
      setProfile({ ...profile, xp_color: color });
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <p className="font-mono text-sm text-muted-foreground">Loading profile...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <p className="font-mono text-sm uppercase tracking-[0.25em] text-primary">
          {isDev ? "PROFILE" : "MAULI PROFILE"}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">
          {isDev ? "Your profile" : "Your soft little profile"}
        </h1>
      </div>
      {error && (
        <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
      <Card>
        <CardHeader>
          <CardTitle>{profile?.username ?? "Your account"}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm font-medium">Love language</p>
            <p className="text-sm text-muted-foreground">
              {isDev
                ? "Rewards matching this get a special badge for your partner."
                : "Pick the love language that makes rewards feel extra personal for your partner."}
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-4" role="group" aria-label="Profile love language">
            {LOVE_LANGUAGE_OPTIONS.map((option) => (
              <Button
                key={option.value}
                variant={profile?.love_language === option.value ? "default" : "outline"}
                disabled={saving}
                onClick={() => saveLoveLanguage(option.value)}
                aria-pressed={profile?.love_language === option.value}
              >
                {option.label}
              </Button>
            ))}
          </div>
          <div className="space-y-2 border-t border-border pt-4">
            <Label htmlFor="xp-color">Your progress bar color</Label>
            <p className="text-sm text-muted-foreground">
              {isDev
                ? "This colors your segment of the shared couple XP bar."
                : "Pick the color that shows your part of the love XP bar."}
            </p>
            <div className="flex items-center gap-3">
              <input
                id="xp-color"
                type="color"
                value={profile?.xp_color ?? DEFAULT_XP_COLOR}
                disabled={saving}
                onChange={(event) => saveXPColor(event.target.value)}
                className="h-10 w-14 cursor-pointer rounded-md border border-input bg-card p-1 disabled:cursor-not-allowed disabled:opacity-50"
              />
              <span className="font-mono text-xs text-muted-foreground">
                {profile?.xp_color ?? DEFAULT_XP_COLOR}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
