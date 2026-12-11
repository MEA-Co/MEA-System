import { formatKoreanDateTime } from '@/lib/date-time';

import { findCard, MISCONCEPTIONS } from './cards';
import {
  AFFORD_ITEMS,
  AFFORD_OPTIONS,
  CONFIDENCE_TYPES,
  EXPERIENCE_TYPES,
  PARENT_OPTIONS,
  TEACHING_OPTIONS,
  TIMING_OPTIONS,
} from './content';
import {
  CLUB_PLAN_META,
  findLab,
  findMentor,
  findTask,
  resolveTopic,
  SUBJECT_TABLE,
  TOPIC_CONTEXT_LABELS,
} from './csr-content';
import {
  choiceLabel,
  clusterName,
  effectiveConfidenceType,
  effectiveTracks,
  estimateConfidenceType,
  rankedClusters,
  transitionBetween,
  visibleAffordGroups,
} from './logic';
import { clusterTrack, FAMILIES, SCHOOL_SUBJECTS, TRACKS } from './taxonomy';
import type { KeepState, MajorChoice, WeeklyInput } from './types';

const RANK_LABELS = ['1순위', '2순위', '3순위'] as const;
const PERIOD_LABEL = '2월 1주차';

function list(items: string[], empty = '없음') {
  return items.length ? items.join(', ') : empty;
}

function choiceLine(choice: MajorChoice | null, index: number) {
  if (!choice) return `- ${RANK_LABELS[index]}: (미입력)`;
  const name = choiceLabel(choice);
  const cluster = clusterName(choice.clusterId);
  const reason = choice.reason.trim() ? ` — ${choice.reason.trim()}` : '';
  return `- ${RANK_LABELS[index]}: **${name}** (${cluster})${reason}`;
}

function transitionLines(input: WeeklyInput) {
  const [first, second, third] = input.step5.choices;
  if (!first) return [];
  return [second, third]
    .map((target, index) => {
      if (!target) return null;
      const t = transitionBetween(first, target);
      return `- 1순위 → ${RANK_LABELS[index + 1]}: ${t.label} · ${t.detail}`;
    })
    .filter((line): line is string => line !== null);
}

/** Step 5 완료 영역: 인풋 요약 마크다운 (student_documents 저장 예정 형식 미리보기) */
export function buildInputMarkdown(input: WeeklyInput) {
  const s1 = input.step1;
  const s2 = input.step2;
  const s3 = input.step3;
  const s4 = input.step4;
  const tracks = effectiveTracks(input);
  const type = CONFIDENCE_TYPES[effectiveConfidenceType(input)];
  const ranked = rankedClusters(input);
  const timing = input.step0.timing ? TIMING_OPTIONS[input.step0.timing] : null;
  const lines: string[] = [];

  lines.push(`# ${PERIOD_LABEL} 플랫폼 인풋 요약`);
  lines.push('');
  if (input.updatedAt)
    lines.push(
      `> 작성 시점: ${formatKoreanDateTime(input.updatedAt)} · 내부 점검용 프로토타입 (DB 미저장)`,
    );
  lines.push('');
  lines.push('## 1. 오늘의 결론');
  lines.push(
    `- 잠정 과목 트랙: **${list(
      tracks.map((id) => TRACKS[id].name),
      '(미정)',
    )}**`,
  );
  lines.push(
    `- 학교 과목 선택 시기: ${timing ? `${timing.label} → 트랙 확정 권장 시점 **${timing.deadline}**` : '(미입력)'}`,
  );
  input.step5.choices.forEach((choice, index) =>
    lines.push(choiceLine(choice, index)),
  );
  lines.push(...transitionLines(input));
  lines.push(`- 진로 확신 유형: ${type.emoji} ${type.name}`);
  lines.push('');
  lines.push('## 2. Before → After');
  lines.push(
    `- Before: 관심 ${s1.interestUnsure && !s1.interests.length ? '아직 잘 모르겠어요' : list(s1.interests.map((i) => i.label))} · 끌리는 계열 ${s1.familyUnsure && !s1.families.length ? '아직 모르겠어요' : list(s1.families.map((f) => FAMILIES[f].name))} · 확신도 ${s1.confidence}/5`,
  );
  lines.push(
    `- After: 상위 학과군 ${ranked
      .slice(0, 2)
      .map((item) => `${clusterName(item.clusterId)}(${item.score}점)`)
      .join(', ')}`,
  );
  lines.push(
    `- 부모님 희망: ${s1.parent ? PARENT_OPTIONS[s1.parent] : '(미입력)'}${s1.parentNote.trim() ? ` — ${s1.parentNote.trim()}` : ''}`,
  );
  lines.push('');
  lines.push('## 3. 선배 문제 카드');
  lines.push(
    `- 궁금해요(${s2.picks.length}장): ${list(s2.picks.map((id) => findCard(id)?.title ?? id))}`,
  );
  lines.push(
    `- 하기 싫어요(${s2.excludes.length}장): ${list(s2.excludes.map((id) => findCard(id)?.title ?? id))}`,
  );
  const favorite = findCard(s2.favorite);
  if (favorite)
    lines.push(
      `- ⭐ 최애 카드: ${favorite.title} — "${s2.favoriteReason.trim()}"`,
    );
  lines.push('');
  lines.push('## 4. 현실 검증 & 과목 감당력');
  MISCONCEPTIONS.filter((item) => s3.reactions[item.id]).forEach((item) =>
    lines.push(
      `- ${item.truth.slice(0, 40)}… → ${s3.reactions[item.id] === 'fine' ? '이 현실도 괜찮아요' : '조금 고민돼요'}`,
    ),
  );
  visibleAffordGroups(input).forEach((group) =>
    AFFORD_ITEMS[group].items.forEach((item) => {
      const value = s3.affordability[item.id];
      if (value) lines.push(`- ${item.label}: ${AFFORD_OPTIONS[value]}`);
    }),
  );
  lines.push(
    `- 강점 과목: ${list(s3.strengths.map((id) => SCHOOL_SUBJECTS[id]))} / 부담 과목: ${list(s3.burdens.map((id) => SCHOOL_SUBJECTS[id]))}`,
  );
  if (s3.strengthReason.trim())
    lines.push(`- 강점 이유: ${s3.strengthReason.trim()}`);
  lines.push(
    `- 교직 관심: ${s3.teaching ? TEACHING_OPTIONS[s3.teaching] : '(미입력)'}`,
  );
  lines.push('');
  lines.push('## 5. 기억에 남는 경험');
  const experiences = [s4.main, ...s4.extras].filter((e) => e.title.trim());
  experiences.forEach((exp, index) =>
    lines.push(
      `- ${index === 0 ? '[대표] ' : ''}${exp.type ? EXPERIENCE_TYPES[exp.type] : ''} ${exp.title.trim()}${exp.why.trim() ? ` — ${exp.why.trim()}` : ''}`,
    ),
  );
  if (s4.aptitude.name.trim())
    lines.push(
      `- 진로적성검사: ${s4.aptitude.name.trim()} · ${s4.aptitude.result.trim()}${s4.aptitude.agreement ? ` (동의 ${s4.aptitude.agreement}/5)` : ''}`,
    );
  if (s4.parentView.content.trim())
    lines.push(
      `- 부모님 평가: ${s4.parentView.content.trim()}${s4.parentView.agreement ? ` (동의 ${s4.parentView.agreement}/5)` : ''}`,
    );
  if (input.step5.noteToConsultant.trim()) {
    lines.push('');
    lines.push('## 6. 컨설턴트에게 남긴 한마디');
    lines.push(`> ${input.step5.noteToConsultant.trim()}`);
  }
  return lines.join('\n');
}

function majorPriorities(input: WeeklyInput) {
  return input.step5.choices
    .map((choice, index) =>
      choice
        ? {
            as_of: PERIOD_LABEL,
            rank: index + 1,
            label: choiceLabel(choice),
            department_id: choice.departmentId,
            cluster: {
              id: choice.clusterId,
              name: clusterName(choice.clusterId),
            },
            track: TRACKS[clusterTrack(choice.clusterId)].name,
            track_code: clusterTrack(choice.clusterId),
            reason: choice.reason.trim() || null,
            transition_from_rank1:
              index > 0 && input.step5.choices[0]
                ? transitionBetween(input.step5.choices[0], choice).color
                : null,
          }
        : null,
    )
    .filter(Boolean);
}

/**
 * Student Memory JSON 미리보기. 추후 student_documents(source='weekly_form', week_number=1)
 * 저장 형식의 초안이다. 내부 데이터이므로 트랙 코드(track_code)를 함께 둔다.
 */
export function buildMemoryJson(input: WeeklyInput, keep: KeepState | null) {
  const tracks = effectiveTracks(input);
  const memory: Record<string, unknown> = {
    schema: 'mea.student_memory.weekly_feb_w1.v1',
    source: 'weekly_form',
    week_number: 1,
    status: 'prototype_preview',
    generated_at: new Date().toISOString(),
    input_updated_at: input.updatedAt,
    subject_selection_timing: input.step0.timing,
    career_snapshot: {
      before: {
        interests: input.step1.interests.map((i) => ({
          label: i.label,
          department_id: i.departmentId,
          cluster_id: i.clusterId,
        })),
        interest_unsure: input.step1.interestUnsure,
        families: input.step1.families,
        confidence: input.step1.confidence,
        parent_alignment: input.step1.parent,
        parent_note: input.step1.parentNote.trim() || null,
      },
      after: {
        cluster_scores: rankedClusters(input).map((item) => ({
          cluster_id: item.clusterId,
          name: clusterName(item.clusterId),
          score: item.score,
        })),
        picked_cards: input.step2.picks,
        excluded_cards: input.step2.excludes,
        favorite_card: input.step2.favorite,
        favorite_reason: input.step2.favoriteReason.trim() || null,
      },
    },
    reality_check: {
      misconception_reactions: input.step3.reactions,
      affordability: input.step3.affordability,
      strengths: input.step3.strengths,
      burdens: input.step3.burdens,
      strength_reason: input.step3.strengthReason.trim() || null,
      teaching_overlay: input.step3.teaching,
    },
    experiences: [input.step4.main, ...input.step4.extras]
      .filter((exp) => exp.title.trim())
      .map((exp, index) => ({
        primary: index === 0,
        type: exp.type,
        title: exp.title.trim(),
        why: exp.why.trim() || null,
      })),
    provisional_tracks: tracks.map((id) => ({
      track_code: id,
      name: TRACKS[id].name,
    })),
    major_priorities: majorPriorities(input),
    confidence_type: {
      estimated: estimateConfidenceType(input),
      confirmed: effectiveConfidenceType(input),
    },
    note_to_consultant: input.step5.noteToConsultant.trim() || null,
  };

  if (keep) {
    const club = keep.club.plan;
    const task = findTask(keep.firstTask.taskId);
    memory.keeps = {
      mentors: keep.mentors
        .map(findMentor)
        .filter((m) => m !== null)
        .map((m) => ({
          id: m.id,
          label: m.source.label,
          cluster_id: m.clusterId,
        })),
      labs: keep.labs
        .map(findLab)
        .filter((item) => item !== null)
        .map(({ lab, dept }) => ({
          id: lab.id,
          university: dept.university,
          department: dept.department,
          name: lab.name,
          verification: 'pending',
        })),
      research_topic_candidates: keep.topics
        .map(resolveTopic)
        .filter((t) => t !== null)
        .map((t) => ({
          id: t.id,
          title: t.title,
          context_flag:
            t.kind === 'project' ? 'mentor_project' : 'mentor_trend',
          mentor_label: t.story.source.label,
          cluster_id: t.story.clusterId,
        })),
    };
    memory.temp_drafts = {
      club: club
        ? {
            plan: club,
            title: CLUB_PLAN_META[club].title,
            reason: keep.club.reason.trim() || null,
          }
        : null,
      subjects: tracks.map((id) => ({
        track_code: id,
        career: SUBJECT_TABLE[id].career,
        fusion: SUBJECT_TABLE[id].fusion,
      })),
      first_research_task: task
        ? {
            id: task.id,
            title: task.title,
            connection: keep.firstTask.connection.trim() || null,
          }
        : null,
    };
    memory.follow_up_weeks = [
      '2월 2주차',
      '2월 3주차',
      '3월 1주차',
      '5월 3주차',
    ];
  }
  return memory;
}

/** CSR 마지막 세션: 최종 확정 마크다운 */
export function buildFinalMarkdown(input: WeeklyInput, keep: KeepState) {
  const lines = buildInputMarkdown(input)
    .replace(
      `# ${PERIOD_LABEL} 플랫폼 인풋 요약`,
      `# ${PERIOD_LABEL} Student Memory (CSR 확정본)`,
    )
    .split('\n');
  const tracks = effectiveTracks(input);
  lines.push('');
  lines.push('## 7. CSR에서 킵한 항목');
  const mentors = keep.mentors.map(findMentor).filter((m) => m !== null);
  lines.push(`### 관심 멘토 (${mentors.length})`);
  if (mentors.length)
    mentors.forEach((m) => lines.push(`- [${m.source.label}] ${m.intro}`));
  else lines.push('- 없음');
  const labs = keep.labs.map(findLab).filter((item) => item !== null);
  lines.push(`### 추천 연구실 (${labs.length})`);
  if (labs.length)
    labs.forEach(({ lab, dept }) =>
      lines.push(
        `- ${dept.university} ${dept.department} · ${lab.name} — ${lab.summary} *(내부 초안 · 링크 검증 예정)*`,
      ),
    );
  else lines.push('- 없음');
  const topics = keep.topics.map(resolveTopic).filter((t) => t !== null);
  lines.push(`### 탐구 주제 후보 (${topics.length})`);
  if (topics.length)
    topics.forEach((t) =>
      lines.push(
        `- ${t.title} · \`${TOPIC_CONTEXT_LABELS[t.kind]}\` · [${t.story.source.label}]`,
      ),
    );
  else lines.push('- 없음');
  lines.push('');
  lines.push('## 8. Temp 초안 (후속 주차에서 이어서 다뤄요)');
  const club = keep.club.plan;
  lines.push(
    `- 동아리 초안: ${club ? `${CLUB_PLAN_META[club].title}${keep.club.reason.trim() ? ` — ${keep.club.reason.trim()}` : ''}` : '(미선택)'} → 3월 1주차`,
  );
  lines.push(
    `- 선택과목 초안: ${tracks.map((id) => `${TRACKS[id].name}(${SUBJECT_TABLE[id].career.join('·')})`).join(' / ') || '(미정)'} → 2월 2주차·5월 3주차`,
  );
  const task = findTask(keep.firstTask.taskId);
  lines.push(
    `- 첫 탐구 과제: ${task ? `${task.title}${keep.firstTask.connection.trim() ? ` — ${keep.firstTask.connection.trim()}` : ''}` : '(미선택)'} → 2월 3주차`,
  );
  return lines.join('\n');
}

export function stringifyMemory(memory: Record<string, unknown>) {
  return JSON.stringify(memory, null, 2);
}

/** 확정본 비교용: 생성 시각을 제외한 내용이 같은지 판단한다. */
export function memoryFingerprint(json: string) {
  try {
    const parsed = JSON.parse(json) as Record<string, unknown>;
    delete parsed.generated_at;
    return JSON.stringify(parsed);
  } catch {
    return json;
  }
}
