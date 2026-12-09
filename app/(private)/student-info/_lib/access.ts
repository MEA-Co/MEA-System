import { requireUserAccess } from '@/lib/auth';
import type { MemberRole } from '@/lib/profile';

import 'server-only';

export const STUDENT_INFO_ROLES = [
  'admin',
  'consultant_lead',
] as const satisfies readonly MemberRole[];

/**
 * 실제 계정 역할(access.role)로 판단한다. 관리자 표시 역할(mea-admin-view)은
 * 화면 표시 전용이므로 사용하지 않는다. API도 같은 기준으로 다시 검증한다.
 */
export function requireStudentInfoAccess() {
  return requireUserAccess({
    allowedRoles: STUDENT_INFO_ROLES,
    unauthorizedRedirectTo: '/dashboard',
  });
}
