import type {
  Affordability,
  ClusterId,
  ConfidenceType,
  ExperienceType,
  ParentAlignment,
  SelectionTiming,
  TeachingOverlay,
} from './types';

export const HOOK_MESSAGE =
  "학과는 3년 내내 바뀌어도 돼요. 바꾸기 어려운 건 '선택과목 트랙'뿐이니, 우리 학교 과목 선택 전에 내 방향만 안전하게 잡아봐요.";

export type TimelineMonth = {
  month: number;
  title: string;
  /** 이 시기에 있는 입시 선택 */
  decision: string;
  /** Student Memory에서 연결되는 것 */
  memory: string;
  highlight?: boolean;
};

const block = (
  months: number[],
  title: string,
  decision: string,
  memory: string,
  highlight = false,
): TimelineMonth[] =>
  months.map((month) => ({ month, title, decision, memory, highlight }));

/** Step 0 고1 1~12월 타임라인 */
export const TIMELINE: TimelineMonth[] = [
  ...block(
    [1],
    '예비 고1 겨울방학',
    '고등학교 교육과정 편제표(학교 홈페이지)를 미리 확인해요.',
    '입학 전 관심사·읽은 책이 첫 기록으로 남아요.',
  ),
  ...block(
    [2],
    '진로 초안 · 트랙 후보',
    '오늘! 잠정 과목 트랙과 1~3순위 학과를 가볍게 정해요.',
    '오늘 입력이 Student Memory의 첫 진로 스냅샷(Before/After)이 돼요.',
    true,
  ),
  ...block(
    [3],
    '동아리 선택',
    '1년 활동의 무대인 동아리를 고르고, 1학기 수행평가 일정을 확인해요.',
    '킵해 둔 동아리 초안(A·B·C안)이 3월 1주차 CSR로 이어져요.',
  ),
  ...block(
    [4, 5],
    '중간고사 · 선택과목 수요조사',
    '많은 학교가 이 시기에 2학년 선택과목 1차 수요조사를 해요.',
    '잠정 트랙과 선택과목 초안이 수요조사 답안의 기준이 돼요.',
    true,
  ),
  ...block(
    [6],
    '수행평가 · 기말',
    '과목별 수행평가 주제를 진로와 연결할 기회예요.',
    '킵한 탐구 주제 후보가 수행평가 주제 아이디어로 연결돼요.',
  ),
  ...block(
    [7, 8],
    '여름방학 첫 심화 탐구',
    '1학기 관심을 한 단계 깊게 파는 첫 심화 탐구를 해요.',
    '멘토가 제안한 첫 탐구 과제 초안이 여름 탐구 계획으로 이어져요.',
  ),
  ...block(
    [9, 10],
    '2학기 수행 · 동아리 심화',
    '2학기 선택과목 최종 확정이 이 시기에 있는 학교도 많아요.',
    '1학기 탐구 결과와 관심 멘토 이야기가 동아리 심화 주제로 쌓여요.',
  ),
  ...block(
    [11, 12],
    '1학년 생기부 마감 · 2학년 재점검',
    '1학년 생활기록부가 마감되고, 2학년 진로를 다시 점검해요.',
    '1년간 쌓인 Student Memory로 진로 변화(시계열)를 돌아봐요.',
  ),
];

export const TIMING_OPTIONS: Record<
  SelectionTiming,
  { label: string; deadline: string }
> = {
  sem1_early: { label: '1학기 초(3~4월)', deadline: '3월 말' },
  sem1_mid: { label: '1학기 중(5~6월)', deadline: '5월 초' },
  sem2_early: { label: '2학기 초(8~9월)', deadline: '8월 초(여름방학 중)' },
  sem2_late: { label: '2학기 말(10~11월)', deadline: '10월 초' },
  unknown: {
    label: '아직 몰라요',
    deadline: '5월 초 (일반적인 1차 수요조사 기준 · 학교 확인 필요)',
  },
};

export const TIMING_ORDER: SelectionTiming[] = [
  'sem1_early',
  'sem1_mid',
  'sem2_early',
  'sem2_late',
  'unknown',
];

export const PARENT_OPTIONS: Record<ParentAlignment, string> = {
  similar: '나와 비슷해요',
  different: '나와 조금 달라요',
  unknown: '아직 이야기 안 해봤어요(모름)',
};

export const CONFIDENCE_LABELS: Record<number, string> = {
  1: '전혀 모르겠음',
  2: '조금 감이 와요',
  3: '반반이에요',
  4: '꽤 확실해요',
  5: '확고함',
};

/** Step 3 트랙 감당력 체크 문항 그룹 */
export type AffordGroup = 'humsoc' | 'biz' | 'comp' | 'phys' | 'chembio';

export const AFFORD_GROUP_OF: Record<ClusterId, AffordGroup> = {
  1: 'humsoc',
  2: 'humsoc',
  3: 'biz',
  4: 'comp',
  5: 'phys',
  6: 'chembio',
  7: 'chembio',
};

export const AFFORD_ITEMS: Record<
  AffordGroup,
  { title: string; items: { id: string; label: string }[] }
> = {
  humsoc: {
    title: '인문·사회 트랙',
    items: [
      { id: 'humsoc-text', label: '긴 텍스트를 꼼꼼히 읽고 핵심을 정리하기' },
      { id: 'humsoc-argument', label: '근거를 들어 논증하는 글쓰기·토론' },
      { id: 'humsoc-system', label: '법·정책 같은 사회 제도를 분석하기' },
    ],
  },
  biz: {
    title: '인문·사회 트랙 (상경 보강)',
    items: [
      { id: 'biz-accounting', label: '회계·재무처럼 숫자로 계산하는 공부' },
      { id: 'biz-stats', label: '확률과 통계로 데이터를 해석하기' },
      { id: 'biz-econmath', label: '경제 수학(복리·현재가치 등) 추가 수강' },
    ],
  },
  comp: {
    title: '수리·컴퓨팅 트랙',
    items: [
      { id: 'comp-calc', label: '미적분Ⅱ·기하까지 수학 심화 과목 듣기' },
      { id: 'comp-logic', label: '논리·코드로 규칙을 설계하고 오류 찾기' },
      { id: 'comp-data', label: '확률·통계로 데이터 패턴 해석하기' },
    ],
  },
  phys: {
    title: '물리·공학 트랙',
    items: [
      { id: 'phys-calc', label: '미적분Ⅱ·기하까지 수학 심화 과목 듣기' },
      { id: 'phys-mechanics', label: '물리 역학(힘·운동·에너지) 심화 과목' },
      { id: 'phys-model', label: '현실 현상을 수식으로 모델링하기' },
    ],
  },
  chembio: {
    title: '화학·생명 트랙',
    items: [
      { id: 'chembio-calc', label: '미적분Ⅱ까지 수학 심화 과목 듣기' },
      { id: 'chembio-deep', label: '화학·생명과학 심화 과목 2개 이상' },
      { id: 'chembio-memo', label: '방대한 개념 암기(영어 용어 포함)' },
    ],
  },
};

export const AFFORD_OPTIONS: Record<Affordability, string> = {
  ok: '충분히 해볼 만해요',
  challenge: '부담되지만 도전해 볼게요',
  avoid: '솔직히 많이 피하고 싶어요',
};

export const TEACHING_OPTIONS: Record<TeachingOverlay, string> = {
  none: '아니요',
  secondary: '중·고교 특정 과목 선생님',
  elementary: '초등학교 선생님(교대)',
  education_policy: '교육학·교육정책',
};

export const EXPERIENCE_TYPES: Record<ExperienceType, string> = {
  book: '📖 책',
  class: '🏫 수업 장면',
  research: '🔬 탐구·발표',
  video: '🎬 영상·다큐',
  daily: '🌱 일상·활동',
};

export const PARENT_QUESTION =
  '"엄마(아빠)가 보기에 나는 어떤 걸 할 때 제일 신나 보였어? 그리고 어떤 일을 잘할 것 같아?"';

export const CONFIDENCE_TYPES: Record<
  ConfidenceType,
  { name: string; emoji: string; description: string }
> = {
  fixed: {
    name: '목표 확고형',
    emoji: '🎯',
    description:
      '가고 싶은 학과가 분명하고, 선배 카드 결과도 그 방향과 맞아요.',
  },
  multi: {
    name: '복수 학과 고민형',
    emoji: '⚖️',
    description:
      '마음이 가는 학과(군)가 2개 이상이라 비교하며 좁혀 가는 중이에요.',
  },
  interest: {
    name: '계열 흥미 중심형',
    emoji: '🧭',
    description:
      '끌리는 큰 방향(트랙)은 보이지만 구체적인 학과는 아직 열려 있어요.',
  },
  explore: {
    name: '전면 탐색형',
    emoji: '🔭',
    description:
      '아직 여러 방향이 비슷하게 궁금해요. 넓게 경험하며 찾아가는 단계예요.',
  },
};

export const CONFIDENCE_TYPE_ORDER: ConfidenceType[] = [
  'fixed',
  'multi',
  'interest',
  'explore',
];
