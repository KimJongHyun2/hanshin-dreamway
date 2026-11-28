-- 한신꿈길 1차 테이블: 회원 정보, 도장, 쿠오 먹이.
-- Supabase 대시보드 → SQL Editor 에 통째로 붙여 넣고 한 번 실행한다.
-- 가게 정보·소식·사장님 화면 기록은 아직 여기에 없다 (기기 저장 그대로).

-- ───────── 회원 정보 ─────────
-- 본인만 읽고 쓸 수 있다. 이메일과 전화번호가 들어 있으므로 다른 사람에게는 열지 않는다.
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  nick text not null check (char_length(nick) between 1 and 10),
  email text check (char_length(email) <= 200),
  phone text check (char_length(phone) <= 20),
  -- 알림(문자·이메일·카카오)을 받겠다고 했는지와 그렇게 정한 때. 알림은 notify가 true인 사람에게만 보낸다
  notify boolean not null default false,
  notify_at timestamptz,
  -- 쿠오가 지금 쓰고 있는 꾸미기 { head?: string, body?: string }
  wear jsonb not null default '{}',
  -- 관심 매장으로 담아 둔 가게 id
  favorites text[] not null default '{}',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "본인 정보만" on public.profiles
  for all to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

grant select, insert, update on public.profiles to authenticated;

-- ───────── 매장 도장 코드 ─────────
-- 정책을 하나도 두지 않아서 앱에서는 읽을 수 없다. add_stamp 함수만 본다.
create table public.store_codes (
  store_id text primary key,
  code text not null
);

alter table public.store_codes enable row level security;
revoke all on public.store_codes from anon, authenticated;

insert into public.store_codes (store_id, code) values
  ('janggeum', 'JG41'),
  ('terirose', 'TR27'),
  ('yusin', 'YS63'),
  ('nanuri', 'NR85'),
  ('yangsan', 'YG19'),
  ('jjimdak', 'JD52');

-- ───────── 도장 ─────────
-- 앱에서 직접 넣을 수 없고 add_stamp 함수로만 쌓인다. 한 가게에서 하루(한국 날짜)에 한 번.
create table public.stamps (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  store_id text not null references public.store_codes,
  at timestamptz not null default now(),
  day date not null,
  unique (user_id, store_id, day)
);

alter table public.stamps enable row level security;

create policy "본인 도장만 보기" on public.stamps
  for select to authenticated
  using ((select auth.uid()) = user_id);

grant select on public.stamps to authenticated;

create function public.add_stamp(p_store text, p_code text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'login required';
  end if;
  if not exists (select 1 from public.store_codes where store_id = p_store and code = upper(trim(p_code))) then
    return 'bad-code';
  end if;
  insert into public.stamps (user_id, store_id, day)
  values (uid, p_store, (now() at time zone 'Asia/Seoul')::date)
  on conflict do nothing;
  if not found then
    return 'already-today';
  end if;
  return 'added';
end
$$;

revoke execute on function public.add_stamp(text, text) from public, anon;
grant execute on function public.add_stamp(text, text) to authenticated;

-- ───────── 쿠오 먹이 ─────────
-- 도장 하나가 먹이 하나다. 받은 도장보다 많이 줄 수 없게 feed_kuo 함수로만 쌓인다.
create table public.kuo_fed (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  store_id text not null references public.store_codes,
  at timestamptz not null default now()
);

create index kuo_fed_user on public.kuo_fed (user_id);

alter table public.kuo_fed enable row level security;

create policy "본인 기록만 보기" on public.kuo_fed
  for select to authenticated
  using ((select auth.uid()) = user_id);

grant select on public.kuo_fed to authenticated;

create function public.feed_kuo(p_store text)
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
  -- 같은 사람이 동시에 두 번 눌러도 하나씩 처리한다
  perform pg_advisory_xact_lock(hashtext(uid::text));
  select count(*) into have from public.stamps where user_id = uid and store_id = p_store;
  select count(*) into used from public.kuo_fed where user_id = uid and store_id = p_store;
  if used >= have then
    return false;
  end if;
  insert into public.kuo_fed (user_id, store_id) values (uid, p_store);
  return true;
end
$$;

revoke execute on function public.feed_kuo(text) from public, anon;
grant execute on function public.feed_kuo(text) to authenticated;
