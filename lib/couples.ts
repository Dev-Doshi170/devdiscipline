import type { SupabaseClient } from "@supabase/supabase-js";

import type { Couple, PartnerProfile } from "@/lib/coupleXP";
import { ensureCoupleXP } from "@/lib/coupleXP";

export type LoveLanguage = "words" | "time" | "service" | "gifts";
export type PetType = "plant" | "cat" | "island";

export type Reward = {
  id: string;
  couple_id: string;
  created_by: string;
  title: string;
  description: string | null;
  cost_points: number;
  is_default: boolean;
  love_language: LoveLanguage | null;
  created_at: string;
};

export type RewardRedemption = {
  id: string;
  reward_id: string;
  redeemed_by: string;
  couple_id: string;
  redeemed_at: string;
  status: string;
};

export type Quest = {
  id: string;
  user_id: string;
  couple_id: string | null;
  title: string;
  description: string | null;
  xp_reward: number;
  is_couple_quest: boolean;
  completed: boolean;
  completed_at: string | null;
  due_date: string | null;
  created_at: string;
};

export type MoodLog = {
  id: string;
  user_id: string;
  couple_id: string;
  mood: string | null;
  energy: number | null;
  log_date: string;
  created_at: string;
};

export type MemoryEntry = {
  id: string;
  couple_id: string;
  title: string;
  description: string | null;
  milestone_type: string | null;
  photo_url: string | null;
  milestone_date: string;
  created_at: string;
};

export type SecretMessage = {
  id: string;
  couple_id: string;
  sender_id: string;
  message: string;
  unlock_condition: string;
  unlock_xp_threshold: number | null;
  unlocked: boolean;
  unlocked_at: string | null;
  created_at: string;
};

export type CouplePetRecord = {
  id: string;
  couple_id: string;
  pet_type: PetType;
  pet_name: string | null;
  health: number;
  last_fed: string | null;
  updated_at: string;
};

const COUPLE_PET_COLUMNS = "id,couple_id,pet_type,pet_name,health,last_fed,updated_at";

export const DEFAULT_REWARDS: Array<{
  title: string;
  cost_points: number;
  love_language: LoveLanguage;
}> = [
  { title: "Good Morning Paragraph", cost_points: 80, love_language: "words" },
  { title: "5 min Voice Note", cost_points: 100, love_language: "words" },
  { title: "Instagram Story Post", cost_points: 150, love_language: "words" },
  { title: "Choose My Outfit", cost_points: 200, love_language: "time" },
  { title: "Late Night Call Coupon", cost_points: 200, love_language: "time" },
  { title: "Virtual Date", cost_points: 300, love_language: "time" },
  { title: "Coffee Treat", cost_points: 300, love_language: "gifts" },
  { title: "1 Angry-Free Pass", cost_points: 350, love_language: "service" },
  { title: "Help Your Assignment", cost_points: 400, love_language: "service" },
  { title: "Movie Night", cost_points: 500, love_language: "time" },
  { title: "Custom Reel From Me", cost_points: 500, love_language: "gifts" },
];

export const LOVE_LANGUAGE_OPTIONS: Array<{
  value: LoveLanguage;
  label: string;
}> = [
  { value: "words", label: "Words" },
  { value: "time", label: "Time" },
  { value: "service", label: "Service" },
  { value: "gifts", label: "Gifts" },
];

export function getPartnerId(couple: Couple, userId: string) {
  return couple.user1_id === userId ? couple.user2_id : couple.user1_id;
}

export function generateInviteCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function getDefaultPetName(petType: PetType) {
  return petType === "plant" ? "Love Plant" : "Love Pet";
}

export async function getCurrentCouple(client: SupabaseClient, userId: string) {
  const { data, error } = await client
    .from("couples")
    .select("id,user1_id,user2_id,couple_name,created_at")
    .or(`user1_id.eq.${userId},user2_id.eq.${userId}`)
    .maybeSingle();

  if (error) throw error;

  return data as Couple | null;
}

export async function ensureCouplePet(
  client: SupabaseClient,
  coupleId: string,
  petType: PetType = "plant",
) {
  const { data: existingPet, error: existingPetError } = await client
    .from("couple_pet")
    .select(COUPLE_PET_COLUMNS)
    .eq("couple_id", coupleId)
    .maybeSingle();

  if (existingPetError) throw existingPetError;
  if (existingPet) return existingPet as CouplePetRecord;

  const { data: createdPet, error: createdPetError } = await client
    .from("couple_pet")
    .insert({
      couple_id: coupleId,
      pet_type: petType,
      pet_name: getDefaultPetName(petType),
      health: 100,
    })
    .select(COUPLE_PET_COLUMNS)
    .single();

  if (createdPetError) throw createdPetError;

  return createdPet as CouplePetRecord;
}

export async function getPartnerProfile(
  client: SupabaseClient,
  couple: Couple,
  userId: string,
) {
  const { data, error } = await client
    .from("profiles")
    .select("id,username,last_active,love_language,xp_color")
    .eq("id", getPartnerId(couple, userId))
    .maybeSingle();

  if (error) throw error;

  return data as PartnerProfile | null;
}

export async function updateLastActive(client: SupabaseClient, userId: string) {
  const { error } = await client
    .from("profiles")
    .update({ last_active: new Date().toISOString() })
    .eq("id", userId);

  if (error) throw error;
}

export async function createInvite(
  client: SupabaseClient,
  userId: string,
  receiverEmail: string,
) {
  const existingCouple = await getCurrentCouple(client, userId);
  if (existingCouple) throw new Error("You are already connected with a partner.");

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = generateInviteCode();
    const { data, error } = await client
      .from("couple_invites")
      .insert({
        sender_id: userId,
        receiver_email: receiverEmail,
        code,
      })
      .select("id,code")
      .single();

    if (!error) return data as { id: string; code: string };
    if (!String(error.message).toLowerCase().includes("duplicate")) throw error;
  }

  throw new Error("Unable to generate a unique invite code.");
}

export async function seedCoupleDefaults(
  client: SupabaseClient,
  coupleId: string,
  createdBy: string,
  petType: PetType,
) {
  const rewardRows = DEFAULT_REWARDS.map((reward) => ({
    ...reward,
    couple_id: coupleId,
    created_by: createdBy,
    is_default: true,
  }));

  const [{ error: rewardsError }, { error: petError }] = await Promise.all([
    client.from("rewards").insert(rewardRows),
    client.from("couple_pet").insert({
      couple_id: coupleId,
      pet_type: petType,
      pet_name: getDefaultPetName(petType),
      health: 100,
    }),
    ensureCoupleXP(client, coupleId),
  ]);

  if (rewardsError) throw rewardsError;
  if (petError) throw petError;
}

export async function acceptInviteCode({
  client,
  userId,
  code,
  coupleName,
  petType,
}: {
  client: SupabaseClient;
  userId: string;
  code: string;
  coupleName: string;
  petType: PetType;
}) {
  const existingCouple = await getCurrentCouple(client, userId);
  if (existingCouple) throw new Error("You are already connected with a partner.");

  const { data: invite, error: inviteError } = await client
    .from("couple_invites")
    .select("id,sender_id,accepted")
    .eq("code", code)
    .eq("accepted", false)
    .maybeSingle();

  if (inviteError) throw inviteError;
  if (!invite) throw new Error("Invite code not found or already accepted.");
  if ((invite as { sender_id: string }).sender_id === userId) {
    throw new Error("You cannot accept your own invite.");
  }

  const senderCouple = await getCurrentCouple(
    client,
    (invite as { sender_id: string }).sender_id,
  );
  if (senderCouple) throw new Error("This partner is already connected.");

  const { data: couple, error: coupleError } = await client
    .from("couples")
    .insert({
      user1_id: (invite as { sender_id: string }).sender_id,
      user2_id: userId,
      couple_name: coupleName.trim() || null,
    })
    .select("id,user1_id,user2_id,couple_name,created_at")
    .single();

  if (coupleError) throw coupleError;

  const acceptedCouple = couple as Couple;

  const { error: updateError } = await client
    .from("couple_invites")
    .update({ accepted: true })
    .eq("id", (invite as { id: string }).id);

  if (updateError) throw updateError;

  await seedCoupleDefaults(client, acceptedCouple.id, userId, petType);

  return acceptedCouple;
}
