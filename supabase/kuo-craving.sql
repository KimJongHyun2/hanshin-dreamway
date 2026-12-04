-- 쿠오가 먹고 싶은 것: 오전 11:30, 오후 5:30부터 한 시간 동안 쿠오가 가게 메뉴 하나를 먹고 싶다고 말한다.
-- 확인을 누르면 그 가게 먹이를 하나 받는다. 한 사람이 한 칸(날짜+점심/저녁)에 한 번.
-- SQL Editor 에 통째로 붙여 넣고 한 번 실행한다. (master.sql 다음에 실행한다. feed_kuo를 다시 쓴다)

create table if not exists public.kuo_cravings (
  user_id uuid not null references auth.users (id) on delete cascade,
  slot text not null,          -- 예: 2026-12-04-lunch
  store_id text not null references public.store_codes,
  menu text not null,
  at timestamptz not null default now(),
  primary key (user_id, slot)
);
alter table public.kuo_cravings enable row level security;

drop policy if exists "본인 기록만 보기" on public.kuo_cravings;
create policy "본인 기록만 보기" on public.kuo_cravings
  for select to authenticated
  using ((select auth.uid()) = user_id);
grant select on public.kuo_cravings to authenticated;

-- 확인 누르기. 서버 시간(서울)으로 지금 열린 칸인지 본다. got = 받음, already = 이미 받음, closed = 열린 시간이 아님
create or replace function public.claim_craving(p_store text, p_menu text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  t timestamp := now() at time zone 'Asia/Seoul';
  m int := extract(hour from t)::int * 60 + extract(minute from t)::int;
  k text;
begin
  if uid is null then
    raise exception 'login required';
  end if;
  if m >= 690 and m < 750 then k := to_char(t, 'YYYY-MM-DD') || '-lunch';
  elsif m >= 1050 and m < 1110 then k := to_char(t, 'YYYY-MM-DD') || '-dinner';
  else return 'closed';
  end if;
  insert into public.kuo_cravings (user_id, slot, store_id, menu) values (uid, k, p_store, left(p_menu, 60))
  on conflict do nothing;
  if found then return 'got'; end if;
  return 'already';
end
$$;
revoke execute on function public.claim_craving(text, text) from public, anon;
grant execute on function public.claim_craving(text, text) to authenticated;

-- 쿠오 먹이: 도장에 더해 쿠오가 먹고 싶다고 해서 받은 먹이도 센다. 마스터는 늘
create or replace function public.feed_kuo(p_store text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  have int;
  used int;
begin
  if uid is null then
    raise exception 'login required';
  end if;
  if exists (select 1 from public.masters where user_id = uid) then
    insert into public.kuo_fed (user_id, store_id) values (uid, p_store);
    return true;
  end if;
  -- 같은 사람이 동시에 두 번 눌러도 하나씩 처리한다
  perform pg_advisory_xact_lock(hashtext(uid::text));
  select count(*) into have from public.stamps where user_id = uid and store_id = p_store;
  have := have + (select count(*) from public.kuo_cravings where user_id = uid and store_id = p_store);
  select count(*) into used from public.kuo_fed where user_id = uid and store_id = p_store;
  if used >= have then
    return false;
  end if;
  insert into public.kuo_fed (user_id, store_id) values (uid, p_store);
  return true;
end
$$;
