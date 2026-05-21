alter table profiles
  add column if not exists xp_color text default '#fb923c'
  check (xp_color ~ '^#[0-9A-Fa-f]{6}$');
