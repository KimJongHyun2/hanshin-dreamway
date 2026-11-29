-- 계정을 지워도 그 사람이 쓴 리뷰는 남게 한다. reviews-nick.sql 을 실행한 뒤에, SQL Editor 에 통째로 붙여 넣고 한 번 실행한다.
--
-- 전에는 계정(회원 정보)을 지우면 리뷰도 같이 지워졌다. 이제는 리뷰는 남고 "누가 썼는지"만 비워진다.
-- 리뷰에 적어 둔 공개 닉네임이 그대로 보이고, 닉네임을 따로 적지 않은 옛 리뷰는 "탈퇴한 회원"으로 보인다.
-- 첨부 사진·동영상도 저장소에 남는다.

alter table public.reviews alter column user_id drop not null;
alter table public.reviews drop constraint reviews_user_id_fkey;
alter table public.reviews
  add constraint reviews_user_id_fkey foreign key (user_id) references public.profiles on delete set null;

-- 글쓴이가 없는 리뷰도 목록에 나오게 한다 (돌려주는 칸은 그대로라 지우지 않고 바꿔 끼운다)
create or replace function public.list_reviews(p_store text)
returns table (id bigint, nick text, body text, media jsonb, created_at timestamptz, mine boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select r.id, coalesce(r.nick, p.nick, '탈퇴한 회원'), r.body, r.media, r.created_at, coalesce(r.user_id = (select auth.uid()), false)
  from public.reviews r
  left join public.profiles p on p.id = r.user_id
  where r.store_id = p_store
  order by r.created_at desc
$$;
