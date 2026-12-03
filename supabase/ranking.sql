-- 쿠오 순위표 (준 먹이 총수). master.sql 을 실행한 뒤에 SQL Editor 에 통째로 붙여 넣고 한 번 실행한다.
-- 다른 사람에게는 닉네임·쿠오 꾸미기(이름 포함)·먹이 수만 보여 준다. 마스터 계정은 뺀다.

drop function if exists public.kuo_ranking(int);
create function public.kuo_ranking(p_limit int default 20)
returns table (rank bigint, nick text, kuo_name text, wear jsonb, fed bigint, me boolean)
language sql
stable
security definer
set search_path = ''
as $$
  with counts as (
    select f.user_id, count(*) as fed
    from public.kuo_fed f
    where not exists (select 1 from public.masters m where m.user_id = f.user_id)
    group by f.user_id
  ),
  ranked as (
    select rank() over (order by c.fed desc) as rank, p.nick, p.wear ->> 'name' as kuo_name, p.wear, c.fed, c.user_id = auth.uid() as me
    from counts c
    join public.profiles p on p.id = c.user_id
  )
  -- 위에서 p_limit 명과, 거기에 없으면 내 줄을 함께 준다
  select r.rank, r.nick, r.kuo_name, r.wear, r.fed, r.me
  from ranked r
  where r.rank <= least(greatest(p_limit, 1), 100) or r.me
  order by r.rank, r.nick
$$;

revoke execute on function public.kuo_ranking(int) from public, anon;
grant execute on function public.kuo_ranking(int) to authenticated;
