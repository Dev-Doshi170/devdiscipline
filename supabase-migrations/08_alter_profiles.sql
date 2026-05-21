alter table profiles add column if not exists last_active timestamp with time zone default now();
alter table profiles add column if not exists love_language text check (love_language in ('words', 'time', 'service', 'gifts'));
