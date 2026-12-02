-- 리뷰 글 길이를 공백 빼고 20자 이상, 300자 이하로 막고, 내가 리뷰를 쓴 가게 목록을 받을 수 있게 한다.
-- reviews-keep.sql 을 실행한 뒤에, SQL Editor 에 통째로 붙여 넣고 한 번 실행한다.
--
-- 20자: "맛있어요" 같은 한 줄로 채우지 못하게. 띄어쓰기로 채우지 못하게 공백은 세지 않는다.
-- 300자: 폰에서 리뷰 하나가 너무 길어지지 않게. 이미 올라간 리뷰는 그대로 두고, 새로 쓰거나 고칠 때만 확인한다.
-- 내가 리뷰를 쓴 가게는 쿠오 꾸미기(첫 리뷰 선물)에 쓴다.

-- 리뷰 쓰기·고치기. 받는 값은 그대로라 바꿔 끼운다. 돌려주는 값: saved / bad-nick / bad-body / bad-media / no-profile / no-stamp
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
  if char_length(shown) < 1 or char_length(shown) > 10 then
    return 'bad-nick';
  end if;
  if char_length(regexp_replace(txt, '\s', '', 'g')) < 20 or char_length(txt) > 300 then
    return 'bad-body';
  end if;
  -- 첨부는 5개까지, 내 폴더에 올린 사진·동영상만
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
    return 'no-stamp';
  end if;
  insert into public.reviews (user_id, store_id, nick, body, media)
  values (uid, p_store, shown, txt, files)
  on conflict (user_id, store_id) do update set nick = excluded.nick, body = excluded.body, media = excluded.media, updated_at = now();
  return 'saved';
end
$$;

-- 내가 리뷰를 쓴 가게 목록
create or replace function public.my_reviewed()
returns setof text
language sql
stable
security definer
set search_path = ''
as $$
  select store_id from public.reviews where user_id = (select auth.uid())
$$;

revoke execute on function public.my_reviewed() from public, anon;
grant execute on function public.my_reviewed() to authenticated;
