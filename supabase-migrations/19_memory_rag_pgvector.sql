-- Memory RAG setup: pgvector, searchable memory fields, video storage, and RPC.
-- Run this in the Supabase SQL Editor after the existing memory_timeline table exists.

create extension if not exists vector;

alter table memory_timeline
  add column if not exists caption text,
  add column if not exists embedding vector(1536),
  add column if not exists video_url text;

create index if not exists memory_timeline_embedding_idx
  on memory_timeline using hnsw (embedding vector_cosine_ops);

insert into storage.buckets (id, name, public)
values ('memory-videos', 'memory-videos', true)
on conflict (id) do update set
  name = excluded.name,
  public = excluded.public;

drop policy if exists "Couple members can upload videos" on storage.objects;

create policy "Couple members can upload videos"
  on storage.objects for all
  using (bucket_id = 'memory-videos')
  with check (bucket_id = 'memory-videos');

create or replace function match_memories(
  query_embedding vector(1536),
  match_couple_id uuid,
  match_count int default 5
)
returns table (
  id uuid,
  title text,
  description text,
  photo_url text,
  video_url text,
  caption text,
  milestone_date text,
  milestone_type text,
  similarity float
)
language sql stable as $$
  select
    m.id,
    m.title,
    m.description,
    m.photo_url,
    m.video_url,
    m.caption,
    m.milestone_date::text,
    m.milestone_type,
    1 - (m.embedding <=> query_embedding) as similarity
  from memory_timeline as m
  where m.couple_id = match_couple_id
    and m.embedding is not null
  order by m.embedding <=> query_embedding
  limit match_count;
$$;
