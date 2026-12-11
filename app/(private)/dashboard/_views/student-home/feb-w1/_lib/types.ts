/** MEA 4트랙 내부 코드. 학생 화면에는 코드 대신 트랙 이름만 노출한다. */
export type TrackId = 'T1' | 'T2' | 'T3' | 'T4';
/** MEA 7개 탐색 학과군 번호 */
export type ClusterId = 1 | 2 | 3 | 4 | 5 | 6 | 7;
/** 표준 6계열 (입구용) */
export type FamilyId =
  'humanities' | 'social' | 'natural' | 'engineering' | 'education' | 'medical';

export type SelectionTiming =
  'sem1_early' | 'sem1_mid' | 'sem2_early' | 'sem2_late' | 'unknown';
export type ParentAlignment = 'similar' | 'different' | 'unknown';
export type Affordability = 'ok' | 'challenge' | 'avoid';
export type SchoolSubject =
  'korean' | 'math' | 'english' | 'social' | 'science';
export type TeachingOverlay =
  'none' | 'secondary' | 'elementary' | 'education_policy';
export type ExperienceType = 'book' | 'class' | 'research' | 'video' | 'daily';
export type ConfidenceType = 'fixed' | 'multi' | 'interest' | 'explore';
export type MisconceptionReaction = 'fine' | 'worried';
export type TransitionColor = 'green' | 'yellow' | 'red';
export type SourceStatus = 'verified' | 'school_tbd' | 'draft';

/** 출처 표기. label은 `소속 학과 · 성*끝 멘토` 마스킹 형식 또는 MEA 초안 문구다. */
export type Source = { label: string; status: SourceStatus };

export type Interest = {
  label: string;
  departmentId: string | null;
  clusterId: ClusterId | null;
};

export type MajorChoice = {
  label: string;
  clusterId: ClusterId;
  departmentId: string | null;
  reason: string;
};

export type Experience = {
  type: ExperienceType | null;
  title: string;
  why: string;
};

export type WeeklyInput = {
  version: 1;
  updatedAt: string | null;
  step: number;
  step0: { timing: SelectionTiming | null; viewedMonth: number | null };
  step1: {
    interests: Interest[];
    interestUnsure: boolean;
    families: FamilyId[];
    familyUnsure: boolean;
    confidence: number;
    parent: ParentAlignment | null;
    parentNote: string;
  };
  step2: {
    picks: string[];
    excludes: string[];
    favorite: string | null;
    favoriteReason: string;
  };
  step3: {
    reactions: Record<string, MisconceptionReaction>;
    affordability: Record<string, Affordability>;
    strengths: SchoolSubject[];
    burdens: SchoolSubject[];
    strengthReason: string;
    teaching: TeachingOverlay | null;
  };
  step4: {
    main: Experience;
    extrasOpen: boolean;
    extras: Experience[];
    aptitude: { name: string; result: string; agreement: number | null };
    parentView: { content: string; agreement: number | null };
  };
  step5: {
    /** 비어 있으면 시스템 추천 트랙을 기본 선택으로 간주한다. */
    tracks: TrackId[];
    choices: [MajorChoice | null, MajorChoice | null, MajorChoice | null];
    /** null이면 시스템 추정 유형을 그대로 사용한다. */
    confidenceType: ConfidenceType | null;
    noteToConsultant: string;
  };
};

export type ClubPlan = 'A' | 'B' | 'C';

export type KeepState = {
  version: 1;
  mentors: string[];
  labs: string[];
  /** `${mentorId}:project` | `${mentorId}:trend` */
  topics: string[];
  club: { plan: ClubPlan | null; reason: string };
  firstTask: { taskId: string | null; connection: string };
  confirmed: { at: string; markdown: string; json: string } | null;
};
