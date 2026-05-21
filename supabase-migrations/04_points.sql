create table daily_points (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  log_date date not null,
  base_points integer default 0,
  streak_bonus integer default 0,
  todo_points integer default 0,
  total_points integer default 0,
  current_streak integer default 0,
  unique(user_id, log_date)
);
alter table daily_points enable row level security;
