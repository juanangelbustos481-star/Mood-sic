-- Catálogo público de Mood-sic. La biblioteca mood-sic-audio permanece privada.
create table if not exists public.shared_songs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  artist text not null default 'Comunidad Mood-sic',
  storage_path text not null unique,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes > 0 and size_bytes <= 52428800),
  rights_confirmed boolean not null check (rights_confirmed = true),
  created_at timestamptz not null default now()
);
create index if not exists shared_songs_created_at_idx on public.shared_songs(created_at desc);
alter table public.shared_songs enable row level security;
revoke all on public.shared_songs from anon;
grant select on public.shared_songs to authenticated;
grant insert, delete on public.shared_songs to authenticated;
drop policy if exists "Authenticated users can view shared songs" on public.shared_songs;
create policy "Authenticated users can view shared songs"
  on public.shared_songs for select to authenticated using (true);
drop policy if exists "Users can publish songs they own" on public.shared_songs;
create policy "Users can publish songs they own"
  on public.shared_songs for insert to authenticated
  with check (auth.uid() = user_id and rights_confirmed = true);
drop policy if exists "Users can remove their own shared songs" on public.shared_songs;
create policy "Users can remove their own shared songs"
  on public.shared_songs for delete to authenticated using (auth.uid() = user_id);

create table if not exists public.shared_song_reports (
  id uuid primary key default gen_random_uuid(),
  song_id uuid not null references public.shared_songs(id) on delete cascade,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check (char_length(reason) between 1 and 500),
  created_at timestamptz not null default now()
);
alter table public.shared_song_reports enable row level security;
revoke all on public.shared_song_reports from anon, authenticated;
grant insert on public.shared_song_reports to authenticated;
drop policy if exists "Signed-in users can report shared songs" on public.shared_song_reports;
create policy "Signed-in users can report shared songs"
  on public.shared_song_reports for insert to authenticated
  with check (auth.uid() = reporter_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'mood-sic-community',
  'mood-sic-community',
  true,
  52428800,
  array['audio/mpeg','audio/mp3','audio/ogg','audio/wav','audio/x-wav','audio/mp4','audio/aac','audio/flac','audio/webm']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can listen to community audio" on storage.objects;
create policy "Anyone can listen to community audio"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'mood-sic-community');
drop policy if exists "Users upload community audio to their own folder" on storage.objects;
create policy "Users upload community audio to their own folder"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'mood-sic-community' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Users delete their own community audio" on storage.objects;
create policy "Users delete their own community audio"
  on storage.objects for delete to authenticated
  using (bucket_id = 'mood-sic-community' and (storage.foldername(name))[1] = auth.uid()::text);
