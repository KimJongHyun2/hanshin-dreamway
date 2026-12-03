-- 도장판: 가게마다 리뷰 1개 = 도장 1개. 6개가 차면 새 판.
-- 판마다 3번째 도장 = 음료 1캔 쿠폰, 6번째 도장 = 쿠오 뽑기 티켓.
-- 가게별 QR은 쓰지 않는다 (공통 QR은 첫 화면으로만 온다).
-- gacha.sql 을 실행한 뒤에 SQL Editor 에 통째로 붙여 넣고 한 번 실행한다. review-stamp.sql 을 이미 실행했어도 그대로 덮어쓴다.

-- ───────── 도장은 리뷰로만 ─────────
revoke execute on function public.add_stamp(text, text) from authenticated;

drop function if exists public.save_review(text, text, text, jsonb, text);

-- 리뷰 쓰기·고치기. 그 가게에 처음 쓰는 리뷰면 도장을 같이 찍는다.
-- 돌려주는 값: saved / bad-nick / bad-body / bad-media / no-profile
create or replace function public.save_review(p_store text, p_nick text, p_body text, p_media jsonb)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  shown text := btrim(coalesce(p_nick, ''));
  txt text := btrim(coalesce(p_body, ''));
  files jsonb := coalesce(p_media, '[]'::jsonb);
begin
  if uid is null then
    raise exception 'login required';
  end if;
  if not exists (select 1 from public.store_codes where store_id = p_store) then
    raise exception 'unknown store';
  end if;
  if char_length(shown) < 1 or char_length(shown) > 10 then
    return 'bad-nick';
  end if;
  if char_length(regexp_replace(txt, '\s', '', 'g')) < 20 or char_length(txt) > 300 then
    return 'bad-body';
  end if;
  if jsonb_typeof(files) <> 'array' or jsonb_array_length(files) > 5 then
    return 'bad-media';
  end if;
  if exists (
    select 1 from jsonb_array_elements(files) f
    where coalesce(f->>'kind', '') not in ('image', 'video')
       or coalesce(f->>'path', '') not like uid::text || '/%'
  ) then
    return 'bad-media';
  end if;
  if not exists (select 1 from public.profiles where id = uid) then
    return 'no-profile';
  end if;
  if not exists (select 1 from public.stamps where user_id = uid and store_id = p_store) then
    insert into public.stamps (user_id, store_id, day)
    values (uid, p_store, (now() at time zone 'Asia/Seoul')::date)
    on conflict do nothing;
  end if;
  insert into public.reviews (user_id, store_id, nick, body, media)
  values (uid, p_store, shown, txt, files)
  on conflict (user_id, store_id) do update set nick = excluded.nick, body = excluded.body, media = excluded.media, updated_at = now();
  return 'saved';
end
$$;

revoke execute on function public.save_review(text, text, text, jsonb) from public, anon;
grant execute on function public.save_review(text, text, text, jsonb) to authenticated;

-- ───────── 판마다 쿠폰·티켓 ─────────
-- 쿠폰은 판마다 한 장씩 생기므로 한 사람이 여러 장 쓸 수 있다
alter table public.coupon_uses alter column store_id drop not null;
alter table public.coupon_uses drop constraint if exists coupon_uses_user_id_store_id_kind_key;
drop index if exists public.coupon_uses_once;

-- 도장 합계 = 도장을 받은 가게 수
create or replace function public.stamp_total(p_user uuid)
returns int
language sql
stable
security definer
set search_path = ''
as $$
  select count(distinct store_id)::int from public.stamps where user_id = p_user
$$;
revoke execute on function public.stamp_total(uuid) from public, anon, authenticated;

-- 음료 쿠폰: 판마다 3번째 도장에 한 장. used / not-yet
drop function if exists public.use_coupon(text, text);
create function public.use_coupon(p_store text, p_kind text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  n int;
  used int;
begin
  if uid is null then
    raise exception 'login required';
  end if;
  if p_kind <> 'cola' then
    raise exception 'unknown coupon';
  end if;
  perform pg_advisory_xact_lock(hashtext(uid::text || 'cola'));
  if not exists (select 1 from public.masters where user_id = uid) then
    n := public.stamp_total(uid);
    select count(*) into used from public.coupon_uses where user_id = uid and kind = 'cola';
    if used >= n / 6 + (case when n % 6 >= 3 then 1 else 0 end) then
      return 'not-yet';
    end if;
  end if;
  insert into public.coupon_uses (user_id, store_id, kind) values (uid, p_store, 'cola');
  return 'used';
end
$$;
revoke execute on function public.use_coupon(text, text) from public, anon;
grant execute on function public.use_coupon(text, text) to authenticated;

-- 뽑기: 판마다 6번째 도장에 티켓 한 장. used / not-yet
drop function if exists public.draw_gacha(text, text);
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
    if used >= public.stamp_total(uid) / 6 then
      return 'not-yet';
    end if;
  end if;
  insert into public.coupon_uses (user_id, kind, item) values (uid, 'gacha', p_item);
  return 'used';
end
$$;
revoke execute on function public.draw_gacha(text) from public, anon;
grant execute on function public.draw_gacha(text) to authenticated;
