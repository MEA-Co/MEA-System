import { findCard, MISCONCEPTIONS } from './cards';
import { AFFORD_GROUP_OF, AFFORD_ITEMS, type AffordGroup } from './content';
import {
  CLUSTER_IDS,
  CLUSTERS,
  clusterTrack,
  FAMILIES,
  findDepartment,
  TRACKS,
} from './taxonomy';
import type {
  ClusterId,
  ConfidenceType,
  MajorChoice,
  TrackId,
  TransitionColor,
  WeeklyInput,
} from './types';

export const PICK_MIN = 3;
export const PICK_MAX = 5;
export const EXCLUDE_MIN = 1;
export const EXCLUDE_MAX = 3;
export const REASON_MIN = 10;
export const REASON_MAX = 150;

// ---------------------------------------------------------------------------
// Step 2 점수 산출: 선택 +2, 최애 +1 보너스, 제외 -1.5
// ---------------------------------------------------------------------------

export type ClusterScore = { clusterId: ClusterId; score: number };

export function clusterScores(input: WeeklyInput): ClusterScore[] {
  const scores = new Map<ClusterId, number>(CLUSTER_IDS.map((id) => [id, 0]));
  const add = (cardId: string, value: number) => {
    const card = findCard(cardId);
    if (card) scores.set(card.clusterId, scores.get(card.clusterId)! + value);
  };
  input.step2.picks.forEach((id) => add(id, 2));
  if (input.step2.favorite && input.step2.picks.includes(input.step2.favorite))
    add(input.step2.favorite, 1);
  input.step2.excludes.forEach((id) => add(id, -1.5));
  return CLUSTER_IDS.map((clusterId) => ({
    clusterId,
    score: scores.get(clusterId)!,
  }));
}

/**
 * Step 1 응답과의 일치 가중치 (동점 처리용).
 * 직접 고른 관심 학과(2)가 넓은 6계열(1)보다 우선한다.
 */
export function step1Affinity(input: WeeklyInput) {
  const affinity = new Map<ClusterId, number>();
  input.step1.families.forEach((family) =>
    FAMILIES[family].clusters.forEach((id) =>
      affinity.set(id, Math.max(affinity.get(id) ?? 0, 1)),
    ),
  );
  input.step1.interests.forEach((interest) => {
    if (interest.clusterId) affinity.set(interest.clusterId, 2);
  });
  return affinity;
}

export function rankedClusters(input: WeeklyInput): ClusterScore[] {
  const affinity = step1Affinity(input);
  return [...clusterScores(input)].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const pa = affinity.get(a.clusterId) ?? 0;
    const pb = affinity.get(b.clusterId) ?? 0;
    if (pb !== pa) return pb - pa;
    return a.clusterId - b.clusterId;
  });
}

export function hasCardResult(input: WeeklyInput) {
  return input.step2.picks.length >= PICK_MIN;
}

/** 상위 2개 학과군. 카드 결과가 없으면 빈 배열. */
export function topClusters(input: WeeklyInput): ClusterId[] {
  if (!hasCardResult(input)) return [];
  return rankedClusters(input)
    .slice(0, 2)
    .map((item) => item.clusterId);
}

/**
 * 탐색기 신호: 2장 이상 고른 학과군이 하나도 없을 만큼 선택이 흩어져 있으면
 * (최고점 4점 미만) 모든 학과군이 비슷하거나 낮다고 본다.
 */
export function isExplorerSignal(input: WeeklyInput) {
  if (!hasCardResult(input)) return false;
  const top = rankedClusters(input)[0];
  return !top || top.score < 4;
}

export function recommendedTrack(input: WeeklyInput): TrackId | null {
  const [first] = topClusters(input);
  if (first) return clusterTrack(first);
  const preferred = [...step1Affinity(input)].sort((a, b) => b[1] - a[1]);
  return preferred[0] ? clusterTrack(preferred[0][0]) : null;
}

/** 트랙별 합산 점수 (Part 1 표시용) */
export function trackScores(input: WeeklyInput) {
  const result: Record<TrackId, number> = { T1: 0, T2: 0, T3: 0, T4: 0 };
  clusterScores(input).forEach(({ clusterId, score }) => {
    result[clusterTrack(clusterId)] += score;
  });
  return result;
}

// ---------------------------------------------------------------------------
// Step 3 표시 대상
// ---------------------------------------------------------------------------

export function visibleMisconceptions(input: WeeklyInput) {
  const top = topClusters(input);
  return top.map((clusterId) => ({
    clusterId,
    cards: MISCONCEPTIONS.filter((item) => item.clusterId === clusterId),
  }));
}

export function visibleAffordGroups(input: WeeklyInput): AffordGroup[] {
  return [...new Set(topClusters(input).map((id) => AFFORD_GROUP_OF[id]))];
}

export function avoidedAffordItems(input: WeeklyInput) {
  return visibleAffordGroups(input).flatMap((group) =>
    AFFORD_ITEMS[group].items.filter(
      (item) => input.step3.affordability[item.id] === 'avoid',
    ),
  );
}

// ---------------------------------------------------------------------------
// 확신 유형 추정
// ---------------------------------------------------------------------------

export function estimateConfidenceType(input: WeeklyInput): ConfidenceType {
  const confidence = input.step1.confidence;
  const ranked = rankedClusters(input);
  const top = topClusters(input);
  const interestClusters = [
    ...new Set(
      input.step1.interests
        .map((interest) => interest.clusterId)
        .filter((id): id is ClusterId => id !== null),
    ),
  ];

  if (isExplorerSignal(input) && confidence <= 3) return 'explore';
  if (!hasCardResult(input) && confidence <= 2) return 'explore';
  if (
    confidence >= 4 &&
    interestClusters.length > 0 &&
    top[0] !== undefined &&
    interestClusters.includes(top[0])
  )
    return 'fixed';
  if (
    interestClusters.length >= 2 ||
    (ranked[1] !== undefined && ranked[1].score >= 4)
  )
    return 'multi';
  if (isExplorerSignal(input)) return 'explore';
  return 'interest';
}

// ---------------------------------------------------------------------------
// Step 5 유효값 (미선택 시 시스템 추천을 기본값으로 사용)
// ---------------------------------------------------------------------------

export function effectiveTracks(input: WeeklyInput): TrackId[] {
  if (input.step5.tracks.length) return input.step5.tracks;
  const track = recommendedTrack(input);
  return track ? [track] : [];
}

export function effectiveConfidenceType(input: WeeklyInput): ConfidenceType {
  return input.step5.confidenceType ?? estimateConfidenceType(input);
}

export function choiceTrack(choice: MajorChoice): TrackId {
  return clusterTrack(choice.clusterId);
}

// ---------------------------------------------------------------------------
// 진로 변경 3색 전이 규칙 (mea-track-taxonomy.md 5절)
// ---------------------------------------------------------------------------

export type Transition = {
  color: TransitionColor;
  label: string;
  detail: string;
  notes: string[];
};

export const TRANSITION_META: Record<
  TransitionColor,
  { emoji: string; label: string }
> = {
  green: { emoji: '🟢', label: '같은 트랙' },
  yellow: { emoji: '🟡', label: '축소·브릿지 이동' },
  red: { emoji: '🔴', label: '확장 이동(과목 주의)' },
};

type TransitionEnd = { clusterId: ClusterId; departmentId: string | null };

function hasFlag(end: TransitionEnd, flag: 'bridge' | 'cross') {
  return findDepartment(end.departmentId)?.flags?.includes(flag) ?? false;
}

function isMedicalTier(end: TransitionEnd) {
  const dept = findDepartment(end.departmentId);
  return end.clusterId === 7 && dept?.tier !== 'nursing';
}

export function transitionBetween(
  from: TransitionEnd,
  to: TransitionEnd,
): Transition {
  const a = clusterTrack(from.clusterId);
  const b = clusterTrack(to.clusterId);
  const notes: string[] = [];
  let color: TransitionColor;
  let detail: string;

  if (a === b) {
    color = 'green';
    detail = `둘 다 ${TRACKS[a].name} 트랙이라 선택과목 부담이 거의 늘지 않아요. 탐구 주제의 교집합 키워드로 자연스럽게 이어 갈 수 있어요.`;
    if (isMedicalTier(from) && to.clusterId === 6)
      notes.push(
        '의약 → 바이오는 같은 트랙이지만 대칭이 아니에요. 의약에서 바이오로는 쉽게 내려갈 수 있지만, 반대는 내신·수능최저·면접 기준이 크게 올라가요.',
      );
    if (from.clusterId === 6 && isMedicalTier(to))
      notes.push(
        '바이오 → 의·치·한·약·수는 과목은 같아도 입시 난도(내신·수능최저·면접)가 크게 올라가는 이동이에요.',
      );
    if (to.clusterId === 3 && from.clusterId !== 3)
      notes.push(
        '상경은 같은 인문·사회 트랙이지만 경제·경제 수학·확률과 통계 보강이 필요해요.',
      );
  } else {
    const science = new Set<TrackId>(['T3', 'T4']);
    const bridge = hasFlag(from, 'bridge') || hasFlag(to, 'bridge');
    if (science.has(a) && science.has(b) && bridge) {
      color = 'yellow';
      detail =
        '물리·공학과 화학·생명 사이를 "물화 브릿지" 학과로 건너는 이동이에요. 물리·화학 심화를 함께 챙기면 과목 요건은 맞출 수 있어요.';
    } else if (science.has(a) && b === 'T2') {
      color = 'yellow';
      detail =
        '과학 심화가 빠지는 축소 이동이라 과목 요건은 충족돼요. 대신 학종에서 진로 일관성 서사를 보완해야 해요.';
    } else if (b === 'T1' && a !== 'T1') {
      color = 'yellow';
      detail =
        '요구 과목이 줄어드는 방향이라 과목 요건은 충족 가능해요. 인문·사회 핵심 과목과 진로 서사를 보완해야 해요.';
      if (to.clusterId === 3)
        notes.push('상경은 수학 기반이 오히려 강점이 될 수 있어요.');
    } else {
      color = 'red';
      detail =
        a === 'T1'
          ? `${TRACKS[b].name} 트랙은 안 들은 수학·과학 심화 과목이 새로 필요해요. 고1 과목 확정 전이라면 지금 과목 조정으로 대응할 수 있어요.`
          : `${TRACKS[a].name} → ${TRACKS[b].name}은 새로운 과학 심화 과목이 필요한 확장 이동이에요. 고1 과목 확정 전이라면 과목 조정으로 대응할 수 있어요.`;
      notes.push(
        '고2 이후에는 "키워드 교집합 탐구만으로 과목 요건을 대체할 수 없어요." 정시·교과 경로도 함께 고려해요.',
      );
    }
  }
  if (color !== 'green' && hasFlag(to, 'cross'))
    notes.push('교차 지원이 활발한 학과라 대학별 요건을 꼭 확인해요.');

  const meta = TRANSITION_META[color];
  return { color, label: `${meta.emoji} ${meta.label}`, detail, notes };
}

// ---------------------------------------------------------------------------
// 6계열 → 4트랙 개인화 번역
// ---------------------------------------------------------------------------

export type Translation = {
  familyNames: string[];
  familyTracks: TrackId[];
  recommended: TrackId | null;
  matchesFamily: boolean;
  notes: string[];
};

export function translation(input: WeeklyInput): Translation {
  const families = input.step1.families;
  const familyTracks = [
    ...new Set(families.flatMap((family) => FAMILIES[family].tracks)),
  ];
  const recommended = recommendedTrack(input);
  return {
    familyNames: families.map((family) => FAMILIES[family].name),
    familyTracks,
    recommended,
    matchesFamily:
      !families.length || !recommended || familyTracks.includes(recommended),
    notes: families
      .map((family) => FAMILIES[family].note)
      .filter((note): note is string => Boolean(note)),
  };
}

export function clusterName(id: ClusterId) {
  return CLUSTERS[id].name;
}

export function choiceLabel(choice: MajorChoice | null) {
  if (!choice) return '';
  return choice.label || clusterName(choice.clusterId);
}

// ---------------------------------------------------------------------------
// 단계 검증
// ---------------------------------------------------------------------------

export function stepIssues(input: WeeklyInput, step: number): string[] {
  const issues: string[] = [];
  if (step === 0) {
    if (!input.step0.timing) issues.push('학교 과목 선택 시기를 골라 주세요.');
  }
  if (step === 1) {
    const s = input.step1;
    if (!s.interests.length && !s.interestUnsure)
      issues.push(
        "관심 분야를 1개 이상 고르거나 '아직 잘 모르겠어요'를 눌러 주세요.",
      );
    if (!s.families.length && !s.familyUnsure)
      issues.push('끌리는 계열을 골라 주세요.');
    if (!s.parent) issues.push('부모님(보호자)의 희망 방향을 골라 주세요.');
  }
  if (step === 2) {
    const s = input.step2;
    if (s.picks.length < PICK_MIN)
      issues.push(`'궁금해요' 카드를 ${PICK_MIN}장 이상 골라 주세요.`);
    if (s.excludes.length < EXCLUDE_MIN)
      issues.push(`'하기 싫어요' 카드를 ${EXCLUDE_MIN}장 이상 골라 주세요.`);
    if (!s.favorite || !s.picks.includes(s.favorite))
      issues.push('가장 꽂힌 카드 1장을 ⭐로 골라 주세요.');
    const reason = s.favoriteReason.trim().length;
    if (reason < REASON_MIN || reason > REASON_MAX)
      issues.push(
        `최애 카드 이유를 ${REASON_MIN}~${REASON_MAX}자로 적어 주세요.`,
      );
  }
  if (step === 3) {
    if (!hasCardResult(input)) {
      issues.push('Step 2 카드 선택을 먼저 완료해 주세요.');
    } else {
      const s = input.step3;
      const unanswered = visibleMisconceptions(input)
        .flatMap((group) => group.cards)
        .filter((card) => !s.reactions[card.id]).length;
      if (unanswered)
        issues.push(`오해와 진실 카드 ${unanswered}장에 반응을 남겨 주세요.`);
      const unaffordable = visibleAffordGroups(input)
        .flatMap((group) => AFFORD_ITEMS[group].items)
        .filter((item) => !s.affordability[item.id]).length;
      if (unaffordable)
        issues.push(`과목 감당력 ${unaffordable}문항에 답해 주세요.`);
      if (!s.teaching) issues.push('교직 관심 여부를 골라 주세요.');
    }
  }
  if (step === 4) {
    const main = input.step4.main;
    if (!main.type) issues.push('기억에 남는 경험의 유형을 골라 주세요.');
    if (!main.title.trim()) issues.push('경험의 제목이나 내용을 적어 주세요.');
    if (!main.why.trim()) issues.push('왜 기억에 남았는지 한 줄 적어 주세요.');
  }
  if (step === 5) {
    if (!effectiveTracks(input).length)
      issues.push('잠정 과목 트랙을 1개 이상 골라 주세요.');
    if (!input.step5.choices[0])
      issues.push('2월 임시 1순위(학과 또는 학과군)를 정해 주세요.');
  }
  return issues;
}

export const STEP_COUNT = 6;

export function completedSteps(input: WeeklyInput) {
  return Array.from(
    { length: STEP_COUNT },
    (_, step) => stepIssues(input, step).length === 0,
  );
}

export function isInputComplete(input: WeeklyInput) {
  return completedSteps(input).every(Boolean);
}
