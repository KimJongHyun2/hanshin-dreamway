-- 마스터 계정: 학생 화면의 모든 것이 풀린 시연용 계정. owners.sql, coupons.sql 을 실행한 뒤에 쓴다.
--
-- 순서
--   1. 앱에서 master1@example.com 으로 회원가입한다 (학생 계정과 똑같이)
--   2. 이 파일을 SQL Editor 에 통째로 붙여 넣고 한 번 실행한다 (맨 아래에서 그 계정을 마스터로 넣는다)
--
-- 마스터는 앱 화면에서 여섯 가게 도장이 6개씩 다 있는 것처럼 보인다 (꿈길 완주, 수첩, 쿠오 꾸미기·맵 전부).
-- 도장은 서버에 넣지 않는다. 넣으면 사장님·운영진 화면의 도장 통계에 잡히기 때문이다.
-- 대신 쿠오 먹이 주기와 콜라 쿠폰은 도장이 없어도 서버가 받아 준다 (둘 다 통계에 쓰지 않는다).
-- 리뷰는 모두에게 보이므로 마스터도 실제 도장이 있어야 쓴다.
--
-- 마스터 빼기: delete from public.masters where user_id = (select id from auth.users where email = 'master1@example.com');

create table if not exists public.masters (
  user_id uuid primary key references auth.users on delete cascade,
  created_at timestamptz not null default now()
);

-- 정책을 두지 않아서 앱에서는 읽거나 고칠 수 없다. 대시보드에서만 넣고 뺀다.
alter table public.masters enable row level security;
revoke all on public.masters from anon, authenticated;

-- 지금 로그인한 사람의 역할에 master 를 더한다 (받는 값이 같아서 바꿔 끼운다)
create or replace function public.my_role()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'admin', exists (select 1 from public.admins where user_id = (select auth.uid())),
    'store', (select store_id from public.owners where user_id = (select auth.uid())),
    'master', exists (select 1 from public.masters where user_id = (select auth.uid()))
  )
$$;

-- 쿠오 먹이: 마스터는 도장 수와 상관없이 줄 수 있다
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
  select count(*) into used from public.kuo_fed where user_id = uid and store_id = p_store;
  if used >= have then
    return false;
  end if;
  insert into public.kuo_fed (user_id, store_id) values (uid, p_store);
  return true;
end
$$;

-- 쿠오 레벨 내리기: 마스터만. 먹이 기록을 최근 것부터 지워 p_keep개만 남긴다
create or replace function public.kuo_shrink(p_keep int)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null or not exists (select 1 from public.masters where user_id = uid) then
    return false;
  end if;
  delete from public.kuo_fed
  where user_id = uid
    and id not in (select id from public.kuo_fed where user_id = uid order by at, id limit greatest(p_keep, 0));
  return true;
end
$$;

revoke all on function public.kuo_shrink(int) from public, anon;
grant execute on function public.kuo_shrink(int) to authenticated;

-- 콜라 쿠폰: 마스터는 도장 수와 상관없이 쓸 수 있다 (한 가게에 한 번은 그대로)
create or replace function public.use_coupon(p_store text, p_kind text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  have int;
begin
  if uid is null then
    raise exception 'login required';
  end if;
  if p_kind <> 'cola' then
    raise exception 'unknown coupon';
  end if;
  if not exists (select 1 from public.masters where user_id = uid) then
    select count(*) into have from public.stamps where user_id = uid and store_id = p_store;
    if have < 3 then
      return 'not-yet';
    end if;
  end if;
  insert into public.coupon_uses (user_id, store_id, kind) values (uid, p_store, p_kind)
  on conflict do nothing;
  if not found then
    return 'already';
  end if;
  return 'used';
end
$$;

-- master1@example.com 을 마스터로 넣는다 (가입하지 않았으면 아무것도 들어가지 않는다)
insert into public.masters (user_id)
select id from auth.users where email = 'master1@example.com'
on conflict do nothing;
