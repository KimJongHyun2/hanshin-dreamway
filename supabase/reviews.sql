-- 한신꿈길 리뷰 테이블. schema.sql 을 실행한 뒤에, SQL Editor 에 통째로 붙여 넣고 한 번 실행한다.
--
-- 리뷰는 그 가게에서 도장을 받은 회원만 쓸 수 있고, 한 가게에 한 사람이 하나씩이다 (다시 쓰면 고쳐진다).
-- 글쓴이 이름은 회원 정보(profiles)의 닉네임을 그때그때 가져와 보여 준다. 닉네임을 바꾸면 리뷰의 이름도 바뀐다.
-- 테이블은 앱에서 직접 읽거나 쓸 수 없고, 아래 함수 세 개로만 다룬다.
-- (회원 정보에는 전화번호와 이메일이 있어서, 닉네임만 꺼내 주는 함수를 거치게 했다.)

create table public.reviews (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles on delete cascade,
  store_id text not null references public.store_codes,
  body text not null check (char_length(body) between 1 and 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, store_id)
);

create index reviews_store on public.reviews (store_id, created_at desc);

alter table public.reviews enable row level security;
revoke all on public.reviews from anon, authenticated;

-- 한 가게의 리뷰 목록. 로그인하지 않아도 볼 수 있다. mine = 내가 쓴 것인지
create function public.list_reviews(p_store text)
returns table (id bigint, nick text, body text, created_at timestamptz, mine boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select r.id, p.nick, r.body, r.created_at, coalesce(r.user_id = (select auth.uid()), false)
  from public.reviews r
  join public.profiles p on p.id = r.user_id
  where r.store_id = p_store
  order by r.created_at desc
$$;

grant execute on function public.list_reviews(text) to anon, authenticated;

-- 리뷰 쓰기·고치기. 돌려주는 값: saved / bad-body / no-profile / no-stamp
create function public.save_review(p_store text, p_body text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  txt text := btrim(coalesce(p_body, ''));
begin
  if uid is null then
    raise exception 'login required';
  end if;
  if char_length(txt) < 1 or char_length(txt) > 300 then
    return 'bad-body';
  end if;
  if not exists (select 1 from public.profiles where id = uid) then
    return 'no-profile';
  end if;
  if not exists (select 1 from public.stamps where user_id = uid and store_id = p_store) then
    return 'no-stamp';
  end if;
  insert into public.reviews (user_id, store_id, body)
  values (uid, p_store, txt)
  on conflict (user_id, store_id) do update set body = excluded.body, updated_at = now();
  return 'saved';
end
$$;

revoke execute on function public.save_review(text, text) from public, anon;
grant execute on function public.save_review(text, text) to authenticated;

-- 내 리뷰 지우기
create function public.delete_review(p_store text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.reviews where user_id = auth.uid() and store_id = p_store;
end
$$;

revoke execute on function public.delete_review(text) from public, anon;
grant execute on function public.delete_review(text) to authenticated;
