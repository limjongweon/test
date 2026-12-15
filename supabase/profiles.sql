-- 강사 프로필(강사 소개 페이지) 설정. Supabase SQL Editor 에서 실행. 여러 번 실행해도 안전합니다.
-- 기존 함수 is_admin(), is_approved_instructor() 를 사용합니다.

------------------------------------------------------------------
-- 1. 표
------------------------------------------------------------------
create table if not exists public.instructor_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (length(name) between 1 and 40),
  headline text check (length(headline) <= 80),
  career text check (length(career) <= 800),
  photo_path text,
  published boolean not null default false,      -- 강사 본인의 공개 동의
  admin_hidden boolean not null default false,   -- 관리자가 숨김 처리
  updated_at timestamptz not null default now()
);
alter table public.instructor_profiles enable row level security;

------------------------------------------------------------------
-- 2. 정책 (이 표 정책만 지우고 다시 만듦)
------------------------------------------------------------------
drop policy if exists "profiles public read" on public.instructor_profiles;
drop policy if exists "profiles own read" on public.instructor_profiles;
drop policy if exists "profiles admin read" on public.instructor_profiles;
drop policy if exists "profiles own insert" on public.instructor_profiles;
drop policy if exists "profiles own update" on public.instructor_profiles;
drop policy if exists "profiles own delete" on public.instructor_profiles;
drop policy if exists "profiles admin delete" on public.instructor_profiles;

-- 누구나: 본인이 동의했고 관리자가 숨기지 않은 프로필만
create policy "profiles public read" on public.instructor_profiles
  for select to anon, authenticated using (published and not admin_hidden);
-- 본인 프로필은 본인이 항상 조회, 관리자는 전부 조회
create policy "profiles own read" on public.instructor_profiles
  for select to authenticated using (user_id = auth.uid());
create policy "profiles admin read" on public.instructor_profiles
  for select to authenticated using (public.is_admin());
-- 승인된 강사(또는 관리자)만 본인 프로필을 만들고 고칠 수 있음
create policy "profiles own insert" on public.instructor_profiles
  for insert to authenticated
  with check (user_id = auth.uid() and admin_hidden = false
              and (public.is_approved_instructor() or public.is_admin()));
create policy "profiles own update" on public.instructor_profiles
  for update to authenticated
  using (user_id = auth.uid() and (public.is_approved_instructor() or public.is_admin()))
  with check (user_id = auth.uid() and (public.is_approved_instructor() or public.is_admin()));
create policy "profiles own delete" on public.instructor_profiles
  for delete to authenticated using (user_id = auth.uid());
create policy "profiles admin delete" on public.instructor_profiles
  for delete to authenticated using (public.is_admin());

------------------------------------------------------------------
-- 3. 접근 권한(GRANT): admin_hidden 은 강사가 직접 바꿀 수 없게 열 단위로 제한
------------------------------------------------------------------
revoke all on public.instructor_profiles from anon, authenticated;
grant select on public.instructor_profiles to anon, authenticated;
grant insert (user_id, name, headline, career, photo_path, published, updated_at)
  on public.instructor_profiles to authenticated;
grant update (name, headline, career, photo_path, published, updated_at)
  on public.instructor_profiles to authenticated;
grant delete on public.instructor_profiles to authenticated;

-- 관리자 숨기기/보이기 (admin_hidden 은 이 함수로만 변경)
create or replace function public.set_profile_hidden(target uuid, hide boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'not allowed';
  end if;
  update public.instructor_profiles set admin_hidden = hide where user_id = target;
end $$;
revoke all on function public.set_profile_hidden(uuid, boolean) from public, anon;
grant execute on function public.set_profile_hidden(uuid, boolean) to authenticated;

------------------------------------------------------------------
-- 4. 프로필 사진 저장소 (공개 읽기, 쓰기는 본인 폴더만, 2MB)
------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-photos', 'profile-photos', true, 2097152,
        array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
  set public = true, file_size_limit = 2097152,
      allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "profile photos read" on storage.objects;
create policy "profile photos read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'profile-photos');

drop policy if exists "profile photos own insert" on storage.objects;
create policy "profile photos own insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'profile-photos'
              and (storage.foldername(name))[1] = auth.uid()::text
              and (public.is_approved_instructor() or public.is_admin()));

drop policy if exists "profile photos own delete" on storage.objects;
create policy "profile photos own delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'profile-photos'
         and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
