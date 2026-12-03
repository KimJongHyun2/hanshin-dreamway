-- 리뷰 좋아요. 좋아요가 많은 리뷰가 위로 온다.
-- reviews-keep.sql 을 실행한 뒤에 SQL Editor 에 통째로 붙여 넣고 한 번 실행한다.
-- 한 사람이 리뷰 하나에 한 번. 내 리뷰에는 누를 수 없다.

create table if not exists public.review_likes (
  review_id bigint not null references public.reviews on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  at timestamptz not null default now(),
  primary key (review_id, user_id)
);
alter table public.review_likes enable row level security;
-- 앱에서 직접 읽고 쓰지 않는다. 아래 함수로만.

-- 좋아요 누르기·취소. 돌려주는 값: liked / unliked / mine / not-found
drop function if exists public.toggle_like(bigint);
create function public.toggle_like(p_id bigint)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  owner uuid;
begin
  if uid is null then
    raise exception 'login required';
  end if;
  select user_id into owner from public.reviews where id = p_id;
  if not found then
    return 'not-found';
  end if;
  if owner = uid then
    return 'mine';
  end if;
  delete from public.review_likes where review_id = p_id and user_id = uid;
  if found then
    return 'unliked';
  end if;
  insert into public.review_likes (review_id, user_id) values (p_id, uid) on conflict do nothing;
  return 'liked';
end
$$;
revoke execute on function public.toggle_like(bigint) from public, anon;
grant execute on function public.toggle_like(bigint) to authenticated;

-- 목록에 좋아요 수와 내가 눌렀는지를 더하고, 좋아요 많은 순 → 최신 순으로
drop function if exists public.list_reviews(text);
create function public.list_reviews(p_store text)
returns table (id bigint, nick text, body text, media jsonb, created_at timestamptz, mine boolean, likes int, liked boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select r.id, coalesce(r.nick, p.nick, '탈퇴한 회원'), r.body, r.media, r.created_at,
    coalesce(r.user_id = (select auth.uid()), false),
    (select count(*) from public.review_likes l where l.review_id = r.id)::int,
    exists (select 1 from public.review_likes l where l.review_id = r.id and l.user_id = (select auth.uid()))
  from public.reviews r
  left join public.profiles p on p.id = r.user_id
  where r.store_id = p_store
  order by 7 desc, r.created_at desc
$$;
grant execute on function public.list_reviews(text) to anon, authenticated;
