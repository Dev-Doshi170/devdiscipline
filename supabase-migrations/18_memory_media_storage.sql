insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'memory-media',
  'memory-media',
  true,
  52428800,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm', 'video/quicktime']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Couple members can view memory media" on storage.objects for select using (
  bucket_id = 'memory-media'
  and exists (
    select 1 from couples
    where couples.id::text = (storage.foldername(name))[1]
    and (couples.user1_id = auth.uid() or couples.user2_id = auth.uid())
  )
);

create policy "Couple members can upload memory media" on storage.objects for insert with check (
  bucket_id = 'memory-media'
  and exists (
    select 1 from couples
    where couples.id::text = (storage.foldername(name))[1]
    and (couples.user1_id = auth.uid() or couples.user2_id = auth.uid())
  )
);

create policy "Couple members can update memory media" on storage.objects for update using (
  bucket_id = 'memory-media'
  and exists (
    select 1 from couples
    where couples.id::text = (storage.foldername(name))[1]
    and (couples.user1_id = auth.uid() or couples.user2_id = auth.uid())
  )
) with check (
  bucket_id = 'memory-media'
  and exists (
    select 1 from couples
    where couples.id::text = (storage.foldername(name))[1]
    and (couples.user1_id = auth.uid() or couples.user2_id = auth.uid())
  )
);

create policy "Couple members can delete memory media" on storage.objects for delete using (
  bucket_id = 'memory-media'
  and exists (
    select 1 from couples
    where couples.id::text = (storage.foldername(name))[1]
    and (couples.user1_id = auth.uid() or couples.user2_id = auth.uid())
  )
);
