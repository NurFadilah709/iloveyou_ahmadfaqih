-- =====================================================================
-- SETUP DATABASE + KEAMANAN  (Hadiah Digital — Soft Blue Scrapbook)
-- ---------------------------------------------------------------------
-- Cara pakai: Supabase Dashboard → SQL Editor → New query →
-- tempel SELURUH isi file ini → Run.
-- Aman dijalankan berulang kali (idempotent).
--
-- Prinsip keamanan:
--   • Pengunjung (anon) hanya boleh MEMBACA konten publik.
--   • Mengubah apa pun hanya boleh oleh user yang terdaftar di
--     tabel public.admins (diisi manual lewat SQL Editor).
--   • Tidak ada policy yang mengizinkan siapa pun menambah admin
--     dari website — tabel admins hanya bisa diubah dari dashboard
--     Supabase oleh pemilik project.
-- =====================================================================

-- ---------- 1. Tabel ----------
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.site_content (
  slug       text primary key
             check (slug in ('settings', 'foto', 'bunga', 'lagu', 'pesan', 'kenangan')),
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.photos (
  id           uuid primary key default gen_random_uuid(),
  album        text not null check (album in ('foto', 'kenangan')),
  image_url    text not null check (char_length(image_url) <= 2000),
  storage_path text,                         -- null = gambar bawaan (placeholder)
  caption      text not null default '' check (char_length(caption) <= 2000),
  date_label   text not null default '' check (char_length(date_label) <= 120),
  position     integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists photos_album_position_idx on public.photos (album, position);

-- updated_at otomatis
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists site_content_touch on public.site_content;
create trigger site_content_touch before update on public.site_content
  for each row execute function public.touch_updated_at();

drop trigger if exists photos_touch on public.photos;
create trigger photos_touch before update on public.photos
  for each row execute function public.touch_updated_at();

-- ---------- 2. Fungsi cek admin ----------
-- security definer agar bisa membaca tabel admins tanpa membuka akses tabel itu.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins a where a.user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- 3. Row Level Security ----------
alter table public.admins       enable row level security;
alter table public.site_content enable row level security;
alter table public.photos       enable row level security;

-- admins: user hanya bisa melihat barisnya sendiri (untuk cek "apakah saya admin").
drop policy if exists "admins: lihat diri sendiri" on public.admins;
create policy "admins: lihat diri sendiri" on public.admins
  for select to authenticated
  using (user_id = (select auth.uid()));
-- (sengaja TIDAK ada policy insert/update/delete untuk admins)

-- site_content
drop policy if exists "content: semua boleh baca" on public.site_content;
create policy "content: semua boleh baca" on public.site_content
  for select to anon, authenticated using (true);

drop policy if exists "content: admin tambah" on public.site_content;
create policy "content: admin tambah" on public.site_content
  for insert to authenticated with check ((select public.is_admin()));

drop policy if exists "content: admin ubah" on public.site_content;
create policy "content: admin ubah" on public.site_content
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "content: admin hapus" on public.site_content;
create policy "content: admin hapus" on public.site_content
  for delete to authenticated using ((select public.is_admin()));

-- photos
drop policy if exists "photos: semua boleh baca" on public.photos;
create policy "photos: semua boleh baca" on public.photos
  for select to anon, authenticated using (true);

drop policy if exists "photos: admin tambah" on public.photos;
create policy "photos: admin tambah" on public.photos
  for insert to authenticated with check ((select public.is_admin()));

drop policy if exists "photos: admin ubah" on public.photos;
create policy "photos: admin ubah" on public.photos
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "photos: admin hapus" on public.photos;
create policy "photos: admin hapus" on public.photos
  for delete to authenticated using ((select public.is_admin()));

-- ---------- 4. Storage (foto & audio) ----------
-- Bucket publik: file bisa DIBUKA lewat URL-nya, tapi daftar isi bucket
-- tidak bisa dilihat pengunjung, dan hanya admin yang bisa upload/hapus.
-- Batas 20 MB per file (batas maksimal free tier adalah 50 MB).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media', 'media', true, 20971520,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif',
        'audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/x-m4a', 'audio/aac',
        'audio/ogg', 'audio/wav', 'audio/x-wav', 'audio/wave', 'audio/webm']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media: admin lihat daftar" on storage.objects;
create policy "media: admin lihat daftar" on storage.objects
  for select to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));

drop policy if exists "media: admin upload" on storage.objects;
create policy "media: admin upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));

drop policy if exists "media: admin ubah" on storage.objects;
create policy "media: admin ubah" on storage.objects
  for update to authenticated
  using (bucket_id = 'media' and (select public.is_admin()))
  with check (bucket_id = 'media' and (select public.is_admin()));

drop policy if exists "media: admin hapus" on storage.objects;
create policy "media: admin hapus" on storage.objects
  for delete to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));

-- Selesai. Langkah berikutnya: jalankan seed.sql (isi placeholder awal).
