"use client";

import { motion } from "framer-motion";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUIMode } from "@/context/UIModeContext";
import type { CouplePetRecord, PetType } from "@/lib/couples";
import { cn } from "@/lib/utils";

const petEmoji: Record<PetType, string> = {
  plant: "🌱",
  cat: "🐱",
  island: "🏝️",
};

export function getPetStatus(health: number) {
  if (health >= 80) return "🌱 Thriving! Both are crushing it.";
  if (health >= 50) return "🌿 Doing okay. Keep going!";
  if (health >= 20) return "🍂 Needs attention. Complete more habits!";

  return "🥀 Your plant misses you both.";
}

export function CouplePet({
  pet,
  saving,
  onRename,
}: {
  pet: CouplePetRecord | null;
  saving: boolean;
  onRename: (name: string) => Promise<void>;
}) {
  const { isDev } = useUIMode();
  const [name, setName] = useState(pet?.pet_name ?? "");
  const isNight = new Date().getHours() >= 21;

  if (!pet) {
    return (
      <div className="mode-card border-dashed p-8 text-center text-sm text-muted-foreground">
        {isDev ? "NO_PET_PROCESS_FOUND" : "No couple pet yet."}
      </div>
    );
  }

  return (
    <div className="mode-card space-y-5 p-6 text-center">
      <motion.div
        className="text-7xl"
        animate={
          isDev
            ? undefined
            : pet.health < 35
              ? { y: [0, 6, 0], rotate: [-2, 2, -2] }
              : { y: [0, -8, 0] }
        }
        transition={{ duration: isNight ? 2.4 : 1.2, repeat: Infinity }}
      >
        {isNight && !isDev ? "💤" : petEmoji[pet.pet_type]}
      </motion.div>
      <div>
        <h2 className={cn("text-2xl font-bold", !isDev && "font-['Pacifico'] text-pink-500")}>
          {pet.pet_name ?? (isDev ? "LOVE_PET" : "Bbo")}
        </h2>
        <p className="mt-2 text-muted-foreground">
          {isDev
            ? getPetStatus(pet.health).replaceAll(" ", "_").toUpperCase()
            : isNight
              ? "🐻 Bbo is sleeping softly ♡"
              : "🐻 Bbo is so happy you studied today ♡"}
        </p>
      </div>
      <div className="space-y-2">
        <div className="mode-progress-track h-4">
          <div
            className="mode-progress-fill"
            style={{ width: `${pet.health}%` }}
          />
        </div>
        <p className="font-mono text-sm">
          {isDev ? `PET_HEALTH: ${pet.health}/100` : `${pet.health}/100 health`}
        </p>
      </div>
      <form
        className="mx-auto flex max-w-md gap-2"
        onSubmit={async (event) => {
          event.preventDefault();
          await onRename(name.trim());
        }}
      >
        <Input value={name} onChange={(event) => setName(event.target.value)} />
        <Button disabled={saving || !name.trim()}>{saving ? "Saving..." : "Rename"}</Button>
      </form>
    </div>
  );
}
