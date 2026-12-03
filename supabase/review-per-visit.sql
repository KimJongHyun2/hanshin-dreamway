-- 먹을 때마다 리뷰 = 도장 = 쿠오 먹이 하나.
-- 같은 가게에 하루 한 번 새 리뷰를 쓸 수 있고, 새 리뷰마다 그 가게 도장이 찍힌다 (가게마다 6개까지).
-- 도장 합계 6개마다 새 판 (판마다 3번째 = 음료 1캔, 6번째 = 뽑기 티켓). 가게 6곳 × 6개 = 36개.
-- stamp-board.sql 을 실행한 뒤에 SQL Editor 에 통째로 붙여 넣고 한 번 실행한다.

-- 한 가게에 한 사람이 리뷰를 여러 개 쓸 수 있게
alter table public.reviews drop constraint if exists reviews_user_id_store_id_key;
create index if not exists reviews_user_store on public.reviews (user_id, store_id, created_at desc);

-- 도장 합계 = 받은 도장 수 (가게마다 6개까지만 센다)
create or replace function public.stamp_total(p_user uuid)
returns int
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(sum(least(n, 6)), 0)::int
  from (select count(*) as n from public.stamps where user_id = p_user group by store_id) s
$$;
revoke execute on function public.stamp_total(uuid) from public, anon, authenticated;

drop function if exists public.save_review(text, text, text, jsonb);

-- 리뷰 쓰기(p_id 없음)·고치기(p_id = 고칠 내 리뷰).
-- 새로 쓰면 그 가게 오늘 도장이 찍힌다 (가게마다 6개까지). 같은 가게에 하루 한 번.
-- 돌려주는 값: saved / bad-nick / bad-body / bad-media / no-profile / today-done / not-found
create function public.save_review(p_store text, p_nick text, p_body text, p_media jsonb, p_id bigint default null)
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
  today date := (now() at time zone 'Asia/Seoul')::date;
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

  -- 고치기
  if p_id is not null then
    update public.reviews set nick = shown, body = txt, media = files, updated_at = now()
    where id = p_id and user_id = uid and store_id = p_store;
    if not found then
      return 'not-found';
    end if;
    return 'saved';
  end if;

  -- 새로 쓰기: 같은 가게에 하루 한 번
  perform pg_advisory_xact_lock(hashtext(uid::text || p_store));
  if exists (
    select 1 from public.reviews
    where user_id = uid and store_id = p_store and (created_at at time zone 'Asia/Seoul')::date = today
  ) then
    return 'today-done';
  end if;
  insert into public.reviews (user_id, store_id, nick, body, media) values (uid, p_store, shown, txt, files);
  if (select count(*) from public.stamps where user_id = uid and store_id = p_store) < 6 then
    insert into public.stamps (user_id, store_id, day) values (uid, p_store, today)
    on conflict do nothing;
  end if;
  return 'saved';
end
$$;

revoke execute on function public.save_review(text, text, text, jsonb, bigint) from public, anon;
grant execute on function public.save_review(text, text, text, jsonb, bigint) to authenticated;

-- 내 리뷰 하나 지우기 (받은 도장은 그대로)
drop function if exists public.delete_review(text);
create function public.delete_review(p_id bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.reviews where id = p_id and user_id = auth.uid();
end
$$;

revoke execute on function public.delete_review(bigint) from public, anon;
grant execute on function public.delete_review(bigint) to authenticated;

-- 내가 리뷰를 쓴 가게 목록 (여러 번 써도 한 번만)
create or replace function public.my_reviewed()
returns setof text
language sql
stable
security definer
set search_path = ''
as $$
  select distinct store_id from public.reviews where user_id = (select auth.uid())
$$;
