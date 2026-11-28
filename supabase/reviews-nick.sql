-- 리뷰마다 공개 닉네임을 따로 적을 수 있게 한다. reviews-media.sql 을 실행한 뒤에, SQL Editor 에 통째로 붙여 넣고 한 번 실행한다.
--
-- 가입할 때 적은 닉네임과 다른 이름으로 리뷰를 남길 수 있다 (부담 없이 쓰게 하려는 것).
-- 리뷰에 닉네임이 적혀 있으면 그것을, 없으면(이전에 쓴 리뷰) 회원 정보의 닉네임을 보여 준다.

alter table public.reviews add column nick text check (char_length(nick) between 1 and 10);

-- 함수 다시 만들기 (받는 값이 바뀌어서 지우고 새로 만든다)
drop function public.list_reviews(text);
drop function public.save_review(text, text, jsonb);

create function public.list_reviews(p_store text)
returns table (id bigint, nick text, body text, media jsonb, created_at timestamptz, mine boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select r.id, coalesce(r.nick, p.nick), r.body, r.media, r.created_at, coalesce(r.user_id = (select auth.uid()), false)
  from public.reviews r
  join public.profiles p on p.id = r.user_id
  where r.store_id = p_store
  order by r.created_at desc
$$;

grant execute on function public.list_reviews(text) to anon, authenticated;

-- 리뷰 쓰기·고치기. 돌려주는 값: saved / bad-nick / bad-body / bad-media / no-profile / no-stamp
create function public.save_review(p_store text, p_nick text, p_body text, p_media jsonb)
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
  if char_length(txt) < 1 or char_length(txt) > 2000 then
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

revoke execute on function public.save_review(text, text, text, jsonb) from public, anon;
grant execute on function public.save_review(text, text, text, jsonb) to authenticated;
