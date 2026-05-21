create table quests (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  couple_id uuid references couples(id) on delete cascade,
  title text not null,
  description text,
  xp_reward integer default 20,
  is_couple_quest boolean default false,
  completed boolean default false,
  completed_at timestamp with time zone,
  due_date date,
  created_at timestamp with time zone default now()
);

alter table quests enable row level security;
create policy "Users can manage own quests" on quests for all using (auth.uid() = user_id);
create policy "Couple members can manage couple quests" on quests for all using (
  is_couple_quest = true and
  exists (select 1 from couples where id = couple_id and (user1_id = auth.uid() or user2_id = auth.uid()))
);
