-- 날짜별 통계 (운영진 화면과 사장님 화면의 그래프). owner-data.sql 을 실행한 뒤에, SQL Editor 에 통째로 붙여 넣고 한 번 실행한다.
--
-- p_store 를 비우면 여섯 가게 전체(운영진만), 가게 id를 주면 그 가게(그 가게의 사장님과 운영진만).
-- 최근 p_days 일(7~90)을 한국 날짜로 하루씩 세어, 오래된 날부터 돌려준다.
-- views = 가게 화면을 연 횟수, maps = 길찾기를 누른 횟수, stamps = 찍힌 도장, reviews = 새로 쓴 리뷰

create function public.daily_stats(p_store text, p_days int)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  n int := least(greatest(coalesce(p_days, 14), 7), 90);
  today date := (now() at time zone 'Asia/Seoul')::date;
begin
  if p_store is null then
    if not public.is_admin() then raise exception 'not allowed'; end if;
  elsif not public.can_manage(p_store) then
    raise exception 'not allowed';
  end if;
  return (
    select coalesce(jsonb_agg(jsonb_build_object(
      'day', d.day,
      'views', (select count(*) from public.interest i
                where i.kind = 'view' and (i.at at time zone 'Asia/Seoul')::date = d.day and (p_store is null or i.store_id = p_store)),
      'maps', (select count(*) from public.interest i
               where i.kind = 'map' and (i.at at time zone 'Asia/Seoul')::date = d.day and (p_store is null or i.store_id = p_store)),
      'stamps', (select count(*) from public.stamps s
                 where s.day = d.day and (p_store is null or s.store_id = p_store)),
      'reviews', (select count(*) from public.reviews r
                  where (r.created_at at time zone 'Asia/Seoul')::date = d.day and (p_store is null or r.store_id = p_store))
    ) order by d.day), '[]'::jsonb)
    from (select (today - g)::date as day from generate_series(0, n - 1) g) d
  );
end
$$;

revoke execute on function public.daily_stats(text, int) from public, anon;
grant execute on function public.daily_stats(text, int) to authenticated;
