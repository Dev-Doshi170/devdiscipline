create table couple_invites (
  id uuid default gen_random_uuid() primary key,
  sender_id uuid references profiles(id) on delete cascade not null,
  receiver_email text not null,
  code text unique not null,
  accepted boolean default false,
  created_at timestamp with time zone default now()
);

create table couples (
  id uuid default gen_random_uuid() primary key,
  user1_id uuid references profiles(id) on delete cascade not null,
  user2_id uuid references profiles(id) on delete cascade not null,
  couple_name text,
  created_at timestamp with time zone default now(),
  unique(user1_id, user2_id)
);

alter table couple_invites enable row level security;
alter table couples enable row level security;

create policy "Users can manage own invites" on couple_invites for all using (auth.uid() = sender_id);
create policy "Users can accept partner invites" on couple_invites for select using (accepted = false);
create policy "Users can mark partner invites accepted" on couple_invites for update using (accepted = false) with check (accepted = true);
create policy "Users can view couples they are in" on couples for all using (auth.uid() = user1_id or auth.uid() = user2_id);
create policy "Couple members can view partner profiles" on profiles for select using (
  auth.uid() = id or
  exists (select 1 from couples where (user1_id = auth.uid() and user2_id = id) or (user2_id = auth.uid() and user1_id = id))
);
