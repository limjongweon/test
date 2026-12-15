-- 한국경제금융교육원 홈페이지: Supabase 추가 설정 (기존 정책은 유지하고 필요한 것만 추가·수정)
-- 실행: Supabase 대시보드 > SQL Editor 에 붙여 넣고 Run. 여러 번 실행해도 안전합니다.
-- 기존 함수 is_admin(), is_approved_instructor() 를 그대로 사용합니다.

------------------------------------------------------------------
-- 1. 문의(inquiries): 승인 강사의 전체 조회를 없애고 관리자만 원본 조회
------------------------------------------------------------------
drop policy if exists "instructors read inquiries" on public.inquiries;

drop policy if exists "admin read inquiries" on public.inquiries;
create policy "admin read inquiries" on public.inquiries
  for select using (public.is_admin());

-- 접수는 누구나 가능하되 글자 수 제한(스팸·과도한 입력 방지)
drop policy if exists "anyone insert inquiry" on public.inquiries;
create policy "anyone insert inquiry" on public.inquiries
  for insert with check (
    length(name) between 1 and 60
    and length(phone) between 5 and 30
    and length(message) between 1 and 3000
    and coalesce(length(org), 0) <= 100
  );

-- 일반 강사용: 이름·연락처 없이 기관/종류/내용만 보이는 목록
create or replace view public.inquiries_for_instructors as
  select id, type, org, message, created_at
  from public.inquiries
  where public.is_approved_instructor();
revoke all on public.inquiries_for_instructors from anon, public;
grant select on public.inquiries_for_instructors to authenticated;

------------------------------------------------------------------
-- 2. 공개 현장 갤러리 / VOD 테이블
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

drop policy if exists "public read gallery" on public.public_gallery;
create policy "public read gallery" on public.public_gallery
  for select to anon, authenticated using (true);
drop policy if exists "admin manage gallery" on public.public_gallery;
create policy "admin manage gallery" on public.public_gallery
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "instructors read vods" on public.vods;
create policy "instructors read vods" on public.vods
  for select to authenticated using (public.is_approved_instructor());
drop policy if exists "admin manage vods" on public.vods;
create policy "admin manage vods" on public.vods
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

------------------------------------------------------------------
-- 3. 저장소: 강사 공유 버킷 용량 제한 + 홈페이지 공개 버킷
------------------------------------------------------------------
update storage.buckets
   set file_size_limit = 52428800  -- 50MB
 where id = 'lecture-photos';

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('public-gallery', 'public-gallery', true, 5242880,
        array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
  set public = true, file_size_limit = 5242880,
      allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "public read public gallery" on storage.objects;
create policy "public read public gallery" on storage.objects
  for select to anon, authenticated using (bucket_id = 'public-gallery');
drop policy if exists "admin insert public gallery" on storage.objects;
create policy "admin insert public gallery" on storage.objects
  for insert to authenticated with check (bucket_id = 'public-gallery' and public.is_admin());
drop policy if exists "admin delete public gallery" on storage.objects;
create policy "admin delete public gallery" on storage.objects
  for delete to authenticated using (bucket_id = 'public-gallery' and public.is_admin());

------------------------------------------------------------------
-- 4. 기존 VOD를 HTML에서 DB로 이전 (처음 한 번만 들어감)
------------------------------------------------------------------
insert into public.vods (title, embed_url, sort_order)
select '1. 합리적 소비(5분)',
       'https://drive.google.com/file/d/1aN1VLI67GKEstaJBTKNH7-BGrXW1C0hk/preview', 1
where not exists (select 1 from public.vods);

-- 강의 현장 공유: 대상자 입력 칸
alter table public.lecture_photos add column if not exists target text check (length(target) <= 60);

-- 공개된 사진 표시: 공개 갤러리에 원본 사진 번호를 기록
alter table public.public_gallery add column if not exists source_photo_id text;
