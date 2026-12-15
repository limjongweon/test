-- 한국경제금융교육원 홈페이지: Supabase 보안 규칙(RLS) + 신규 기능 테이블
-- 실행 방법: Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 Run.
-- 주의: 아래 DO 블록은 대상 테이블/버킷의 "기존 정책"을 모두 지우고 새로 만듭니다.
--       여러 번 실행해도 같은 결과가 되도록(idempotent) 작성했습니다.
--       실행 전, 대시보드 > Database > Policies 에서 기존 정책을 한 번 훑어보세요.

------------------------------------------------------------------
-- 0. 헬퍼 함수
------------------------------------------------------------------
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins a where a.email = (auth.jwt() ->> 'email'));
$$;

create or replace function public.is_approved() returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (
    select 1 from public.instructor_applications i
    where i.user_id = auth.uid() and i.status = 'approved');
$$;

------------------------------------------------------------------
-- 1. 신규 테이블: 공개 현장 갤러리, VOD
------------------------------------------------------------------
create table if not exists public.public_gallery (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  place text,
  target text,
  lecture_date date,
  storage_path text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.vods (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  embed_url text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.public_gallery enable row level security;
alter table public.vods enable row level security;
alter table public.admins enable row level security;
alter table public.instructor_applications enable row level security;
alter table public.inquiries enable row level security;
alter table public.notices enable row level security;
alter table public.lecture_photos enable row level security;

------------------------------------------------------------------
-- 2. 기존 정책 제거 (대상 테이블만)
------------------------------------------------------------------
do $$
declare r record;
begin
  for r in
    select schemaname, tablename, policyname from pg_policies
    where schemaname = 'public'
      and tablename in ('admins','instructor_applications','inquiries','notices',
                        'lecture_photos','public_gallery','vods')
  loop
    execute format('drop policy %I on %I.%I', r.policyname, r.schemaname, r.tablename);
  end loop;
  -- storage.objects 는 다른 버킷 정책을 건드리지 않도록 두 버킷 관련 정책만 제거
  for r in
    select policyname from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and (coalesce(qual,'') || coalesce(with_check,'')) ~ '(lecture-photos|public-gallery)'
  loop
    execute format('drop policy %I on storage.objects', r.policyname);
  end loop;
end $$;

------------------------------------------------------------------
-- 3. 테이블 정책
------------------------------------------------------------------
-- admins: 본인 행만 조회 (관리자 여부 확인용). 추가/삭제는 대시보드에서만.
create policy admins_self_read on public.admins
  for select to authenticated using (email = (auth.jwt() ->> 'email'));

-- instructor_applications
create policy app_read on public.instructor_applications
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy app_insert on public.instructor_applications
  for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending' and reviewed_by is null);
-- 일반 사용자는 자기 신청을 '대기' 상태로만 수정 가능 (스스로 승인 불가)
create policy app_update_own on public.instructor_applications
  for update to authenticated
  using (user_id = auth.uid() and status in ('pending','rejected'))
  with check (user_id = auth.uid() and status = 'pending' and reviewed_by is null);
create policy app_admin_all on public.instructor_applications
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- inquiries: 누구나 접수(길이 제한), 원본 조회는 관리자만
create policy inq_insert on public.inquiries
  for insert to anon, authenticated
  with check (length(name) between 1 and 60 and length(phone) between 5 and 30
              and length(message) between 1 and 3000
              and coalesce(length(org), 0) <= 100);
create policy inq_admin_read on public.inquiries
  for select to authenticated using (public.is_admin());
create policy inq_admin_delete on public.inquiries
  for delete to authenticated using (public.is_admin());

-- 일반 강사용 문의 목록: 이름·연락처 없이 기관/종류/내용만
create or replace view public.inquiries_for_instructors as
  select id, type, org, message, created_at
  from public.inquiries
  where public.is_approved();
revoke all on public.inquiries_for_instructors from anon;
grant select on public.inquiries_for_instructors to authenticated;

-- notices: 승인된 강사 조회, 관리자만 작성
create policy notices_read on public.notices
  for select to authenticated using (public.is_approved());
create policy notices_admin on public.notices
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- lecture_photos: 승인된 강사 조회/업로드, 삭제는 관리자
create policy photos_read on public.lecture_photos
  for select to authenticated using (public.is_approved());
create policy photos_insert on public.lecture_photos
  for insert to authenticated
  with check (public.is_approved() and visibility = 'instructors');
create policy photos_admin_delete on public.lecture_photos
  for delete to authenticated using (public.is_admin());

-- public_gallery: 누구나 조회, 관리자만 올림/내림
create policy gallery_read on public.public_gallery
  for select to anon, authenticated using (true);
create policy gallery_admin on public.public_gallery
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- vods: 승인된 강사만 조회, 관리자만 관리
create policy vods_read on public.vods
  for select to authenticated using (public.is_approved());
create policy vods_admin on public.vods
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

------------------------------------------------------------------
-- 4. 저장소(Storage)
------------------------------------------------------------------
-- 강사 공유용(비공개) : 사진 10MB / 영상 mp4 포함 최대 50MB
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lecture-photos', 'lecture-photos', false, 52428800,
        array['image/jpeg','image/png','image/webp','image/heic','video/mp4'])
on conflict (id) do update
  set public = false, file_size_limit = 52428800,
      allowed_mime_types = array['image/jpeg','image/png','image/webp','image/heic','video/mp4'];

-- 홈페이지 공개용(사진만, 5MB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('public-gallery', 'public-gallery', true, 5242880,
        array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
  set public = true, file_size_limit = 5242880,
      allowed_mime_types = array['image/jpeg','image/png','image/webp'];

create policy lp_read on storage.objects
  for select to authenticated using (bucket_id = 'lecture-photos' and public.is_approved());
create policy lp_insert on storage.objects
  for insert to authenticated with check (bucket_id = 'lecture-photos' and public.is_approved());
create policy lp_admin_delete on storage.objects
  for delete to authenticated using (bucket_id = 'lecture-photos' and public.is_admin());

create policy pg_read on storage.objects
  for select to anon, authenticated using (bucket_id = 'public-gallery');
create policy pg_admin_insert on storage.objects
  for insert to authenticated with check (bucket_id = 'public-gallery' and public.is_admin());
create policy pg_admin_delete on storage.objects
  for delete to authenticated using (bucket_id = 'public-gallery' and public.is_admin());

------------------------------------------------------------------
-- 5. 기존 VOD 이전 (HTML에서 DB로)
------------------------------------------------------------------
insert into public.vods (title, embed_url, sort_order)
select '1. 합리적 소비(5분)',
       'https://drive.google.com/file/d/1aN1VLI67GKEstaJBTKNH7-BGrXW1C0hk/preview', 1
where not exists (select 1 from public.vods);
