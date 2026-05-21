"use client";

import { Copy, HeartHandshake } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  acceptInviteCode,
  createInvite,
  getCurrentCouple,
  type PetType,
} from "@/lib/couples";
import { supabase } from "@/lib/supabase";

export default function CoupleConnectPage() {
  const router = useRouter();
  const [userId, setUserId] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [partnerCode, setPartnerCode] = useState("");
  const [coupleName, setCoupleName] = useState("");
  const [petType, setPetType] = useState<PetType>("plant");
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/auth/login");
        return;
      }

      setUserId(user.id);
      setConnected(Boolean(await getCurrentCouple(supabase, user.id)));
      setLoading(false);
    }

    load().catch((loadError) => {
      setError(loadError instanceof Error ? loadError.message : "Unable to load.");
      setLoading(false);
    });
  }, [router]);

  async function handleInvite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const invite = await createInvite(supabase, userId, inviteEmail.trim());
      setInviteCode(invite.code);
    } catch (inviteError) {
      setError(inviteError instanceof Error ? inviteError.message : "Unable to create invite.");
    } finally {
      setSaving(false);
    }
  }

  async function handleAccept(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      await acceptInviteCode({
        client: supabase,
        userId,
        code: partnerCode.trim(),
        coupleName,
        petType,
      });
      setConnected(true);
    } catch (acceptError) {
      setError(acceptError instanceof Error ? acceptError.message : "Unable to accept invite.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <p className="font-mono text-sm text-muted-foreground">Loading couple setup...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <p className="font-mono text-sm uppercase tracking-[0.25em] text-primary">
          Couple
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Connect with your partner</h1>
      </div>

      {error && (
        <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {connected ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 p-10 text-center">
            <HeartHandshake className="h-12 w-12 text-primary" />
            <div>
              <h2 className="text-xl font-semibold">You are connected</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Couple features are unlocked across the app.
              </p>
            </div>
            <Button onClick={() => router.push("/dashboard")}>Go to dashboard</Button>
          </CardContent>
        </Card>
      ) : (
        <section className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Invite Partner</CardTitle>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={handleInvite}>
                <div className="space-y-2">
                  <Label htmlFor="receiver-email">Partner email</Label>
                  <Input
                    id="receiver-email"
                    type="email"
                    value={inviteEmail}
                    onChange={(event) => setInviteEmail(event.target.value)}
                    required
                  />
                </div>
                <Button disabled={saving || !inviteEmail.trim()}>
                  {saving ? "Generating..." : "Generate 6-digit code"}
                </Button>
              </form>
              {inviteCode && (
                <div className="mt-5 rounded-lg border border-border p-4">
                  <p className="text-sm text-muted-foreground">Share this code manually:</p>
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <p className="font-mono text-3xl font-bold">{inviteCode}</p>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => navigator.clipboard.writeText(inviteCode)}
                    >
                      <Copy className="h-4 w-4" />
                      Copy
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Enter Partner Code</CardTitle>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={handleAccept}>
                <div className="space-y-2">
                  <Label htmlFor="partner-code">6-digit code</Label>
                  <Input
                    id="partner-code"
                    inputMode="numeric"
                    maxLength={6}
                    value={partnerCode}
                    onChange={(event) => setPartnerCode(event.target.value.replace(/\D/g, ""))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="couple-name">Couple name</Label>
                  <Input
                    id="couple-name"
                    value={coupleName}
                    onChange={(event) => setCoupleName(event.target.value)}
                    placeholder="Optional"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Choose pet</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["plant", "cat", "island"] as PetType[]).map((type) => (
                      <Button
                        key={type}
                        type="button"
                        variant={petType === type ? "default" : "outline"}
                        onClick={() => setPetType(type)}
                      >
                        {type}
                      </Button>
                    ))}
                  </div>
                </div>
                <Button disabled={saving || partnerCode.length !== 6}>
                  {saving ? "Connecting..." : "Accept invite"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </section>
      )}
    </main>
  );
}
