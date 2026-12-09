import type { MemberRole } from '@/lib/profile';

export const DASHBOARD_GROUPS = [
  { id: 'personal', label: null },
  { id: 'members', label: '구성원 관리' },
  { id: 'data', label: '데이터 관리' },
  { id: 'other', label: '기타' },
] as const;

export const DASHBOARD_PAGES = {
  home: { label: '홈', group: 'personal' },
  'student-preview': { label: '학생 화면 체험하기', group: 'personal' },
  announcements: { label: '서비스 공지', group: 'other' },
  profile: { label: '내 정보', group: 'personal' },
  students: { label: '학생 관리', group: 'members' },
  consultants: { label: '컨설턴트 관리', group: 'members' },
  questions: { label: '질문 관리', group: 'data' },
  exploration: { label: '탐구활동 관리', group: 'data' },
  study: { label: '학습법 관리', group: 'data' },
  consulting: { label: '컨설팅 관리', group: 'other' },
} as const;

export type DashboardView = keyof typeof DASHBOARD_PAGES;

// 대시보드 view가 아닌 독립 라우트로 이동하는 사이드바 링크. 표시 정책일 뿐이며,
// 각 라우트가 실제 계정 역할로 접근을 다시 검증한다.
export const DASHBOARD_EXTERNAL_LINKS = [
  {
    id: 'student-info',
    label: '학생 정보 관리',
    href: '/student-info',
    group: 'members',
    roles: ['admin', 'consultant_lead'],
  },
] as const satisfies ReadonlyArray<{
  id: string;
  label: string;
  href: string;
  group: (typeof DASHBOARD_GROUPS)[number]['id'];
  roles: readonly MemberRole[];
}>;

type RolePages = Partial<Record<DashboardView, { sidebar: boolean }>>;

// An entry grants page access. sidebar only controls menu visibility.
// This is display policy; server actions and RLS authorize the actual account.
export const DASHBOARD_ROLES = {
  student: {
    home: { sidebar: true },
    profile: { sidebar: true },
  },
  consultant: {
    profile: { sidebar: true },
    questions: { sidebar: true },
    exploration: { sidebar: true },
    study: { sidebar: true },
  },
  consultant_lead: {
    'student-preview': { sidebar: true },
    consultants: { sidebar: true },
    questions: { sidebar: true },
    exploration: { sidebar: true },
    study: { sidebar: true },
    consulting: { sidebar: true },
  },
  admin: {
    announcements: { sidebar: true },
    students: { sidebar: true },
    consultants: { sidebar: true },
    questions: { sidebar: true },
    exploration: { sidebar: true },
    study: { sidebar: true },
    consulting: { sidebar: true },
  },
} as const satisfies Record<MemberRole, RolePages>;

export const DASHBOARD_DEFAULT_VIEWS = {
  student: 'home',
  consultant: 'questions',
  consultant_lead: 'questions',
  admin: 'questions',
} as const satisfies {
  [Role in MemberRole]: keyof (typeof DASHBOARD_ROLES)[Role];
};

export function canAccessDashboardView(role: MemberRole, view: DashboardView) {
  return Object.hasOwn(DASHBOARD_ROLES[role], view);
}

export function resolveDashboardView(
  role: MemberRole,
  requested: string | string[] | undefined,
): DashboardView {
  if (
    typeof requested !== 'string' ||
    !Object.hasOwn(DASHBOARD_PAGES, requested)
  )
    return DASHBOARD_DEFAULT_VIEWS[role];
  const view = requested as DashboardView;
  return canAccessDashboardView(role, view)
    ? view
    : DASHBOARD_DEFAULT_VIEWS[role];
}

export function getDashboardNavigation(role: MemberRole) {
  const pages: RolePages = DASHBOARD_ROLES[role];
  return (Object.keys(pages) as DashboardView[])
    .filter((view) => pages[view]?.sidebar)
    .map((view) => ({ view, ...DASHBOARD_PAGES[view] }));
}

export function getDashboardExternalLinks(role: MemberRole) {
  return DASHBOARD_EXTERNAL_LINKS.filter((link) =>
    (link.roles as readonly MemberRole[]).includes(role),
  );
}
