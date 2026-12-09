-- =============================================================================
-- 001_student_info_v1.sql
-- 학생 정보 관리 시스템 1단계: students / student_documents 저장 계층
--
-- 상태    : 초안 (DRAFT) — MEA Reviewer 검토 및 사용자 명시적 승인 전 적용 금지
-- 대상    : 운영 Supabase epwlcallocdjkmgdmtlv (PostgreSQL 17.6)
-- 설계서  : docs/db-design-v1.md
-- 결정    : D-004, D-005, D-006, D-009
-- 롤백    : docs/sql/001_student_info_v1_rollback.sql
--
-- 원칙
--   * 순수 추가 변경: 기존 테이블·정책·함수·데이터를 변경하지 않는다.
--   * 권한: admin + consultant_lead 만 접근 (private.is_admin() OR private.is_consultant_lead()).
--   * 읽기: authenticated 에 SELECT 만 부여하고 RLS 로 제한한다.
--   * 쓰기: public RPC 래퍼(INVOKER) -> private SECURITY DEFINER 함수로만 수행한다.
--   * public 스키마 기본 ACL(anon/authenticated 전체 권한)을 명시적 REVOKE 로 차단한다.
--   * supabase_realtime publication 에 추가하지 않는다 (PII 브로드캐스트 금지).
--
-- 적용 방법
--   Supabase MCP apply_migration(name: 'student_info_v1') 또는 psql 로 파일 전체를 실행한다.
--   기존 마이그레이션 관례대로 begin/commit 으로 감싸 단일 트랜잭션으로 적용된다.
-- =============================================================================

begin;

set local lock_timeout = '5s';
set local statement_timeout = '30s';

-- -----------------------------------------------------------------------------
-- 1. 공통 헬퍼
-- -----------------------------------------------------------------------------

-- 1차 권한 판별: admin 또는 consultant_lead. 향후 담당 멘토/학생 본인 확장 시 이 함수와
-- 정책만 바꾸면 되도록 판별 지점을 하나로 모은다.
create function private.can_manage_student_info()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce((select private.is_admin()) or (select private.is_consultant_lead()), false);
$$;

comment on function private.can_manage_student_info() is
  '학생 정보(students, student_documents) 1차 접근 권한: admin 또는 consultant_lead. D-009.';

-- 비즈니스 충돌(HTTP 409). errcode 40001 을 직접 쓰면 PostgREST 가 직렬화 실패로 보고
-- 재시도하므로, 기존 마이그레이션(prevent_business_conflict_retries)과 같은 PGRST 형식을 쓴다.
create function private.student_info_conflict(p_message text)
returns void
language plpgsql
set search_path = ''
as $$
begin
  raise sqlstate 'PGRST' using
    message = pg_catalog.json_build_object(
      'code', '40001', 'message', p_message, 'details', null, 'hint', null)::text,
    detail = '{"status":409,"headers":{}}';
end;
$$;

-- -----------------------------------------------------------------------------
-- 2. 테이블
-- -----------------------------------------------------------------------------

create table public.students (
  id             uuid        not null default gen_random_uuid(),
  name           text        not null,
  student_period text,
  memo           text,
  profile_id     uuid,
  revision       integer     not null default 1,
  save_id        uuid        not null,
  created_by     uuid        not null,
  updated_by     uuid        not null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  deleted_at     timestamptz,
  deleted_by     uuid,

  constraint students_pkey primary key (id),
  constraint students_profile_id_key unique (profile_id),
  constraint students_profile_id_fkey foreign key (profile_id)
    references public.profiles (id) on delete set null,
  constraint students_created_by_fkey foreign key (created_by)
    references public.profiles (id) on delete restrict,
  constraint students_updated_by_fkey foreign key (updated_by)
    references public.profiles (id) on delete restrict,
  constraint students_deleted_by_fkey foreign key (deleted_by)
    references public.profiles (id) on delete restrict,

  constraint students_name_check
    check (name = btrim(name) and char_length(name) between 1 and 50),
  constraint students_student_period_check
    check (student_period is null or student_period = any (array[
      '예비고1',
      '1학년 1학기', '1학년 여름방학', '1학년 2학기', '1학년 겨울방학',
      '2학년 1학기', '2학년 여름방학', '2학년 2학기', '2학년 겨울방학',
      '3학년 1학기', '3학년 여름방학', '3학년 2학기', '3학년 겨울방학'
    ]::text[])),
  constraint students_memo_check
    check (memo is null or (memo = btrim(memo) and char_length(memo) between 1 and 200)),
  constraint students_revision_check check (revision > 0),
  constraint students_deleted_check check ((deleted_at is null) = (deleted_by is null))
);

comment on table public.students is
  '학생 마스터(학생 트윈의 영구 식별자). 학생 PII 포함. admin/consultant_lead 전용. D-009.';
comment on column public.students.profile_id is
  '앱 로그인 계정(profiles, role=student) 선택 연결. 계정 삭제 시 SET NULL 로 이력 보존.';
comment on column public.students.memo is
  '동명이인 구분 등 내부용 짧은 구분 메모. 상담 내용·소견을 기록하지 않는다.';
comment on column public.students.student_period is
  '현재 학년/시기 스냅샷(수동 갱신). profiles.student_period 와 같은 13단계 체계.';

create table public.student_documents (
  id          uuid        not null default gen_random_uuid(),
  student_id  uuid        not null,
  title       text        not null,
  content     text        not null,
  recorded_at timestamptz not null,
  week_number integer,
  topic       text,
  source      text        not null default 'operator_manual',
  raw_payload jsonb,
  revision    integer     not null default 1,
  save_id     uuid        not null,
  created_by  uuid        not null,
  updated_by  uuid        not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted_at  timestamptz,
  deleted_by  uuid,

  constraint student_documents_pkey primary key (id),
  constraint student_documents_student_id_fkey foreign key (student_id)
    references public.students (id) on delete restrict,
  constraint student_documents_created_by_fkey foreign key (created_by)
    references public.profiles (id) on delete restrict,
  constraint student_documents_updated_by_fkey foreign key (updated_by)
    references public.profiles (id) on delete restrict,
  constraint student_documents_deleted_by_fkey foreign key (deleted_by)
    references public.profiles (id) on delete restrict,

  constraint student_documents_title_check
    check (title = btrim(title) and char_length(title) between 1 and 200),
  constraint student_documents_content_check
    check (char_length(content) <= 100000 and content ~ '[^[:space:]]'),
  constraint student_documents_recorded_at_check
    check (recorded_at >= '2000-01-01T00:00:00Z'::timestamptz
           and recorded_at <= created_at + interval '1 day'),
  constraint student_documents_week_number_check
    check (week_number is null or week_number between 1 and 520),
  constraint student_documents_topic_check
    check (topic is null or (topic = btrim(topic) and char_length(topic) between 1 and 100)),
  constraint student_documents_source_check
    check (source = any (array['operator_manual', 'weekly_form']::text[])),
  constraint student_documents_raw_payload_check
    check (raw_payload is null or jsonb_typeof(raw_payload) = 'object'),
  constraint student_documents_revision_check check (revision > 0),
  constraint student_documents_deleted_check check ((deleted_at is null) = (deleted_by is null))
);

comment on table public.student_documents is
  '학생별 시계열 마크다운 정보 문서(1:N 누적). 학생 PII 포함. admin/consultant_lead 전용. D-004/D-006/D-009.';
comment on column public.student_documents.recorded_at is
  '정보 기준 시점(상담·제출 시점). created_at 과 분리해 소급 입력 시계열을 보존한다.';
comment on column public.student_documents.week_number is
  '구독 주차(1~520, 선택). 주제는 topic 으로 별도 표현한다.';
comment on column public.student_documents.source is
  '입력 출처: operator_manual(운영자 수기) | weekly_form(향후 학생 주차별 폼 제출).';
comment on column public.student_documents.raw_payload is
  '향후 주차별 폼 원본 응답(JSON object) 선택 저장용. 1단계 RPC 는 기록하지 않는다.';
comment on column public.student_documents.deleted_at is
  '논리 삭제 시각. 본문을 보존하므로 restore_student_document 로 복구할 수 있다.';

-- -----------------------------------------------------------------------------
-- 3. 인덱스
-- -----------------------------------------------------------------------------

-- students: 활성 학생 목록(최근 수정순) / 이름 부분 검색
create index students_active_updated_idx
  on public.students (updated_at desc, id desc) where deleted_at is null;
create index students_active_name_trgm_idx
  on public.students using gin (name extensions.gin_trgm_ops)
  with (fastupdate = off) where deleted_at is null;

-- student_documents: 학생별 타임라인(삭제 문서 포함, FK RESTRICT 검사에도 사용)
create index student_documents_student_timeline_idx
  on public.student_documents (student_id, recorded_at desc, id desc);
-- 전체 최근 수정 문서
create index student_documents_active_updated_idx
  on public.student_documents (updated_at desc, id desc) where deleted_at is null;
-- 제목/본문 부분 검색 (deleted_at is null 조건 + 검색어 trigram 이 충분할 때 사용됨).
-- fastupdate = off: 쓰기 빈도가 낮은 테이블이므로 GIN pending list 를 쓰지 않고 즉시 반영한다.
-- (pending list 가 쌓이면 VACUUM 전까지 플래너가 인덱스를 회피하는 것을 로컬 검증에서 확인함)
create index student_documents_active_title_trgm_idx
  on public.student_documents using gin (title extensions.gin_trgm_ops)
  with (fastupdate = off) where deleted_at is null;
create index student_documents_active_content_trgm_idx
  on public.student_documents using gin (content extensions.gin_trgm_ops)
  with (fastupdate = off) where deleted_at is null;

-- -----------------------------------------------------------------------------
-- 4. 무결성 트리거: profile_id 는 role = 'student' 인 프로필만 연결 가능
-- -----------------------------------------------------------------------------

create function private.guard_student_profile_link()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_role text;
begin
  if new.profile_id is null then
    return new;
  end if;
  if tg_op = 'UPDATE' and new.profile_id is not distinct from old.profile_id then
    return new;
  end if;
  select p.role into v_role from public.profiles p where p.id = new.profile_id;
  if v_role is distinct from 'student' then
    raise exception 'Linked profile must be an existing student profile' using errcode = '22023';
  end if;
  return new;
end;
$$;

create trigger guard_student_profile_link
  before insert or update of profile_id on public.students
  for each row execute function private.guard_student_profile_link();

-- -----------------------------------------------------------------------------
-- 5. 권한(GRANT/REVOKE) 및 RLS
-- -----------------------------------------------------------------------------

alter table public.students enable row level security;
alter table public.student_documents enable row level security;

revoke all on table public.students, public.student_documents from public, anon, authenticated;
grant select on table public.students, public.student_documents to authenticated;
grant all on table public.students, public.student_documents to service_role;

-- 읽기: admin/consultant_lead 는 삭제된 행을 포함해 조회 가능(복구 UI 용).
-- 클라이언트 기본 조회는 deleted_at is null 조건을 붙인다.
-- INSERT/UPDATE/DELETE 정책은 만들지 않는다 (RPC 전용, 테이블 쓰기 권한도 없음).
create policy students_staff_read
  on public.students
  for select
  to authenticated
  using ((select private.can_manage_student_info()));

create policy student_documents_staff_read
  on public.student_documents
  for select
  to authenticated
  using ((select private.can_manage_student_info()));

-- -----------------------------------------------------------------------------
-- 6. 쓰기 RPC (private SECURITY DEFINER)
--
-- 에러 계약
--   42501 Forbidden            -> HTTP 403 (비로그인 401)
--   22023 Invalid ...          -> HTTP 400
--   22023 Invalid student_period -> HTTP 400 (허용값 사전 검증)
--   PT404 ... not found        -> HTTP 404
--   PGRST(code 40001) 409      -> 'Revision conflict' | 'Reused save id' | 'Deleted'
--                                 | 'Missing student' | 'Missing document'
--                                 | 'Student deleted' | 'Profile already linked'
-- -----------------------------------------------------------------------------

-- 6.1 학생 생성/수정 (전체 치환). p_expected_revision = 0 이면 생성.
create function private.save_student(
  p_id                uuid,
  p_name              text,
  p_student_period    text,
  p_memo              text,
  p_profile_id        uuid,
  p_expected_revision integer,
  p_save_id           uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
set lock_timeout = '3s'
as $$
declare
  v        public.students;
  v_uid    uuid := auth.uid();
  v_name   text := btrim(p_name);
  v_period text := nullif(btrim(p_student_period), '');
  v_memo   text := nullif(btrim(p_memo), '');
begin
  if v_uid is null or not private.can_manage_student_info() then
    raise exception 'Forbidden' using errcode = '42501';
  end if;
  if p_id is null or p_save_id is null or p_expected_revision is null or p_expected_revision < 0 then
    raise exception 'Invalid request' using errcode = '22023';
  end if;
  if v_name is null or char_length(v_name) not between 1 and 50 then
    raise exception 'Invalid name' using errcode = '22023';
  end if;
  if v_period is not null and not (v_period = any (array[
      '예비고1',
      '1학년 1학기', '1학년 여름방학', '1학년 2학기', '1학년 겨울방학',
      '2학년 1학기', '2학년 여름방학', '2학년 2학기', '2학년 겨울방학',
      '3학년 1학기', '3학년 여름방학', '3학년 2학기', '3학년 겨울방학'
    ]::text[])) then
    raise exception 'Invalid student_period' using errcode = '22023';
  end if;
  if v_memo is not null and char_length(v_memo) > 200 then
    raise exception 'Invalid memo' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_id::text, 0));
  select * into v from public.students where id = p_id for update;

  if v.id is not null then
    if v.deleted_at is not null then
      perform private.student_info_conflict('Deleted');
    end if;
    if v.save_id = p_save_id then
      if v.name = v_name
         and v.student_period is not distinct from v_period
         and v.memo is not distinct from v_memo
         and v.profile_id is not distinct from p_profile_id then
        return to_jsonb(v);
      end if;
      perform private.student_info_conflict('Reused save id');
    end if;
    if v.revision <> p_expected_revision then
      perform private.student_info_conflict('Revision conflict');
    end if;
  elsif p_expected_revision <> 0 then
    perform private.student_info_conflict('Missing student');
  end if;

  -- 동시 연결 경합은 students_profile_id_key UNIQUE 제약이 최종 방어한다.
  if p_profile_id is not null and exists (
    select 1 from public.students s where s.profile_id = p_profile_id and s.id <> p_id
  ) then
    perform private.student_info_conflict('Profile already linked');
  end if;

  if v.id is null then
    insert into public.students (
      id, name, student_period, memo, profile_id, revision, save_id, created_by, updated_by
    ) values (
      p_id, v_name, v_period, v_memo, p_profile_id, 1, p_save_id, v_uid, v_uid
    )
    returning * into v;
  else
    update public.students
       set name = v_name,
           student_period = v_period,
           memo = v_memo,
           profile_id = p_profile_id,
           revision = revision + 1,
           save_id = p_save_id,
           updated_by = v_uid,
           updated_at = clock_timestamp()
     where id = p_id
    returning * into v;
  end if;

  return to_jsonb(v);
end;
$$;

-- 6.2 학생 논리 삭제 (본문·연결 보존, 하위 문서는 변경하지 않음). 이미 삭제됐으면 현재 행 반환.
create function private.delete_student(p_id uuid, p_expected_revision integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
set lock_timeout = '3s'
as $$
declare
  v     public.students;
  v_uid uuid := auth.uid();
begin
  if v_uid is null or not private.can_manage_student_info() then
    raise exception 'Forbidden' using errcode = '42501';
  end if;
  if p_id is null or p_expected_revision is null or p_expected_revision < 0 then
    raise exception 'Invalid request' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_id::text, 0));
  select * into v from public.students where id = p_id for update;
  if not found then
    raise exception 'Student not found' using errcode = 'PT404';
  end if;
  if v.deleted_at is not null then
    return to_jsonb(v);
  end if;
  if v.revision <> p_expected_revision then
    perform private.student_info_conflict('Revision conflict');
  end if;

  update public.students
     set deleted_at = clock_timestamp(),
         deleted_by = v_uid,
         revision = revision + 1,
         updated_by = v_uid,
         updated_at = clock_timestamp()
   where id = p_id
  returning * into v;

  return to_jsonb(v);
end;
$$;

-- 6.3 학생 복구. 삭제 상태가 아니면 현재 행 반환.
create function private.restore_student(p_id uuid, p_expected_revision integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
set lock_timeout = '3s'
as $$
declare
  v     public.students;
  v_uid uuid := auth.uid();
begin
  if v_uid is null or not private.can_manage_student_info() then
    raise exception 'Forbidden' using errcode = '42501';
  end if;
  if p_id is null or p_expected_revision is null or p_expected_revision < 0 then
    raise exception 'Invalid request' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_id::text, 0));
  select * into v from public.students where id = p_id for update;
  if not found then
    raise exception 'Student not found' using errcode = 'PT404';
  end if;
  if v.deleted_at is null then
    return to_jsonb(v);
  end if;
  if v.revision <> p_expected_revision then
    perform private.student_info_conflict('Revision conflict');
  end if;

  update public.students
     set deleted_at = null,
         deleted_by = null,
         revision = revision + 1,
         updated_by = v_uid,
         updated_at = clock_timestamp()
   where id = p_id
  returning * into v;

  return to_jsonb(v);
end;
$$;

-- 6.4 문서 생성/수정 (전체 치환). p_expected_revision = 0 이면 생성.
--     student_id 는 생성 후 변경할 수 없다. source/raw_payload 는 이 RPC 로 기록·변경하지 않는다.
create function private.save_student_document(
  p_id                uuid,
  p_student_id        uuid,
  p_title             text,
  p_content           text,
  p_recorded_at       timestamptz,
  p_week_number       integer,
  p_topic             text,
  p_expected_revision integer,
  p_save_id           uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
set lock_timeout = '3s'
as $$
declare
  v                public.student_documents;
  v_uid            uuid := auth.uid();
  v_title          text := btrim(p_title);
  v_topic          text := nullif(btrim(p_topic), '');
  v_student_delete timestamptz;
begin
  if v_uid is null or not private.can_manage_student_info() then
    raise exception 'Forbidden' using errcode = '42501';
  end if;
  if p_id is null or p_student_id is null or p_save_id is null
     or p_expected_revision is null or p_expected_revision < 0 then
    raise exception 'Invalid request' using errcode = '22023';
  end if;
  if v_title is null or char_length(v_title) not between 1 and 200 then
    raise exception 'Invalid title' using errcode = '22023';
  end if;
  if p_content is null or p_content !~ '[^[:space:]]' or char_length(p_content) > 100000 then
    raise exception 'Invalid content' using errcode = '22023';
  end if;
  if p_recorded_at is null or p_recorded_at < '2000-01-01T00:00:00Z'::timestamptz then
    raise exception 'Invalid recorded_at' using errcode = '22023';
  end if;
  if p_week_number is not null and p_week_number not between 1 and 520 then
    raise exception 'Invalid week_number' using errcode = '22023';
  end if;
  if v_topic is not null and char_length(v_topic) > 100 then
    raise exception 'Invalid topic' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_id::text, 0));
  select * into v from public.student_documents where id = p_id for update;

  if v.id is not null then
    if v.student_id <> p_student_id then
      raise exception 'Student cannot change' using errcode = '22023';
    end if;
    if v.deleted_at is not null then
      perform private.student_info_conflict('Deleted');
    end if;
    if v.save_id = p_save_id then
      if v.title = v_title
         and v.content = p_content
         and v.recorded_at = p_recorded_at
         and v.week_number is not distinct from p_week_number
         and v.topic is not distinct from v_topic then
        return to_jsonb(v);
      end if;
      perform private.student_info_conflict('Reused save id');
    end if;
    if v.revision <> p_expected_revision then
      perform private.student_info_conflict('Revision conflict');
    end if;
  elsif p_expected_revision <> 0 then
    perform private.student_info_conflict('Missing document');
  end if;

  -- 미래 시점 오입력 방지. CHECK(recorded_at <= created_at + 1 day)와 같은 기준을 쓴다.
  if p_recorded_at > coalesce(v.created_at, now()) + interval '1 day' then
    raise exception 'Invalid recorded_at' using errcode = '22023';
  end if;

  -- 학생 행을 공유 잠금해 동시 delete_student 와 직렬화한다.
  select s.deleted_at into v_student_delete
    from public.students s where s.id = p_student_id for share;
  if not found then
    raise exception 'Student not found' using errcode = 'PT404';
  end if;
  if v_student_delete is not null then
    perform private.student_info_conflict('Student deleted');
  end if;

  if v.id is null then
    insert into public.student_documents (
      id, student_id, title, content, recorded_at, week_number, topic,
      source, revision, save_id, created_by, updated_by
    ) values (
      p_id, p_student_id, v_title, p_content, p_recorded_at, p_week_number, v_topic,
      'operator_manual', 1, p_save_id, v_uid, v_uid
    )
    returning * into v;
  else
    update public.student_documents
       set title = v_title,
           content = p_content,
           recorded_at = p_recorded_at,
           week_number = p_week_number,
           topic = v_topic,
           revision = revision + 1,
           save_id = p_save_id,
           updated_by = v_uid,
           updated_at = clock_timestamp()
     where id = p_id
    returning * into v;
  end if;

  return to_jsonb(v);
end;
$$;

-- 6.5 문서 논리 삭제 (본문 보존). 이미 삭제됐으면 현재 행 반환.
create function private.delete_student_document(p_id uuid, p_expected_revision integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
set lock_timeout = '3s'
as $$
declare
  v     public.student_documents;
  v_uid uuid := auth.uid();
begin
  if v_uid is null or not private.can_manage_student_info() then
    raise exception 'Forbidden' using errcode = '42501';
  end if;
  if p_id is null or p_expected_revision is null or p_expected_revision < 0 then
    raise exception 'Invalid request' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_id::text, 0));
  select * into v from public.student_documents where id = p_id for update;
  if not found then
    raise exception 'Document not found' using errcode = 'PT404';
  end if;
  if v.deleted_at is not null then
    return to_jsonb(v);
  end if;
  if v.revision <> p_expected_revision then
    perform private.student_info_conflict('Revision conflict');
  end if;

  update public.student_documents
     set deleted_at = clock_timestamp(),
         deleted_by = v_uid,
         revision = revision + 1,
         updated_by = v_uid,
         updated_at = clock_timestamp()
   where id = p_id
  returning * into v;

  return to_jsonb(v);
end;
$$;

-- 6.6 문서 복구. 소속 학생이 삭제 상태면 409 'Student deleted' (학생을 먼저 복구).
create function private.restore_student_document(p_id uuid, p_expected_revision integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
set lock_timeout = '3s'
as $$
declare
  v                public.student_documents;
  v_uid            uuid := auth.uid();
  v_student_delete timestamptz;
begin
  if v_uid is null or not private.can_manage_student_info() then
    raise exception 'Forbidden' using errcode = '42501';
  end if;
  if p_id is null or p_expected_revision is null or p_expected_revision < 0 then
    raise exception 'Invalid request' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_id::text, 0));
  select * into v from public.student_documents where id = p_id for update;
  if not found then
    raise exception 'Document not found' using errcode = 'PT404';
  end if;
  if v.deleted_at is null then
    return to_jsonb(v);
  end if;
  if v.revision <> p_expected_revision then
    perform private.student_info_conflict('Revision conflict');
  end if;

  select s.deleted_at into v_student_delete
    from public.students s where s.id = v.student_id for share;
  if v_student_delete is not null then
    perform private.student_info_conflict('Student deleted');
  end if;

  update public.student_documents
     set deleted_at = null,
         deleted_by = null,
         revision = revision + 1,
         updated_by = v_uid,
         updated_at = clock_timestamp()
   where id = p_id
  returning * into v;

  return to_jsonb(v);
end;
$$;

-- -----------------------------------------------------------------------------
-- 7. public RPC 래퍼 (SECURITY INVOKER, PostgREST /rest/v1/rpc/* 로 노출)
-- -----------------------------------------------------------------------------

create function public.save_student(
  p_id uuid, p_name text, p_student_period text, p_memo text, p_profile_id uuid,
  p_expected_revision integer, p_save_id uuid
)
returns jsonb
language sql
set search_path = ''
as $$
  select private.save_student(
    p_id, p_name, p_student_period, p_memo, p_profile_id, p_expected_revision, p_save_id);
$$;

create function public.delete_student(p_id uuid, p_expected_revision integer)
returns jsonb
language sql
set search_path = ''
as $$
  select private.delete_student(p_id, p_expected_revision);
$$;

create function public.restore_student(p_id uuid, p_expected_revision integer)
returns jsonb
language sql
set search_path = ''
as $$
  select private.restore_student(p_id, p_expected_revision);
$$;

create function public.save_student_document(
  p_id uuid, p_student_id uuid, p_title text, p_content text, p_recorded_at timestamptz,
  p_week_number integer, p_topic text, p_expected_revision integer, p_save_id uuid
)
returns jsonb
language sql
set search_path = ''
as $$
  select private.save_student_document(
    p_id, p_student_id, p_title, p_content, p_recorded_at, p_week_number, p_topic,
    p_expected_revision, p_save_id);
$$;

create function public.delete_student_document(p_id uuid, p_expected_revision integer)
returns jsonb
language sql
set search_path = ''
as $$
  select private.delete_student_document(p_id, p_expected_revision);
$$;

create function public.restore_student_document(p_id uuid, p_expected_revision integer)
returns jsonb
language sql
set search_path = ''
as $$
  select private.restore_student_document(p_id, p_expected_revision);
$$;

-- -----------------------------------------------------------------------------
-- 8. 함수 실행 권한
--    PostgreSQL 은 새 함수에 PUBLIC EXECUTE 를 기본 부여하고, public 스키마 기본 ACL 은
--    anon/authenticated 에도 EXECUTE 를 부여하므로 모두 명시적으로 회수한다.
-- -----------------------------------------------------------------------------

-- 내부 전용 (SECURITY DEFINER 함수 안에서만 호출)
revoke all on function
  private.student_info_conflict(text),
  private.guard_student_profile_link()
from public, anon, authenticated;

-- RLS 정책 및 INVOKER 래퍼에서 호출되므로 authenticated 실행 필요
revoke all on function
  private.can_manage_student_info(),
  private.save_student(uuid, text, text, text, uuid, integer, uuid),
  private.delete_student(uuid, integer),
  private.restore_student(uuid, integer),
  private.save_student_document(uuid, uuid, text, text, timestamptz, integer, text, integer, uuid),
  private.delete_student_document(uuid, integer),
  private.restore_student_document(uuid, integer)
from public, anon;

grant execute on function
  private.can_manage_student_info(),
  private.save_student(uuid, text, text, text, uuid, integer, uuid),
  private.delete_student(uuid, integer),
  private.restore_student(uuid, integer),
  private.save_student_document(uuid, uuid, text, text, timestamptz, integer, text, integer, uuid),
  private.delete_student_document(uuid, integer),
  private.restore_student_document(uuid, integer)
to authenticated;

-- 공개 RPC: authenticated 만 (권한 판별은 private 함수 내부에서 수행)
revoke all on function
  public.save_student(uuid, text, text, text, uuid, integer, uuid),
  public.delete_student(uuid, integer),
  public.restore_student(uuid, integer),
  public.save_student_document(uuid, uuid, text, text, timestamptz, integer, text, integer, uuid),
  public.delete_student_document(uuid, integer),
  public.restore_student_document(uuid, integer)
from public, anon;

grant execute on function
  public.save_student(uuid, text, text, text, uuid, integer, uuid),
  public.delete_student(uuid, integer),
  public.restore_student(uuid, integer),
  public.save_student_document(uuid, uuid, text, text, timestamptz, integer, text, integer, uuid),
  public.delete_student_document(uuid, integer),
  public.restore_student_document(uuid, integer)
to authenticated;

commit;
