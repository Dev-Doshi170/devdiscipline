"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { ConnectPartnerPrompt } from "@/components/ConnectPartnerPrompt";
import { CouplePet } from "@/components/CouplePet";
import type { Couple } from "@/lib/coupleXP";
import { getCurrentCouple, type CouplePetRecord } from "@/lib/couples";
import { supabase } from "@/lib/supabase";

export default function PetPage() {
  const router = useRouter();
  const [userId, setUserId] = useState("");
  const [couple, setCouple] = useState<Couple | null>(null);
  const [pet, setPet] = useState<CouplePetRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadPet(activeUserId: string) {
    const currentCouple = await getCurrentCouple(supabase, activeUserId);
    setCouple(currentCouple);

    if (!currentCouple) return;

    const { data, error: petError } = await supabase
      .from("couple_pet")
      .select("id,couple_id,pet_type,pet_name,health,last_fed,updated_at")
      .eq("couple_id", currentCouple.id)
      .maybeSingle();

    if (petError) throw petError;

    setPet(data as CouplePetRecord | null);
  }

  useEffect(() => {
    async function initialize() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/auth/login");
        return;
      }

      setUserId(user.id);
      await loadPet(user.id);
      setLoading(false);
    }

    initialize().catch((loadError) => {
      setError(loadError instanceof Error ? loadError.message : "Unable to load pet.");
      setLoading(false);
    });
  }, [router]);

  async function renamePet(name: string) {
    if (!pet) return;
    setSaving(true);
    setError("");

    const { error: updateError } = await supabase
      .from("couple_pet")
      .update({ pet_name: name, updated_at: new Date().toISOString() })
      .eq("id", pet.id);

    if (updateError) {
      setError(updateError.message);
    } else {
      await loadPet(userId);
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <p className="font-mono text-sm text-muted-foreground">Loading couple pet...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <p className="font-mono text-sm uppercase tracking-[0.25em] text-primary">Pet</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Couple pet</h1>
      </div>
      {error && (
        <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
      {!couple ? <ConnectPartnerPrompt /> : <CouplePet pet={pet} saving={saving} onRename={renamePet} />}
    </main>
  );
}
