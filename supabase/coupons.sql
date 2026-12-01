-- 도장으로 받는 쿠폰 (한 가게 도장 3개 = 그 가게 콜라 1개). schema.sql 을 실행한 뒤에, SQL Editor 에 통째로 붙여 넣고 한 번 실행한다.
-- 쿠폰은 도장 수로 정해지고, 여기에는 "썼다"는 기록만 쌓는다. 학생이 사장님 앞에서 직접 눌러 쓴다.

create table public.coupon_uses (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  store_id text not null references public.store_codes,
  kind text not null check (kind in ('cola')),
  at timestamptz not null default now(),
  unique (user_id, store_id, kind)
);

alter table public.coupon_uses enable row level security;

create policy "본인 기록만 보기" on public.coupon_uses
  for select to authenticated
  using ((select auth.uid()) = user_id);

grant select on public.coupon_uses to authenticated;

-- used = 이번에 씀, already = 이미 씀, not-yet = 도장이 모자람
create function public.use_coupon(p_store text, p_kind text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  have int;
begin
  if uid is null then
    raise exception 'login required';
  end if;
  if p_kind <> 'cola' then
    raise exception 'unknown coupon';
  end if;
  select count(*) into have from public.stamps where user_id = uid and store_id = p_store;
  if have < 3 then
    return 'not-yet';
  end if;
  insert into public.coupon_uses (user_id, store_id, kind) values (uid, p_store, p_kind)
  on conflict do nothing;
  if not found then
    return 'already';
  end if;
  return 'used';
end
$$;

revoke execute on function public.use_coupon(text, text) from public, anon;
grant execute on function public.use_coupon(text, text) to authenticated;
