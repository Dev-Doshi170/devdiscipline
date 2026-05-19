create table profiles (
  id uuid references auth.users on delete cascade primary key,
  username text,
  created_at timestamp with time zone default now()
);
alter table profiles enable row level security;
