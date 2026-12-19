-- Jalankan di Supabase SQL Editor.
-- Pastikan bucket wedding-photos sudah dibuat sebagai PUBLIC.

create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  guest_name text not null default 'Guest',
  image_path text not null,
  created_at timestamptz not null default now()
);

alter table public.photos enable row level security;

grant select, insert on public.photos to anon, authenticated;
grant delete on public.photos to authenticated;

drop policy if exists "Public can view photos" on public.photos;
create policy "Public can view photos"
on public.photos for select to anon, authenticated
using (true);

drop policy if exists "Guests can add photo records" on public.photos;
create policy "Guests can add photo records"
on public.photos for insert to anon, authenticated
with check (image_path is not null and length(image_path) > 0);

-- Ganti alamat email ini dengan email admin yang dibuat di Authentication > Users.
drop policy if exists "Admin can delete wedding photos" on public.photos;
create policy "Admin can delete wedding photos"
on public.photos for delete to authenticated
using ((select auth.jwt() ->> 'email') = 'GANTI_DENGAN_EMAIL_ADMIN');

-- Storage bucket (buat bucket wedding-photos melalui Dashboard > Storage terlebih dahulu).
drop policy if exists "Guests can upload wedding photos" on storage.objects;
create policy "Guests can upload wedding photos"
on storage.objects for insert to anon, authenticated
with check (bucket_id = 'wedding-photos');

drop policy if exists "Admin can delete wedding storage" on storage.objects;
create policy "Admin can delete wedding storage"
on storage.objects for delete to authenticated
using (
  bucket_id = 'wedding-photos'
  and (select auth.jwt() ->> 'email') = 'GANTI_DENGAN_EMAIL_ADMIN'
);

-- Aktifkan Realtime untuk tabel photos jika belum aktif:
-- Dashboard > Database > Publications > supabase_realtime > photos.
