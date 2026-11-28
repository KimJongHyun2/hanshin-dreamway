-- 사장님 계정. admin.sql 을 실행한 뒤에, SQL Editor 에 통째로 붙여 넣고 한 번 실행한다.
--
-- 사장님도 따로 아이디를 만들지 않는다. 앱에 가입한 계정 가운데 owners 표에 넣은 계정이 그 가게의 사장님이다.
-- 사장님 계정으로 로그인하면 학생 화면이 아니라 자기 가게 관리 화면으로 바로 들어간다 (운영진은 운영진 화면으로).
--
-- 사장님 넣기 (이 파일을 실행한 다음, 이메일과 가게만 바꿔서 따로 실행):
--   insert into public.owners (user_id, store_id) select id, '가게 id' from auth.users where email = '사장님 이메일';
-- 가게 id: janggeum(장금이네 순대국) terirose(태리로제) yusin(유신이네) nanuri(나누리) yangsan(양산골) jjimdak(내가 찜한 닭)
-- 사장님 빼기:
--   delete from public.owners where user_id = (select id from auth.users where email = '사장님 이메일');

-- 한 계정이 한 가게를 맡는다. 정책을 두지 않아서 앱에서는 읽거나 고칠 수 없다.
create table public.owners (
  user_id uuid primary key references auth.users on delete cascade,
  store_id text not null references public.store_codes,
  created_at timestamptz not null default now()
);

alter table public.owners enable row level security;
revoke all on public.owners from anon, authenticated;

-- 지금 로그인한 사람의 역할: { "admin": 운영진인지, "store": 맡은 가게 id 또는 null }
create function public.my_role()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'admin', exists (select 1 from public.admins where user_id = (select auth.uid())),
    'store', (select store_id from public.owners where user_id = (select auth.uid()))
  )
$$;

revoke execute on function public.my_role() from public, anon;
grant execute on function public.my_role() to authenticated;
