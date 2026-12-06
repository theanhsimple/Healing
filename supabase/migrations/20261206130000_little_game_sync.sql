-- A Little Game for Two: lưu câu trả lời của cô ấy lên Supabase.
-- Chạy một lần trong Supabase Dashboard > SQL Editor > New query > Run.
-- Bảng khoá kín (RLS bật, không có policy): trình duyệt chỉ gọi được 2 hàm bên dưới,
-- và chỉ khi đưa đúng mã trong link. Mã chỉ được lưu dưới dạng băm (sha256).

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.little_game_journey (
  id          int primary key default 1 check (id = 1),
  player_hash text not null,
  owner_hash  text not null,
  state       jsonb not null default '{"version":1,"progress":{},"checkins":{}}'::jsonb,
  updated_at  timestamptz not null default now()
);
alter table public.little_game_journey enable row level security;
revoke all on public.little_game_journey from anon, authenticated;

insert into public.little_game_journey (id, player_hash, owner_hash)
values (1, '541410caca2297f46385eaa75658a8c453c0a469d3e008c72585caaf61d5c4dc', 'afdecde063545fd5a10f03acd24fe1ea31f74f78959d40d3caf715a988873d93')
on conflict (id) do update set player_hash = excluded.player_hash, owner_hash = excluded.owner_hash;

-- Đọc: mã của em hoặc của anh đều đọc được. Trả về vai trò + dữ liệu.
create or replace function public.little_game_pull(p_code text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare h text := encode(extensions.digest(coalesce(p_code, ''), 'sha256'), 'hex'); r record;
begin
  select * into r from little_game_journey where id = 1;
  if r is null then return null; end if;
  if h = r.player_hash then return jsonb_build_object('role', 'player', 'state', r.state, 'updated_at', r.updated_at); end if;
  if h = r.owner_hash  then return jsonb_build_object('role', 'owner',  'state', r.state, 'updated_at', r.updated_at); end if;
  return null;
end $$;

-- Ghi: chỉ mã của em ghi được. Giới hạn 2 MB.
create or replace function public.little_game_push(p_code text, p_state jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare h text := encode(extensions.digest(coalesce(p_code, ''), 'sha256'), 'hex');
begin
  if p_state is null or jsonb_typeof(p_state) <> 'object' or pg_column_size(p_state) > 2000000 then return false; end if;
  update little_game_journey set state = p_state, updated_at = now() where id = 1 and player_hash = h;
  return found;
end $$;

revoke all on function public.little_game_pull(text) from public;
revoke all on function public.little_game_push(text, jsonb) from public;
grant execute on function public.little_game_pull(text) to anon, authenticated;
grant execute on function public.little_game_push(text, jsonb) to anon, authenticated;
