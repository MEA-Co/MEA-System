import { cookies } from 'next/headers';
import { z } from 'zod';

import { type AuthorizedUserAccess, getUserAccess } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';

import type { ApiErrorBody, Page } from './types';

import 'server-only';

export type Context = {
  access: AuthorizedUserAccess;
  supabase: ReturnType<typeof createClient>;
};
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}
const invalid = () =>
  new ApiError(400, 'INVALID_REQUEST', '입력 내용을 확인해 주세요.');
export function parse<T>(schema: z.ZodType<T>, value: unknown): T {
  const parsed = schema.safeParse(value);
  if (!parsed.success) throw invalid();
  return parsed.data;
}
export function query<T>(request: Request, schema: z.ZodType<T>): T {
  const params = new URL(request.url).searchParams;
  const values: Record<string, string> = {};
  for (const [key, value] of params) {
    if (Object.hasOwn(values, key)) throw invalid();
    Object.defineProperty(values, key, { value, enumerable: true });
  }
  return parse(schema, values);
}
export async function body<T>(
  request: Request,
  schema: z.ZodType<T>,
  limit = 16384,
): Promise<T> {
  if (
    request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !==
    'application/json'
  )
    throw new ApiError(
      415,
      'UNSUPPORTED_MEDIA_TYPE',
      'JSON 형식이 필요합니다.',
    );
  const reader = request.body?.getReader();
  if (!reader) throw invalid();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > limit) {
        await reader.cancel();
        throw new ApiError(
          413,
          'PAYLOAD_TOO_LARGE',
          '요청 크기 제한을 초과했습니다.',
        );
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  let value: unknown;
  try {
    value = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    throw invalid();
  }
  return parse(schema, value);
}
export function dbError(
  error: { code?: string; message?: string },
  status?: number,
): ApiError {
  if (error.code === '42501')
    return new ApiError(403, 'FORBIDDEN', '접근 권한이 없습니다.');
  if (error.code === 'PT404') return notFound();
  if (['22023', '23503', '23514'].includes(error.code ?? '')) return invalid();
  const conflicts: Record<string, string> = {
    'Revision conflict': 'REVISION_CONFLICT',
    'Reused save id': 'SAVE_ID_REUSED',
    Deleted: 'RESOURCE_DELETED',
    'Student deleted': 'STUDENT_DELETED',
    'Missing student': 'RESOURCE_MISSING',
    'Missing document': 'RESOURCE_MISSING',
    'Profile already linked': 'PROFILE_ALREADY_LINKED',
  };
  if (status === 409 || error.code === '23505')
    return new ApiError(
      409,
      (error.code === '40001' && conflicts[error.message ?? '']) || 'CONFLICT',
      '변경 사항이 충돌했습니다. 최신 정보를 확인해 주세요.',
    );
  return new ApiError(
    503,
    'SERVICE_UNAVAILABLE',
    '요청을 처리하지 못했습니다. 잠시 후 확인해 주세요.',
  );
}
export function notFound() {
  return new ApiError(404, 'NOT_FOUND', '대상을 찾을 수 없습니다.');
}
export function unwrap<T>(result: {
  data: T;
  error: { code?: string; message?: string } | null;
  status?: number;
}): NonNullable<T> {
  if (result.error) throw dbError(result.error, result.status);
  if (result.data === null || result.data === undefined) throw notFound();
  return result.data;
}
export const timeout = () => AbortSignal.timeout(10000);
export function page<T>(rows: T[], limit: number, offset: number): Page<T> {
  const more = rows.length > limit && offset + limit <= 10000;
  return {
    data: rows.slice(0, limit),
    page: {
      limit,
      offset,
      has_more: more,
      next_offset: more ? offset + limit : null,
    },
  };
}
export function pick<T extends object>(row: T, keys: readonly (keyof T)[]): T {
  return Object.fromEntries(keys.map((key) => [key, row[key]])) as T;
}
// PostgREST aliases '*' to '%'; use regex for literal-star searches, ILIKE otherwise.
export function searchPattern(value: string) {
  return value.includes('*')
    ? {
        operator: 'imatch' as const,
        value: value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      }
    : {
        operator: 'ilike' as const,
        value: `%${value.replace(/[\\%_]/g, '\\$&')}%`,
      };
}
type Params = { params: Promise<Record<string, string>> };
type Handler = (
  request: Request,
  context: Context,
  params: Record<string, string>,
) => Promise<{ data: unknown; page?: unknown; location?: string }>;
export function routes(handlers: Partial<Record<string, Handler>>) {
  const allowed = [
    ...Object.keys(handlers),
    ...(handlers.GET ? ['HEAD'] : []),
    'OPTIONS',
  ].join(', ');
  return async (request: Request, route: Params) => {
    const headers: Record<string, string> = {
      'Cache-Control': 'private, no-store',
    };
    try {
      let access;
      try {
        access = await getUserAccess();
      } catch {
        throw new ApiError(
          503,
          'SERVICE_UNAVAILABLE',
          '인증 정보를 확인하지 못했습니다.',
        );
      }
      if (!access.user)
        throw new ApiError(401, 'UNAUTHENTICATED', '로그인이 필요합니다.');
      if (
        !access.isOnboarded ||
        !access.profile ||
        !['admin', 'consultant_lead'].includes(access.role ?? '')
      )
        throw new ApiError(403, 'FORBIDDEN', '접근 권한이 없습니다.');
      if (request.method === 'OPTIONS')
        return Response.json(
          { data: { allow: allowed.split(', ') } },
          { headers: { ...headers, Allow: allowed } },
        );
      const handler =
        handlers[request.method === 'HEAD' ? 'GET' : request.method];
      if (!handler) {
        headers.Allow = allowed;
        throw new ApiError(
          405,
          'METHOD_NOT_ALLOWED',
          '지원하지 않는 메서드입니다.',
        );
      }
      if (
        !['GET', 'HEAD'].includes(request.method) &&
        request.headers.get('origin') !== new URL(request.url).origin
      )
        throw new ApiError(403, 'INVALID_ORIGIN', '요청 출처를 확인해 주세요.');
      const context = {
        access: access as AuthorizedUserAccess,
        supabase: createClient(await cookies()),
      };
      const { location, ...result } = await handler(
        request,
        context,
        await route.params,
      );
      if (location) headers.Location = location;
      return request.method === 'HEAD'
        ? new Response(null, { headers })
        : Response.json(result, { headers });
    } catch (error) {
      const safe =
        error instanceof ApiError
          ? error
          : new ApiError(
              500,
              'INTERNAL_ERROR',
              '요청 처리 중 오류가 발생했습니다.',
            );
      const result: ApiErrorBody = {
        error: {
          code: safe.code,
          message: safe.message,
          request_id: crypto.randomUUID(),
        },
      };
      return request.method === 'HEAD'
        ? new Response(null, { status: safe.status, headers })
        : Response.json(result, { status: safe.status, headers });
    }
  };
}
