create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = id);
create policy "Users can manage own habits" on habits for all using (auth.uid() = user_id);
create policy "Users can manage own logs" on habit_logs for all using (auth.uid() = user_id);
create policy "Users can manage own points" on daily_points for all using (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, gender, ui_mode)
  values (
    new.id,
    new.raw_user_meta_data->>'username',
    new.raw_user_meta_data->>'gender',
    coalesce(new.raw_user_meta_data->>'ui_mode', 'dev')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
