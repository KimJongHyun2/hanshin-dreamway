-- 운영진 계정과 운영진이 보는 통계. reviews-nick.sql 까지 실행한 뒤에, SQL Editor 에 통째로 붙여 넣고 한 번 실행한다.
--
-- 운영진은 따로 아이디를 만들지 않는다. 앱에 가입한 계정 가운데 admins 표에 넣은 계정이 운영진이다.
-- 운영진 넣기 (이 파일을 실행한 다음, 이메일만 바꿔서 따로 실행):
--   insert into public.admins (user_id) select id from auth.users where email = '운영진 이메일';
-- 운영진 빼기:
--   delete from public.admins where user_id = (select id from auth.users where email = '운영진 이메일');

-- ───────── 운영진 ─────────
-- 정책을 두지 않아서 앱에서는 읽거나 고칠 수 없다. 대시보드(SQL Editor, Table Editor)에서만 넣고 뺀다.
create table public.admins (
  user_id uuid primary key references auth.users on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

-- 지금 로그인한 사람이 운영진인지
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()))
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- ───────── 학생의 관심 기록 ─────────
-- 가게 화면을 열었는지(view), 길찾기를 눌렀는지(map). 누가 했는지는 남기지 않는다. 로그인하지 않아도 쌓인다.
create table public.interest (
  id bigint generated always as identity primary key,
  store_id text not null references public.store_codes,
  kind text not null check (kind in ('view', 'map')),
  at timestamptz not null default now()
);

create index interest_store on public.interest (store_id, at desc);

alter table public.interest enable row level security;
revoke all on public.interest from anon, authenticated;

create function public.log_interest(p_store text, p_kind text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_kind in ('view', 'map') and exists (select 1 from public.store_codes where store_id = p_store) then
    insert into public.interest (store_id, kind) values (p_store, p_kind);
  end if;
end
$$;

grant execute on function public.log_interest(text, text) to anon, authenticated;

-- ───────── 사장님께 한마디 ─────────
-- 공개되지 않고 운영진만 본다. 로그인하지 않아도 남길 수 있다.
create table public.feedback (
  id bigint generated always as identity primary key,
  store_id text not null references public.store_codes,
  body text not null check (char_length(body) between 1 and 300),
  at timestamptz not null default now()
);

alter table public.feedback enable row level security;
revoke all on public.feedback from anon, authenticated;

create function public.send_feedback(p_store text, p_body text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  txt text := btrim(coalesce(p_body, ''));
begin
  if char_length(txt) between 1 and 300 and exists (select 1 from public.store_codes where store_id = p_store) then
    insert into public.feedback (store_id, body) values (p_store, txt);
  end if;
end
$$;

grant execute on function public.send_feedback(text, text) to anon, authenticated;

-- ───────── 운영진이 보는 현황 ─────────
-- 운영진이 아니면 오류가 난다. 가게별 숫자와 최근 한마디 100개를 한 번에 돌려준다.
create function public.admin_overview()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  week timestamptz := now() - interval '7 days';
begin
  if not public.is_admin() then
    raise exception 'admin only';
  end if;
  return jsonb_build_object(
    'members', (select count(*) from public.profiles),
    'stores', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'store_id', c.store_id,
        'stamps', (select count(*) from public.stamps s where s.store_id = c.store_id),
        'stamps_week', (select count(*) from public.stamps s where s.store_id = c.store_id and s.at >= week),
        'visitors', (select count(distinct s.user_id) from public.stamps s where s.store_id = c.store_id),
        'views_week', (select count(*) from public.interest i where i.store_id = c.store_id and i.kind = 'view' and i.at >= week),
        'maps_week', (select count(*) from public.interest i where i.store_id = c.store_id and i.kind = 'map' and i.at >= week),
        'reviews', (select count(*) from public.reviews r where r.store_id = c.store_id)
      )), '[]'::jsonb)
      from public.store_codes c
    ),
    'feedback', (
      select coalesce(jsonb_agg(to_jsonb(f) order by f.at desc), '[]'::jsonb)
      from (select id, store_id, body, at from public.feedback order by at desc limit 100) f
    )
  );
end
$$;

revoke execute on function public.admin_overview() from public, anon;
grant execute on function public.admin_overview() to authenticated;
