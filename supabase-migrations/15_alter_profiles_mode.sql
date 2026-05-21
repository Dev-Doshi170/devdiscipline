alter table profiles
  add column if not exists ui_mode text default 'dev' check (ui_mode in ('dev', 'mauli'));

alter table profiles
  add column if not exists gender text check (gender in ('male', 'female'));
