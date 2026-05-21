create table todos (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  title text not null,
  description text,
  type text not null check (type in ('today', 'week', 'month')),
  completed boolean default false,
  completed_at timestamp with time zone,
  due_date date not null,
  created_at timestamp with time zone default now()
);

alter table todos enable row level security;
create policy "Users can manage own todos" on todos for all using (auth.uid() = user_id);
