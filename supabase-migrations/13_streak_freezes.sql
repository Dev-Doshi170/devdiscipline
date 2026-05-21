create table streak_freezes (
  id uuid default gen_random_uuid() primary key,
  couple_id uuid references couples(id) on delete cascade not null,
  used_by uuid references profiles(id) on delete cascade not null,
  saved_user uuid references profiles(id) on delete cascade not null,
  freeze_date date not null,
  created_at timestamp with time zone default now()
);

alter table streak_freezes enable row level security;
create policy "Couple members can manage freezes" on streak_freezes for all using (
  exists (select 1 from couples where id = couple_id and (user1_id = auth.uid() or user2_id = auth.uid()))
);
