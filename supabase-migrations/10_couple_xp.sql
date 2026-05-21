create table couple_xp (
  id uuid default gen_random_uuid() primary key,
  couple_id uuid references couples(id) on delete cascade not null,
  total_xp integer default 0,
  level integer default 1,
  updated_at timestamp with time zone default now(),
  unique(couple_id)
);

create table xp_log (
  id uuid default gen_random_uuid() primary key,
  couple_id uuid references couples(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  xp_earned integer not null,
  reason text,
  log_date date default current_date,
  created_at timestamp with time zone default now()
);

alter table couple_xp enable row level security;
alter table xp_log enable row level security;

create policy "Couple members can manage couple xp" on couple_xp for all using (
  exists (select 1 from couples where id = couple_id and (user1_id = auth.uid() or user2_id = auth.uid()))
);
create policy "Couple members can view xp log" on xp_log for all using (
  exists (select 1 from couples where id = couple_id and (user1_id = auth.uid() or user2_id = auth.uid()))
);
