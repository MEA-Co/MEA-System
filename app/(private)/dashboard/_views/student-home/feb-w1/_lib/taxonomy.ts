import type { ClusterId, FamilyId, SchoolSubject, TrackId } from './types';

/** D-017 A층: 선택과목 트랙 4개 */
export const TRACKS: Record<
  TrackId,
  { name: string; short: string; summary: string }
> = {
  T1: {
    name: '인문·사회',
    short: '인문·사회',
    summary:
      '인문·사회 핵심 과목 중심 (상경은 경제·경제 수학·확률과 통계 보강)',
  },
  T2: {
    name: '수리·컴퓨팅',
    short: '수리·컴퓨팅',
    summary: '수학 심화(미적분Ⅱ·기하)는 하고, 과학 심화는 하지 않는 트랙',
  },
  T3: {
    name: '물리·공학',
    short: '물리·공학',
    summary: '수학 심화 + 물리 심화(역학과 에너지·전자기와 양자) 중심',
  },
  T4: {
    name: '화학·생명',
    short: '화학·생명',
    summary: '수학 심화 + 화학·생명 심화 중심 (지구과학은 예외 태그)',
  },
};

export const TRACK_ORDER: TrackId[] = ['T1', 'T2', 'T3', 'T4'];

/** D-017 B층: 탐색 학과군 7개 */
export const CLUSTERS: Record<
  ClusterId,
  {
    name: string;
    track: TrackId;
    trackNote?: string;
    emoji: string;
    description: string;
    majors: string;
  }
> = {
  1: {
    name: '인문·어문·사상',
    track: 'T1',
    emoji: '📚',
    description:
      '언어·문학·역사·철학으로 "인간과 의미"를 깊게 읽고 논증하는 학과군이에요.',
    majors: '국문, 외국어문, 언어, 역사, 철학, 미학, 종교',
  },
  2: {
    name: '사회·정치·미디어·심리',
    track: 'T1',
    emoji: '🏛️',
    description:
      '사람과 제도, 미디어, 마음의 작동을 데이터와 이론으로 분석해 더 나은 사회를 설계하는 학과군이에요.',
    majors:
      '정치외교, 행정, 법, 사회, 사회복지, 미디어·언론, 교육학, 소비자학, 심리',
  },
  3: {
    name: '상경·경영·경제',
    track: 'T1',
    trackNote: '경제·경제 수학·확률과 통계 보강',
    emoji: '📈',
    description:
      '돈과 시장, 기업의 의사결정을 데이터와 숫자로 추적하는 학과군이에요.',
    majors: '경영, 경제, 무역·국제통상, 금융',
  },
  4: {
    name: '수리·컴퓨팅·데이터',
    track: 'T2',
    emoji: '💻',
    description:
      '수학·논리·코드로 규칙을 만들고 AI와 시스템을 검증·최적화하는 학과군이에요.',
    majors: '수학, 인공지능, 데이터사이언스, 산업공학, 통계, 컴퓨터·SW',
  },
  5: {
    name: '물리·기계·전자·건설',
    track: 'T3',
    emoji: '⚙️',
    description:
      '물리 법칙과 수식으로 기계·반도체·구조물을 설계하고 해석하는 학과군이에요.',
    majors:
      '물리, 기계, 항공우주, 전기전자·반도체, 건축공학, 토목·건설, 신소재, 에너지',
  },
  6: {
    name: '화학·생명·바이오·환경',
    track: 'T4',
    emoji: '🧬',
    description:
      '분자·세포·생명 시스템의 원리를 밝히고 약·소재·식품·환경 기술로 연결하는 학과군이에요.',
    majors:
      '화학, 생명과학, 생명공학, 바이오의공학, 환경공학, 화학공학, 식품공학',
  },
  7: {
    name: '의약·보건',
    track: 'T4',
    emoji: '🩺',
    description:
      '사람의 몸과 질병, 약과 돌봄을 다루는 학과군이에요. [의·치·한·약·수]와 [간호·보건]은 입시 현실이 크게 달라요.',
    majors: '의예, 치의예, 한의예, 약학, 수의예 / 간호, 물리치료, 임상병리',
  },
};

export const CLUSTER_IDS: ClusterId[] = [1, 2, 3, 4, 5, 6, 7];

export function clusterTrack(id: ClusterId): TrackId {
  return CLUSTERS[id].track;
}

/** 표준 6계열 — 입구 */
export const FAMILIES: Record<
  FamilyId,
  { name: string; clusters: ClusterId[]; tracks: TrackId[]; note?: string }
> = {
  humanities: { name: '인문계열', clusters: [1], tracks: ['T1'] },
  social: {
    name: '사회계열',
    clusters: [2, 3],
    tracks: ['T1'],
    note: '상경(경영·경제)은 같은 인문·사회 트랙이지만 수학 보강이 필요해요.',
  },
  natural: {
    name: '자연계열',
    clusters: [4, 5, 6],
    tracks: ['T2', 'T3', 'T4'],
    note: '수학·통계는 수리·컴퓨팅, 물리는 물리·공학, 화학·생명은 화학·생명 트랙으로 갈라져요.',
  },
  engineering: {
    name: '공학계열',
    clusters: [4, 5, 6],
    tracks: ['T2', 'T3', 'T4'],
    note: '컴퓨터·산업공학은 수리·컴퓨팅, 기계·전자·건설은 물리·공학, 화공·생명공학은 화학·생명 트랙이에요.',
  },
  education: {
    name: '교육계열',
    clusters: [2],
    tracks: ['T1', 'T2', 'T3', 'T4'],
    note: '사범대는 "가르칠 과목"의 트랙을 따라가요. (초등교육·교대는 전 과목 균형형 예외)',
  },
  medical: {
    name: '의학·보건계열',
    clusters: [7, 6],
    tracks: ['T4'],
    note: '간호·보건 일부는 교차 지원도 가능하지만 기본은 화학·생명 트랙이에요.',
  },
};

export const FAMILY_ORDER: FamilyId[] = [
  'humanities',
  'social',
  'natural',
  'engineering',
  'education',
  'medical',
];

export type DepartmentFlag =
  'bridge' | 'cross' | 'physics_rec' | 'earth_exception' | 'low_chembio';

export const FLAG_LABELS: Record<DepartmentFlag, string> = {
  bridge: '물화 브릿지',
  cross: '교차 가능',
  physics_rec: '일부 대학 물리 권장',
  earth_exception: '지구 심화 예외',
  low_chembio: '저강도 화생',
};

export type Department = {
  id: string;
  name: string;
  clusterId: ClusterId;
  flags?: DepartmentFlag[];
  /** 7번 의약·보건 내부 2단 구분 */
  tier?: 'medical' | 'nursing';
};

/** 정적 학과 카탈로그 (빠른 선택용, 대표 학과만) */
export const DEPARTMENTS: Department[] = [
  { id: 'korean-lit', name: '국어국문학과', clusterId: 1 },
  { id: 'english-lit', name: '영어영문학과', clusterId: 1 },
  { id: 'french-lit', name: '불어불문학과', clusterId: 1 },
  { id: 'linguistics', name: '언어학과', clusterId: 1 },
  { id: 'history', name: '사학과', clusterId: 1 },
  { id: 'philosophy', name: '철학과', clusterId: 1 },
  { id: 'aesthetics', name: '미학과', clusterId: 1 },
  { id: 'political-science', name: '정치외교학과', clusterId: 2 },
  { id: 'public-admin', name: '행정학과', clusterId: 2 },
  { id: 'law', name: '법학(자유전공·법 관련)', clusterId: 2 },
  { id: 'sociology', name: '사회학과', clusterId: 2 },
  { id: 'social-welfare', name: '사회복지학과', clusterId: 2 },
  { id: 'media', name: '미디어·언론정보학과', clusterId: 2 },
  { id: 'education', name: '교육학과', clusterId: 2 },
  { id: 'consumer', name: '소비자학과', clusterId: 2 },
  { id: 'psychology', name: '심리학과', clusterId: 2, flags: ['cross'] },
  { id: 'business', name: '경영학과', clusterId: 3 },
  { id: 'economics', name: '경제학과', clusterId: 3 },
  { id: 'trade', name: '무역·국제통상학과', clusterId: 3 },
  { id: 'finance', name: '금융학과', clusterId: 3 },
  { id: 'mathematics', name: '수학과', clusterId: 4 },
  { id: 'statistics', name: '통계학과', clusterId: 4, flags: ['cross'] },
  { id: 'ai', name: '인공지능학과', clusterId: 4 },
  { id: 'data-science', name: '데이터사이언스학과', clusterId: 4 },
  { id: 'industrial-eng', name: '산업공학과', clusterId: 4 },
  {
    id: 'computer-science',
    name: '컴퓨터공학·소프트웨어학과',
    clusterId: 4,
    flags: ['physics_rec'],
  },
  { id: 'physics', name: '물리학과', clusterId: 5 },
  { id: 'mechanical', name: '기계공학과', clusterId: 5 },
  { id: 'aerospace', name: '항공우주공학과', clusterId: 5 },
  { id: 'electrical', name: '전기전자·반도체공학과', clusterId: 5 },
  { id: 'civil', name: '토목·건설환경공학과', clusterId: 5 },
  { id: 'architecture-eng', name: '건축공학과', clusterId: 5 },
  { id: 'architecture', name: '건축학과', clusterId: 5, flags: ['cross'] },
  { id: 'materials', name: '신소재공학과', clusterId: 5, flags: ['bridge'] },
  {
    id: 'energy',
    name: '에너지·원자력공학과',
    clusterId: 5,
    flags: ['bridge'],
  },
  { id: 'chemistry', name: '화학과', clusterId: 6 },
  { id: 'life-science', name: '생명과학과', clusterId: 6 },
  { id: 'biotech', name: '생명공학과', clusterId: 6 },
  { id: 'biomedical-eng', name: '바이오의공학과', clusterId: 6 },
  { id: 'environmental-eng', name: '환경공학과', clusterId: 6 },
  {
    id: 'chemical-eng',
    name: '화학공학과',
    clusterId: 6,
    flags: ['bridge'],
  },
  { id: 'food-sci', name: '식품공학과', clusterId: 6 },
  {
    id: 'food-nutrition',
    name: '식품영양학과',
    clusterId: 6,
    flags: ['low_chembio'],
  },
  {
    id: 'earth-env',
    name: '지구환경·대기과학과',
    clusterId: 6,
    flags: ['earth_exception'],
  },
  { id: 'medicine', name: '의예과', clusterId: 7, tier: 'medical' },
  { id: 'dentistry', name: '치의예과', clusterId: 7, tier: 'medical' },
  { id: 'korean-medicine', name: '한의예과', clusterId: 7, tier: 'medical' },
  { id: 'pharmacy', name: '약학과', clusterId: 7, tier: 'medical' },
  { id: 'veterinary', name: '수의예과', clusterId: 7, tier: 'medical' },
  {
    id: 'nursing',
    name: '간호학과',
    clusterId: 7,
    tier: 'nursing',
    flags: ['cross', 'low_chembio'],
  },
  {
    id: 'physical-therapy',
    name: '물리치료학과',
    clusterId: 7,
    tier: 'nursing',
    flags: ['cross', 'low_chembio'],
  },
  {
    id: 'clinical-lab',
    name: '임상병리학과',
    clusterId: 7,
    tier: 'nursing',
    flags: ['cross', 'low_chembio'],
  },
];

const DEPARTMENT_MAP = new Map(DEPARTMENTS.map((dept) => [dept.id, dept]));

export function findDepartment(id: string | null | undefined) {
  return id ? (DEPARTMENT_MAP.get(id) ?? null) : null;
}

/** 자유 입력 문자열을 카탈로그 학과와 느슨하게 맞춘다. */
export function matchDepartment(text: string) {
  const query = text.replace(/\s/g, '').replace(/(학과|학부|과)$/, '');
  if (query.length < 2) return null;
  return (
    DEPARTMENTS.find((dept) => dept.name.replace(/\s/g, '').includes(query)) ??
    null
  );
}

export function searchDepartments(text: string, limit = 8) {
  const query = text.replace(/\s/g, '');
  if (!query) return [];
  return DEPARTMENTS.filter(
    (dept) =>
      dept.name.replace(/\s/g, '').includes(query) ||
      CLUSTERS[dept.clusterId].name.includes(query),
  ).slice(0, limit);
}

export const SCHOOL_SUBJECTS: Record<SchoolSubject, string> = {
  korean: '국어',
  math: '수학',
  english: '영어',
  social: '사회',
  science: '과학',
};

export const SCHOOL_SUBJECT_ORDER: SchoolSubject[] = [
  'korean',
  'math',
  'english',
  'social',
  'science',
];

/** 받침 유무에 따라 조사를 고른다. 한글이 아니면 받침 없음으로 처리한다. */
export function josa(word: string, withBatchim: string, without: string) {
  const last = word.trim().at(-1);
  if (!last) return without;
  const code = last.charCodeAt(0) - 0xac00;
  if (code < 0 || code > 11171) return without;
  return code % 28 === 0 ? without : withBatchim;
}
