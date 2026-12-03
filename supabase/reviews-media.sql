-- 리뷰에 사진·동영상 첨부를 더한다. reviews.sql 을 실행한 뒤에, SQL Editor 에 통째로 붙여 넣고 한 번 실행한다.
--
-- 파일은 Supabase Storage 의 review-media 통에 올라가고, 리뷰에는 그 경로만 적는다.
-- 첨부 조건: 사진·동영상 합계 5개, 사진 30MB(앱에서 1600px로 줄여 올림), 동영상 30MB. 글 길이는 reviews-rules.sql 에서 공백 빼고 20자 이상, 300자 이하로 바꾼다.
-- (개수와 내 폴더인지는 여기서 확인하고, 사진 크기·동영상 합계 50MB는 앱에서 올리기 전에 확인한다.)

-- ───────── 파일을 두는 통 ─────────
-- 누구나 볼 수 있고(리뷰가 공개이므로), 올리기와 지우기는 로그인한 사람이 자기 폴더(<내 id>/...)에만 할 수 있다.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'review-media',
  'review-media',
  true,
  31457280, -- 30MB
  array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/quicktime', 'video/webm']
);

create policy "리뷰 파일 올리기" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'review-media' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "내 리뷰 파일 보기" on storage.objects
  for select to authenticated
  using (bucket_id = 'review-media' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "내 리뷰 파일 지우기" on storage.objects
  for delete to authenticated
  using (bucket_id = 'review-media' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ───────── 리뷰에 첨부 칸 추가, 글 길이 2,000자로 ─────────
-- media = [{ "path": "<내 id>/<가게 id>/<파일 이름>", "kind": "image" 또는 "video" }, ...]
alter table public.reviews add column media jsonb not null default '[]';
alter table public.reviews drop constraint reviews_body_check;
alter table public.reviews add constraint reviews_body_check check (char_length(body) between 1 and 2000);

-- ───────── 함수 다시 만들기 (돌려주는 칸과 받는 값이 바뀌어서 지우고 새로 만든다) ─────────
drop function public.list_reviews(text);
drop function public.save_review(text, text);

create function public.list_reviews(p_store text)
returns table (id bigint, nick text, body text, media jsonb, created_at timestamptz, mine boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select r.id, p.nick, r.body, r.media, r.created_at, coalesce(r.user_id = (select auth.uid()), false)
  from public.reviews r
  join public.profiles p on p.id = r.user_id
  where r.store_id = p_store
  order by r.created_at desc
$$;

grant execute on function public.list_reviews(text) to anon, authenticated;

-- 리뷰 쓰기·고치기. 돌려주는 값: saved / bad-body / bad-media / no-profile / no-stamp
create function public.save_review(p_store text, p_body text, p_media jsonb)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  txt text := btrim(coalesce(p_body, ''));
  files jsonb := coalesce(p_media, '[]'::jsonb);
begin
  if uid is null then
    raise exception 'login required';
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
  insert into public.reviews (user_id, store_id, body, media)
  values (uid, p_store, txt, files)
  on conflict (user_id, store_id) do update set body = excluded.body, media = excluded.media, updated_at = now();
  return 'saved';
end
$$;

revoke execute on function public.save_review(text, text, jsonb) from public, anon;
grant execute on function public.save_review(text, text, jsonb) to authenticated;
