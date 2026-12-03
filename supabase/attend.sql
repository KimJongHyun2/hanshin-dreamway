-- 출석: 앱에 들어올 때마다 오늘(서울 기준)을 찍는다. 쿠오 꾸미기(출석 1·3·7일, 크리스마스)에 쓴다.
-- SQL Editor 에 통째로 붙여 넣고 한 번 실행한다.

create table if not exists public.attend (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  primary key (user_id, day)
);
alter table public.attend enable row level security;

-- 오늘 출석을 찍고, 내가 출석한 날을 모두 돌려준다
create or replace function public.check_in()
returns setof date
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    return;
  end if;
  insert into public.attend (user_id, day) values (uid, (now() at time zone 'Asia/Seoul')::date)
  on conflict do nothing;
  return query select a.day from public.attend a where a.user_id = uid order by a.day;
end
$$;
revoke execute on function public.check_in() from public, anon;
grant execute on function public.check_in() to authenticated;
