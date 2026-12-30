-- A New Chapter 2027: tập ngoại truyện mở vào 00:00 ngày 01/01/2027 (giờ Việt Nam).
-- Video nằm trong kho riêng (Supabase Storage, bucket kín "new-chapter"), KHÔNG nằm trong
-- mã nguồn công khai. Trình duyệt chỉ lấy được video khi:
--   1) đã tới giờ mở, hoặc
--   2) người xem có mã chủ trang (cùng mã xem hành trình game) -> xem trước riêng tư.
-- Tên file video là chuỗi ngẫu nhiên, chỉ lưu trong bảng (không ghi trong file này).

create table if not exists public.new_chapter (
  id            int primary key default 1 check (id = 1),
  release_at    timestamptz not null,
  video_path    text not null,
  -- khi chủ trang mở xem trước, cửa đọc file được mở tạm tới thời điểm này
  preview_until timestamptz
);
alter table public.new_chapter enable row level security;
revoke all on public.new_chapter from anon, authenticated;

-- Đã được phép đọc file chưa? (dùng cho policy của Storage)
create or replace function public.new_chapter_open()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select now() >= release_at or coalesce(preview_until > now(), false) from new_chapter where id = 1), false);
$$;

-- Cổng: trả giờ máy chủ + giờ mở; chỉ trả tên file khi đã tới giờ hoặc đúng mã chủ trang.
create or replace function public.new_chapter_gate(p_code text default null)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  r record;
  is_owner boolean := false;
begin
  select * into r from new_chapter where id = 1;
  if r is null then return null; end if;
  if p_code is not null and p_code <> '' then
    select encode(extensions.digest(p_code, 'sha256'), 'hex') = owner_hash into is_owner from little_game_journey where id = 1;
    is_owner := coalesce(is_owner, false);
  end if;
  if is_owner and now() < r.release_at then
    update new_chapter set preview_until = now() + interval '3 hours' where id = 1;
  end if;
  update site_activity set last_visit = now() where id = 1 and last_visit < now() - interval '1 hour';
  return jsonb_build_object(
    'now', now(),
    'release_at', r.release_at,
    'released', now() >= r.release_at,
    'preview', is_owner,
    'path', case when is_owner or now() >= r.release_at then r.video_path end
  );
end $$;

revoke all on function public.new_chapter_open() from public;
revoke all on function public.new_chapter_gate(text) from public;
grant execute on function public.new_chapter_open() to anon, authenticated;
grant execute on function public.new_chapter_gate(text) to anon, authenticated;

-- Kho riêng cho video (kín, tối đa 50 MB, chỉ nhận mp4).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('new-chapter', 'new-chapter', false, 52428800, array['video/mp4'])
on conflict (id) do nothing;

-- Chỉ đọc được file khi cổng đã mở (tới giờ, hoặc chủ trang đang xem trước).
drop policy if exists "new chapter: read when open" on storage.objects;
create policy "new chapter: read when open" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'new-chapter' and public.new_chapter_open());

-- Dữ liệu (chạy riêng, không lưu trong repo):
--   insert into public.new_chapter (id, release_at, video_path)
--   values (1, '2027-01-01 00:00:00+07', '<tên file ngẫu nhiên>.mp4');
