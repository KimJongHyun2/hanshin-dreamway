-- 테스트 기간: 리뷰(도장) 하나마다 뽑기 티켓 한 장. store-board.sql 뒤에 SQL Editor 에서 한 번 실행한다.
-- 테스트가 끝나면 store-board.sql 의 draw_gacha 부분을 다시 실행해 되돌린다 (state.ts 의 TICKET_PER_REVIEW 도 false 로).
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
  earned int;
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
    select count(*) into earned from public.stamps where user_id = uid;
    if used >= earned then
      return 'not-yet';
    end if;
  end if;
  insert into public.coupon_uses (user_id, kind, item) values (uid, 'gacha', p_item);
  return 'used';
end
$$;
revoke execute on function public.draw_gacha(text) from public, anon;
grant execute on function public.draw_gacha(text) to authenticated;
