create table habit_logs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  habit_id uuid references habits(id) on delete cascade not null,
  log_date date not null,
  completed boolean default false,
  created_at timestamp with time zone default now(),
  unique(habit_id, log_date)
);
alter table habit_logs enable row level security;
