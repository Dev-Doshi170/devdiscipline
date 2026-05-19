alter table habits
  add column if not exists weekly_target integer default 7 check (weekly_target between 1 and 7);
