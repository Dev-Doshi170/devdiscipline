create table secret_messages (
  id uuid default gen_random_uuid() primary key,
  couple_id uuid references couples(id) on delete cascade not null,
  sender_id uuid references profiles(id) on delete cascade not null,
  message text not null,
  unlock_condition text not null,
  unlock_xp_threshold integer,
  unlocked boolean default false,
  unlocked_at timestamp with time zone,
  created_at timestamp with time zone default now()
);

create table mood_logs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  couple_id uuid references couples(id) on delete cascade not null,
  mood text check (mood in ('happy', 'sad', 'stressed', 'excited', 'tired', 'calm')),
  energy integer check (energy between 1 and 5),
  log_date date default current_date,
  created_at timestamp with time zone default now(),
  unique(user_id, log_date)
);

create table memory_timeline (
  id uuid default gen_random_uuid() primary key,
  couple_id uuid references couples(id) on delete cascade not null,
  title text not null,
  description text,
  milestone_type text,
  photo_url text,
  milestone_date date default current_date,
  created_at timestamp with time zone default now()
);

create table couple_pet (
  id uuid default gen_random_uuid() primary key,
  couple_id uuid references couples(id) on delete cascade not null,
  pet_type text default 'plant' check (pet_type in ('plant', 'cat', 'island')),
  pet_name text,
  health integer default 100 check (health between 0 and 100),
  last_fed date,
  updated_at timestamp with time zone default now(),
  unique(couple_id)
);

alter table secret_messages enable row level security;
alter table mood_logs enable row level security;
alter table memory_timeline enable row level security;
alter table couple_pet enable row level security;

create policy "Couple members can manage secret messages" on secret_messages for all using (
  exists (select 1 from couples where id = couple_id and (user1_id = auth.uid() or user2_id = auth.uid()))
);
create policy "Users can manage own mood logs" on mood_logs for all using (auth.uid() = user_id);
create policy "Couple members can view memory timeline" on memory_timeline for all using (
  exists (select 1 from couples where id = couple_id and (user1_id = auth.uid() or user2_id = auth.uid()))
);
create policy "Couple members can manage pet" on couple_pet for all using (
  exists (select 1 from couples where id = couple_id and (user1_id = auth.uid() or user2_id = auth.uid()))
);
