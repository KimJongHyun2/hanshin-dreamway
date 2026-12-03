-- 도장판은 가게마다: 그 가게 3번째 도장 = 그 가게 음료 1캔 (그 가게에서만), 6번째 도장 = 쿠오 뽑기 티켓.
-- review-per-visit.sql 을 실행한 뒤에 SQL Editor 에 통째로 붙여 넣고 한 번 실행한다.

-- 음료 쿠폰은 가게마다 한 장. 가게 없이 남은 기록은 지운다
delete from public.coupon_uses where kind = 'cola' and store_id is null;
delete from public.coupon_uses a using public.coupon_uses b
where a.kind = 'cola' and b.kind = 'cola' and a.user_id = b.user_id and a.store_id = b.store_id and a.id > b.id;
create unique index if not exists coupon_uses_cola_once on public.coupon_uses (user_id, store_id) where kind = 'cola';

-- 음료 쿠폰: 그 가게 도장 3개, 그 가게에 한 번. used / already / not-yet
drop function if exists public.use_coupon(text, text);
create function public.use_coupon(p_store text, p_kind text)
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
  if p_kind <> 'cola' or p_store is null then
    raise exception 'unknown coupon';
  end if;
  if not exists (select 1 from public.masters where user_id = uid) then
    select count(*) into have from public.stamps where user_id = uid and store_id = p_store;
    if have < 3 then
      return 'not-yet';
    end if;
  end if;
  insert into public.coupon_uses (user_id, store_id, kind) values (uid, p_store, 'cola')
  on conflict do nothing;
  if not found then
    return 'already';
  end if;
  return 'used';
end
$$;
revoke execute on function public.use_coupon(text, text) from public, anon;
grant execute on function public.use_coupon(text, text) to authenticated;

-- 뽑기: 도장 6개를 채운 가게 하나마다 티켓 한 장. used / not-yet
drop function if exists public.draw_gacha(text);
create function public.draw_gacha(p_item text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  used int;
  full_stores int;
begin
  if uid is null then
    raise exception 'login required';
  end if;
  if p_item is null or length(p_item) > 40 then
    raise exception 'bad item';
  end if;
  perform pg_advisory_xact_lock(hashtext(uid::text || 'gacha'));
  if not exists (select 1 from public.masters where user_id = uid) then
    select count(*) into used from public.coupon_uses where user_id = uid and kind = 'gacha';
    select count(*) into full_stores from (
      select store_id from public.stamps where user_id = uid group by store_id having count(*) >= 6
    ) s;
    if used >= full_stores then
      return 'not-yet';
    end if;
  end if;
  insert into public.coupon_uses (user_id, kind, item) values (uid, 'gacha', p_item);
  return 'used';
end
$$;
revoke execute on function public.draw_gacha(text) from public, anon;
grant execute on function public.draw_gacha(text) to authenticated;
