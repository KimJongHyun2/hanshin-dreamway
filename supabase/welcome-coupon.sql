-- 신규 가입 쿠폰 (한신꿈길 2000원, 한 사람 한 번). coupons.sql, gacha.sql 다음에 SQL Editor 에 통째로 붙여 넣고 한 번 실행한다.
-- 가입한 사람은 누구나 한 장 가지고 있다. 여기에는 "어느 가게에서 썼다"는 기록만 쌓는다.

alter table public.coupon_uses drop constraint if exists coupon_uses_kind_check;
alter table public.coupon_uses add constraint coupon_uses_kind_check check (kind in ('cola', 'gacha', 'welcome'));

-- 한 사람 한 번
create unique index if not exists coupon_uses_welcome_once on public.coupon_uses (user_id) where kind = 'welcome';

-- used = 이번에 씀, already = 이미 씀, expired = 기간이 지남
create or replace function public.use_welcome(p_store text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  -- 기간이 정해지면 적는다 (예: '2026-12-31 23:59:59+09'). state.ts 의 WELCOME_UNTIL 과 같게
  until timestamptz := null;
begin
  if uid is null then
    raise exception 'login required';
  end if;
  if until is not null and now() > until then
    return 'expired';
  end if;
  insert into public.coupon_uses (user_id, store_id, kind) values (uid, p_store, 'welcome')
  on conflict do nothing;
  if not found then
    return 'already';
  end if;
  return 'used';
end
$$;

revoke execute on function public.use_welcome(text) from public, anon;
grant execute on function public.use_welcome(text) to authenticated;
