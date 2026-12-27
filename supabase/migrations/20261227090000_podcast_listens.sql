-- Little Postcard podcast: lượt nghe của từng tập.
-- Bảng riêng, không đụng tới dữ liệu game (little_game_journey chỉ được ĐỌC mã băm của chủ trang).
-- Các bảng khoá kín (RLS bật, không có policy): trình duyệt chỉ gọi được các hàm bên dưới.
-- Trang chỉ gửi một lượt khi người nghe đã thực sự nghe ít nhất 30 giây,
-- và mỗi thiết bị chỉ tính một lượt cho mỗi tập trong 12 giờ.
-- Ẩn danh: KHÔNG lưu địa chỉ IP, KHÔNG lấy vị trí GPS. Vị trí chỉ là quốc gia
-- (máy chủ đoán từ mạng, nếu có) và múi giờ của máy.

-- Tổng lượt nghe của mỗi tập (hiện công khai trên trang).
create table if not exists public.podcast_listens (
  slug       text primary key check (slug ~ '^tap-[0-9]{2}-[a-z0-9-]{1,80}$'),
  listens    bigint not null default 0 check (listens >= 0),
  updated_at timestamptz not null default now()
);
alter table public.podcast_listens enable row level security;
revoke all on public.podcast_listens from anon, authenticated;

-- Từng lượt nghe: tập, thời điểm, thiết bị, trình duyệt, vị trí ước tính (chỉ chủ trang xem được).
create table if not exists public.podcast_listen_events (
  id          bigint generated always as identity primary key,
  slug        text not null,
  listened_at timestamptz not null default now(),
  device      text,  -- mobile | tablet | desktop
  os          text,
  browser     text,
  country     text,  -- mã quốc gia 2 chữ (VN, US...), nếu máy chủ biết
  timezone    text,  -- múi giờ của máy, ví dụ Asia/Ho_Chi_Minh
  lang        text
);
create index if not exists podcast_listen_events_at on public.podcast_listen_events (listened_at desc);
alter table public.podcast_listen_events enable row level security;
revoke all on public.podcast_listen_events from anon, authenticated;

-- Lần cuối có người dùng trang (mở trang podcast, nghe, hoặc chơi game).
-- Lịch giữ Supabase hoạt động (.github/workflows/supabase-keepalive.yml) đọc mốc này:
-- trang bỏ không quá 50 ngày thì lịch tự tắt và Supabase được phép tự ngưng.
create table if not exists public.site_activity (
  id         int primary key default 1 check (id = 1),
  last_visit timestamptz not null default now()
);
alter table public.site_activity enable row level security;
revoke all on public.site_activity from anon, authenticated;
insert into public.site_activity (id) values (1) on conflict (id) do nothing;

-- Một chuỗi ngắn, sạch từ dữ liệu trình duyệt gửi lên.
create or replace function public.podcast_clean(p text, p_max int)
returns text language sql immutable set search_path = public as $$
  select nullif(left(regexp_replace(coalesce(p, ''), '[^[:alnum:] ._/+-]', '', 'g'), p_max), '');
$$;

-- Cộng một lượt nghe và lưu chi tiết. Trả về tổng mới (null nếu không hợp lệ).
create or replace function public.podcast_listen(p_slug text, p_meta jsonb default '{}'::jsonb)
returns bigint language plpgsql security definer set search_path = public as $$
declare
  n bigint;
  h json := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::json;
  m jsonb := case when jsonb_typeof(p_meta) = 'object' then p_meta else '{}'::jsonb end;
  c text := upper(coalesce(h ->> 'cf-ipcountry', h ->> 'x-country', ''));
begin
  if p_slug is null or p_slug !~ '^tap-[0-9]{2}-[a-z0-9-]{1,80}$' then return null; end if;
  -- Chống spam: quá 600 lượt trong một giờ thì bỏ qua.
  if (select count(*) from podcast_listen_events where listened_at > now() - interval '1 hour') >= 600 then
    return null;
  end if;
  update podcast_listens set listens = listens + 1, updated_at = now()
   where slug = p_slug returning listens into n;
  if not found then
    -- Tập mới: chỉ tạo dòng khi bảng còn nhỏ, để không ai nhồi được dữ liệu rác.
    if (select count(*) from podcast_listens) >= 200 then return null; end if;
    insert into podcast_listens (slug, listens) values (p_slug, 1)
    on conflict (slug) do update set listens = podcast_listens.listens + 1, updated_at = now()
    returning listens into n;
  end if;
  insert into podcast_listen_events (slug, device, os, browser, country, timezone, lang)
  values (
    p_slug,
    podcast_clean(m ->> 'device', 12),
    podcast_clean(m ->> 'os', 24),
    podcast_clean(m ->> 'browser', 24),
    case when c ~ '^[A-Z]{2}$' and c not in ('XX', 'T1') then c end,
    podcast_clean(m ->> 'timezone', 48),
    podcast_clean(m ->> 'lang', 16)
  );
  return n;
end $$;

-- Đọc tổng lượt nghe của tất cả các tập (và ghi nhận "có người ghé", tối đa mỗi giờ một lần).
create or replace function public.podcast_listen_counts()
returns table (slug text, listens bigint)
language plpgsql security definer set search_path = public as $$
begin
  update site_activity set last_visit = now() where id = 1 and last_visit < now() - interval '1 hour';
  return query select l.slug, l.listens from podcast_listens l order by l.slug;
end $$;

-- Thống kê chi tiết cho chủ trang: cần đúng mã chủ trang (cùng mã xem hành trình game).
create or replace function public.podcast_listen_stats(p_code text)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
declare
  h text := encode(extensions.digest(coalesce(p_code, ''), 'sha256'), 'hex');
  ok boolean;
begin
  select h = owner_hash into ok from little_game_journey where id = 1;
  if not coalesce(ok, false) then return null; end if;
  return jsonb_build_object(
    'total',      (select coalesce(sum(listens), 0) from podcast_listens),
    'detailed',   (select count(*) from podcast_listen_events),
    'since',      (select min(listened_at) from podcast_listen_events),
    'episodes',   (select coalesce(jsonb_agg(jsonb_build_object('slug', slug, 'n', listens) order by slug), '[]')
                     from podcast_listens),
    'device',     (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]')
                     from (select coalesce(device, '?') k, count(*) n from podcast_listen_events group by 1) t),
    'os',         (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]')
                     from (select coalesce(os, '?') k, count(*) n from podcast_listen_events group by 1) t),
    'browser',    (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]')
                     from (select coalesce(browser, '?') k, count(*) n from podcast_listen_events group by 1) t),
    'country',    (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]')
                     from (select coalesce(country, '?') k, count(*) n from podcast_listen_events group by 1) t),
    'timezone',   (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]')
                     from (select coalesce(timezone, '?') k, count(*) n from podcast_listen_events group by 1) t),
    'days',       (select coalesce(jsonb_agg(jsonb_build_object('d', d, 'n', n) order by d), '[]')
                     from (select (listened_at at time zone 'Asia/Ho_Chi_Minh')::date d, count(*) n
                             from podcast_listen_events
                            where listened_at > now() - interval '30 days' group by 1) t),
    'recent',     (select coalesce(jsonb_agg(to_jsonb(e) - 'id' order by e.listened_at desc), '[]')
                     from (select * from podcast_listen_events order by listened_at desc limit 100) e)
  );
end $$;

-- Mốc dùng gần nhất: lượt ghé, lượt nghe, hoặc lần lưu game gần nhất. Không ghi gì.
create or replace function public.site_last_activity()
returns timestamptz language sql stable security definer set search_path = public as $$
  select greatest(
    (select last_visit from site_activity where id = 1),
    (select max(updated_at) from podcast_listens),
    (select max(updated_at) from little_game_journey)
  );
$$;

revoke all on function public.podcast_clean(text, int) from public;
revoke all on function public.podcast_listen(text, jsonb) from public;
revoke all on function public.podcast_listen_counts() from public;
revoke all on function public.podcast_listen_stats(text) from public;
revoke all on function public.site_last_activity() from public;
grant execute on function public.podcast_listen(text, jsonb) to anon, authenticated;
grant execute on function public.podcast_listen_counts() to anon, authenticated;
grant execute on function public.podcast_listen_stats(text) to anon, authenticated;
grant execute on function public.site_last_activity() to anon, authenticated;
