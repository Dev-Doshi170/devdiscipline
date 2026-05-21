create table rewards (
  id uuid default gen_random_uuid() primary key,
  couple_id uuid references couples(id) on delete cascade not null,
  created_by uuid references profiles(id) on delete cascade not null,
  title text not null,
  description text,
  cost_points integer not null,
  is_default boolean default false,
  love_language text check (love_language in ('words', 'time', 'service', 'gifts')),
  created_at timestamp with time zone default now()
);

create table reward_redemptions (
  id uuid default gen_random_uuid() primary key,
  reward_id uuid references rewards(id) on delete cascade not null,
  redeemed_by uuid references profiles(id) on delete cascade not null,
  couple_id uuid references couples(id) on delete cascade not null,
  redeemed_at timestamp with time zone default now(),
  status text default 'pending' check (status in ('pending', 'fulfilled'))
);

alter table rewards enable row level security;
alter table reward_redemptions enable row level security;

create policy "Couple members can manage rewards" on rewards for all using (
  exists (select 1 from couples where id = couple_id and (user1_id = auth.uid() or user2_id = auth.uid()))
);
create policy "Couple members can manage redemptions" on reward_redemptions for all using (
  exists (select 1 from couples where id = couple_id and (user1_id = auth.uid() or user2_id = auth.uid()))
);
