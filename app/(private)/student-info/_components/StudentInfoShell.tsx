import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';

import { MEMBER_ROLE_LABELS, type MemberRole } from '@/lib/profile';

/**
 * /student-info 전용 상단 바. 실제 계정 역할을 표시해 표시 역할 전환과 혼동하지 않게 한다.
 * 대시보드 링크는 일반 <a>로 두어, 문서 편집 중 이동 시 beforeunload 미저장 경고가 동작하게 한다.
 * 학생 목록 이동은 워크스페이스의 미저장 확인을 거치는 링크를 사용한다.
 */
export function StudentInfoShell({
  name,
  role,
  children,
}: {
  name: string;
  role: MemberRole;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
        <div className="flex h-14 items-center gap-3 px-4 md:px-6">
          <a
            href="/dashboard"
            className="flex items-center gap-1.5 rounded-md text-sm text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">대시보드</span>
          </a>
          <span aria-hidden="true" className="h-4 w-px bg-border" />
          <p className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="text-lg font-black tracking-tighter">MEA</span>
            <span>학생 정보 관리</span>
          </p>
          <p className="ml-auto truncate text-xs text-muted-foreground">
            {name} · {MEMBER_ROLE_LABELS[role]} 권한
          </p>
        </div>
      </header>
      <main className="flex min-h-0 flex-1 flex-col">{children}</main>
    </div>
  );
}
