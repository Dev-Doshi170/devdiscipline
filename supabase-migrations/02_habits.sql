create table habits (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  name text not null,
  icon text,
  color text default '#6366f1',
  weekly_target integer default 7 check (weekly_target between 1 and 7),
  created_at timestamp with time zone default now()
);
alter table habits enable row level security;
