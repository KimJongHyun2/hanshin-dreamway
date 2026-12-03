-- 쿠오 뽑기권 (한 가게 도장 6개 = 그 가게 뽑기 1번). coupons.sql, master.sql 을 실행한 뒤에 SQL Editor 에 통째로 붙여 넣고 한 번 실행한다.
-- 뽑은 기록은 coupon_uses 에 kind = 'gacha' 로 남기고, 나온 굿즈 id 는 item 칸에 둔다.
-- 지금은 화면에서 안 가진 것 중 하나를 고르게(균등) 뽑아 보낸다. 확률을 바꿀 때 이 함수를 다시 쓴다.

alter table public.coupon_uses add column if not exists item text;
alter table public.coupon_uses drop constraint if exists coupon_uses_kind_check;
alter table public.coupon_uses add constraint coupon_uses_kind_check check (kind in ('cola', 'gacha'));

-- used = 이번에 뽑음, already = 이 가게 뽑기권을 이미 씀, not-yet = 도장이 모자람
create or replace function public.draw_gacha(p_store text, p_item text)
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
  if p_item is null or length(p_item) > 40 then
    raise exception 'bad item';
  end if;
  -- 마스터는 도장 수와 상관없이 뽑을 수 있다 (한 가게에 한 번은 그대로)
  if not exists (select 1 from public.masters where user_id = uid) then
    select count(*) into have from public.stamps where user_id = uid and store_id = p_store;
    if have < 6 then
      return 'not-yet';
    end if;
  end if;
  insert into public.coupon_uses (user_id, store_id, kind, item) values (uid, p_store, 'gacha', p_item)
  on conflict do nothing;
  if not found then
    return 'already';
  end if;
  return 'used';
end
$$;

revoke execute on function public.draw_gacha(text, text) from public, anon;
grant execute on function public.draw_gacha(text, text) to authenticated;
