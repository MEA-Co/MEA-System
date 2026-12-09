import type {
  ApiErrorBody,
  DocumentSummary,
  Page,
  Student,
  StudentDocument,
  StudentSummary,
} from '@/lib/student-info/types';

const BASE = '/api/student-info';

/** 서버 응답 코드 → 사용자 안내 문구. 서버 message는 고정 문구라 대체 문구로만 쓴다. */
const MESSAGES: Record<string, string> = {
  UNAUTHENTICATED: '로그인이 만료되었어요. 다시 로그인해 주세요.',
  FORBIDDEN: '학생 정보를 관리할 권한이 없어요.',
  INVALID_ORIGIN: '허용되지 않은 접근이에요. 페이지를 새로고침해 주세요.',
  INVALID_REQUEST: '입력 내용을 확인해 주세요.',
  NOT_FOUND: '대상을 찾을 수 없어요. 이미 삭제되었을 수 있어요.',
  RESOURCE_MISSING: '대상을 찾을 수 없어요. 이미 삭제되었을 수 있어요.',
  REVISION_CONFLICT:
    '다른 곳에서 먼저 변경되었어요. 최신 내용을 불러온 뒤 다시 시도해 주세요.',
  SAVE_ID_REUSED:
    '저장 요청이 이전 요청과 충돌했어요. 내용을 확인한 뒤 다시 저장해 주세요.',
  RESOURCE_DELETED: '삭제된 항목이에요. 먼저 복구해 주세요.',
  STUDENT_DELETED: '삭제된 학생이에요. 학생을 먼저 복구해 주세요.',
  PROFILE_ALREADY_LINKED: '이미 다른 학생에 연결된 계정이에요.',
  CONFLICT: '다른 데이터와 충돌했어요. 새로고침 후 다시 시도해 주세요.',
  PAYLOAD_TOO_LARGE: '내용이 너무 길어요. 분량을 줄여 주세요.',
  UNSUPPORTED_MEDIA_TYPE: '요청 형식이 올바르지 않아요.',
  SERVICE_UNAVAILABLE:
    '일시적으로 처리하지 못했어요. 저장 여부가 불확실하면 같은 내용으로 다시 시도해 주세요.',
  INTERNAL_ERROR:
    '일시적으로 처리하지 못했어요. 저장 여부가 불확실하면 같은 내용으로 다시 시도해 주세요.',
  NETWORK_ERROR:
    '서버에 연결하지 못했어요. 저장 여부가 불확실하면 같은 내용으로 다시 시도해 주세요.',
  INVALID_RESPONSE: '응답을 확인하지 못했어요. 새로고침 후 다시 확인해 주세요.',
};

export class StudentInfoRequestError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'StudentInfoRequestError';
  }
}

export function errorMessage(
  error: unknown,
  fallback = '요청을 처리하지 못했어요.',
) {
  return error instanceof StudentInfoRequestError ? error.message : fallback;
}

export function isErrorCode(error: unknown, code: string) {
  return error instanceof StudentInfoRequestError && error.code === code;
}

function failure(status: number, code: string, serverMessage?: string) {
  return new StudentInfoRequestError(
    status,
    code,
    MESSAGES[code] ?? serverMessage ?? '요청을 처리하지 못했어요.',
  );
}

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

/** 동일 Origin 쿠키 세션으로 호출한다. 자동 재시도·polling은 하지 않는다. */
async function request<T>(
  path: string,
  method: Method = 'GET',
  body?: unknown,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${BASE}${path}`, {
      method,
      cache: 'no-store',
      credentials: 'same-origin',
      headers:
        body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw failure(0, 'NETWORK_ERROR');
  }

  let json: unknown = null;
  try {
    json = await response.json();
  } catch {
    json = null;
  }

  if (!response.ok) {
    const error =
      json && typeof json === 'object' && 'error' in json
        ? (json as ApiErrorBody).error
        : null;
    throw failure(
      response.status,
      error?.code ??
        (response.status >= 500 ? 'SERVICE_UNAVAILABLE' : 'UNKNOWN'),
      error?.message,
    );
  }
  if (!json || typeof json !== 'object' || !('data' in json))
    throw failure(response.status, 'INVALID_RESPONSE');
  return json as T;
}

const data = async <T>(promise: Promise<{ data: T }>) => (await promise).data;

export type ListState = 'active' | 'deleted';

export type StudentFieldsInput = {
  name: string;
  student_period: string | null;
  memo: string | null;
  profile_id: string | null;
};

export type DocumentFieldsInput = {
  title: string;
  content: string;
  recorded_at: string;
  week_number: number | null;
  topic: string | null;
};

export const studentInfoApi = {
  listStudents: (query: URLSearchParams) =>
    request<Page<StudentSummary>>(`/students?${query}`),
  getStudent: (id: string) =>
    data(
      request<{ data: Student }>(
        `/students/${encodeURIComponent(id)}?include_deleted=true`,
      ),
    ),
  createStudent: (body: StudentFieldsInput & { id: string; save_id: string }) =>
    data(request<{ data: Student }>('/students', 'POST', body)),
  updateStudent: (
    id: string,
    body: StudentFieldsInput & { save_id: string; expected_revision: number },
  ) =>
    data(
      request<{ data: Student }>(
        `/students/${encodeURIComponent(id)}`,
        'PUT',
        body,
      ),
    ),
  deleteStudent: (id: string, expected_revision: number) =>
    data(
      request<{ data: Student }>(
        `/students/${encodeURIComponent(id)}`,
        'DELETE',
        { expected_revision },
      ),
    ),
  restoreStudent: (id: string, expected_revision: number) =>
    data(
      request<{ data: Student }>(
        `/students/${encodeURIComponent(id)}/restore`,
        'POST',
        { expected_revision },
      ),
    ),
  listDocuments: (studentId: string, query: URLSearchParams) =>
    request<Page<DocumentSummary>>(
      `/students/${encodeURIComponent(studentId)}/documents?${query}`,
    ),
  getDocument: (id: string) =>
    data(
      request<{ data: StudentDocument }>(
        `/documents/${encodeURIComponent(id)}?include_deleted=true&include_deleted_student=true`,
      ),
    ),
  createDocument: (
    studentId: string,
    body: DocumentFieldsInput & { id: string; save_id: string },
  ) =>
    data(
      request<{ data: StudentDocument }>(
        `/students/${encodeURIComponent(studentId)}/documents`,
        'POST',
        body,
      ),
    ),
  updateDocument: (
    id: string,
    body: DocumentFieldsInput & {
      student_id: string;
      save_id: string;
      expected_revision: number;
    },
  ) =>
    data(
      request<{ data: StudentDocument }>(
        `/documents/${encodeURIComponent(id)}`,
        'PUT',
        body,
      ),
    ),
  deleteDocument: (id: string, expected_revision: number) =>
    data(
      request<{ data: StudentDocument }>(
        `/documents/${encodeURIComponent(id)}`,
        'DELETE',
        { expected_revision },
      ),
    ),
  restoreDocument: (id: string, expected_revision: number) =>
    data(
      request<{ data: StudentDocument }>(
        `/documents/${encodeURIComponent(id)}/restore`,
        'POST',
        { expected_revision },
      ),
    ),
};

/**
 * 같은 내용의 재시도에는 같은 save_id를, 내용이 바뀐 새 저장에는 새 save_id를 쓴다.
 * key에는 expected_revision을 포함한 전송 본문(save_id 제외)을 넣는다.
 */
export function createSaveKeeper() {
  let current: { key: string; saveId: string } | null = null;
  return {
    saveIdFor(payload: unknown) {
      const key = JSON.stringify(payload);
      if (!current || current.key !== key)
        current = { key, saveId: crypto.randomUUID() };
      return current.saveId;
    },
    reset() {
      current = null;
    },
  };
}

/** PostgreSQL char_length와 같은 code point 기준 길이 */
export const charLength = (value: string) => Array.from(value).length;

/** 서버(schemas.ts)와 같은 방식으로 양끝 ASCII 공백만 제거한다. */
export const trimSpaces = (value: string) => value.replace(/^ +| +$/g, '');
