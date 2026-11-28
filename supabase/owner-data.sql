-- 사장님 화면에서 하는 일을 서버에 저장한다. owners.sql 을 실행한 뒤에, SQL Editor 에 통째로 붙여 넣고 한 번 실행한다.
--
-- 소식, 오늘의 영업 상태(임시 휴무), 고친 가게 정보는 누구나 볼 수 있다 (학생 화면에 나온다).
-- 쓰는 것은 그 가게의 사장님 계정과 운영진 계정만, 아래 함수로만 할 수 있다.

-- 지금 로그인한 사람이 이 가게를 관리할 수 있는지 (운영진이거나 그 가게의 사장님)
create function public.can_manage(p_store text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()))
      or exists (select 1 from public.owners where user_id = (select auth.uid()) and store_id = p_store)
$$;

revoke execute on function public.can_manage(text) from public, anon;
grant execute on function public.can_manage(text) to authenticated;

-- ───────── 소식 ─────────
-- store_id 가 비어 있으면 가게 것이 아닌 전체 소식이다 (운영진만 올린다).
create table public.posts (
  id bigint generated always as identity primary key,
  store_id text references public.store_codes,
  body text not null check (char_length(body) between 1 and 200),
  at timestamptz not null default now()
);

alter table public.posts enable row level security;
create policy "누구나 보기" on public.posts for select to anon, authenticated using (true);
grant select on public.posts to anon, authenticated;

create function public.add_post(p_store text, p_body text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  txt text := btrim(coalesce(p_body, ''));
begin
  if p_store is null then
    if not public.is_admin() then raise exception 'not allowed'; end if;
  elsif not public.can_manage(p_store) then
    raise exception 'not allowed';
  end if;
  if char_length(txt) between 1 and 200 then
    insert into public.posts (store_id, body) values (p_store, txt);
  end if;
end
$$;

revoke execute on function public.add_post(text, text) from public, anon;
grant execute on function public.add_post(text, text) to authenticated;

create function public.remove_post(p_id bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target text;
begin
  select store_id into target from public.posts where id = p_id;
  if not found then return; end if;
  if target is null then
    if not public.is_admin() then raise exception 'not allowed'; end if;
  elsif not public.can_manage(target) then
    raise exception 'not allowed';
  end if;
  delete from public.posts where id = p_id;
end
$$;

revoke execute on function public.remove_post(bigint) from public, anon;
grant execute on function public.remove_post(bigint) to authenticated;

-- ───────── 오늘의 영업 상태 ─────────
-- day 가 오늘(한국 날짜)일 때만 화면에 쓰인다. 다음 날이면 저절로 풀린다.
create table public.store_status (
  store_id text primary key references public.store_codes,
  kind text not null check (kind in ('open', 'closed', 'soldout')),
  day date not null
);

alter table public.store_status enable row level security;
create policy "누구나 보기" on public.store_status for select to anon, authenticated using (true);
grant select on public.store_status to anon, authenticated;

-- p_kind 를 비우면 상태를 지운다
create function public.set_status(p_store text, p_kind text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.can_manage(p_store) then raise exception 'not allowed'; end if;
  if p_kind is null then
    delete from public.store_status where store_id = p_store;
  else
    insert into public.store_status (store_id, kind, day)
    values (p_store, p_kind, (now() at time zone 'Asia/Seoul')::date)
    on conflict (store_id) do update set kind = excluded.kind, day = excluded.day;
  end if;
end
$$;

revoke execute on function public.set_status(text, text) from public, anon;
grant execute on function public.set_status(text, text) to authenticated;

-- ───────── 사장님이 고친 가게 정보 ─────────
-- data = { address, phone, hours, closedOn, firstPick, benefit, menus } 가운데 고친 것. 기본 정보 위에 덮어씌워진다.
create table public.store_edits (
  store_id text primary key references public.store_codes,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.store_edits enable row level security;
create policy "누구나 보기" on public.store_edits for select to anon, authenticated using (true);
grant select on public.store_edits to anon, authenticated;

create function public.save_store_edit(p_store text, p_data jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.can_manage(p_store) then raise exception 'not allowed'; end if;
  if jsonb_typeof(p_data) <> 'object' or pg_column_size(p_data) > 200000 then raise exception 'bad data'; end if;
  insert into public.store_edits (store_id, data) values (p_store, p_data)
  on conflict (store_id) do update set data = excluded.data, updated_at = now();
end
$$;

revoke execute on function public.save_store_edit(text, jsonb) from public, anon;
grant execute on function public.save_store_edit(text, jsonb) to authenticated;

-- ───────── 사장님 화면의 "학생들의 관심" ─────────
-- 그 가게의 숫자만 돌려준다. last_total = 그 앞 7일의 살펴봄+길찾기+도장, via_others = 다른 가게에 먼저 들렀다가 온 도장
create function public.store_overview(p_store text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  w1 timestamptz := now() - interval '7 days';
  w2 timestamptz := now() - interval '14 days';
begin
  if not public.can_manage(p_store) then raise exception 'not allowed'; end if;
  return jsonb_build_object(
    'views', (select count(*) from public.interest where store_id = p_store and kind = 'view' and at >= w1),
    'maps', (select count(*) from public.interest where store_id = p_store and kind = 'map' and at >= w1),
    'visits', (select count(*) from public.stamps where store_id = p_store and at >= w1),
    'last_total',
      (select count(*) from public.interest where store_id = p_store and at >= w2 and at < w1)
      + (select count(*) from public.stamps where store_id = p_store and at >= w2 and at < w1),
    'via_others', (
      select count(*) from public.stamps s
      where s.store_id = p_store and s.at >= w1
        and exists (select 1 from public.stamps o where o.user_id = s.user_id and o.store_id <> p_store and o.at < s.at)
    ),
    'feedback', (
      select coalesce(jsonb_agg(to_jsonb(f) order by f.at desc), '[]'::jsonb)
      from (select id, body, at from public.feedback where store_id = p_store order by at desc limit 100) f
    )
  );
end
$$;

revoke execute on function public.store_overview(text) from public, anon;
grant execute on function public.store_overview(text) to authenticated;
