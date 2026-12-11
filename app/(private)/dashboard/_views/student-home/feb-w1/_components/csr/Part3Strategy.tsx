'use client';

import type { ReactNode } from 'react';

import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

import { CONFIDENCE_TYPES } from '../../_lib/content';
import {
  CASE3_EXAMPLES,
  CLUB_A_EXAMPLES,
  CLUB_B_EXAMPLES,
  CLUB_C_EXAMPLES,
  CLUB_PLAN_META,
  CLUSTER_KEYWORDS,
  FIRST_TASKS,
  ROADMAPS,
  SUBJECT_TABLE,
} from '../../_lib/csr-content';
import {
  choiceLabel,
  effectiveConfidenceType,
  effectiveTracks,
  transitionBetween,
} from '../../_lib/logic';
import {
  CLUSTERS,
  clusterTrack,
  TRACK_ORDER,
  TRACKS,
} from '../../_lib/taxonomy';
import type { ClubPlan, MajorChoice } from '../../_lib/types';
import { ChoiceChip, SourceBadge, TransitionBadge } from '../ui';

import { type CsrProps, NextWeekNote, PartHeader, SubHeader } from './shared';

function RoadmapSection({ input }: Pick<CsrProps, 'input'>) {
  const type = effectiveConfidenceType(input);
  const meta = CONFIDENCE_TYPES[type];
  const roadmap = ROADMAPS[type];
  return (
    <div className="space-y-3">
      <div className="rounded-2xl bg-brand/25 p-4">
        <p className="text-xs font-semibold text-muted-foreground">
          나의 진로 확신 유형
        </p>
        <p className="mt-1 text-lg font-black">
          {meta.emoji} {meta.name}
        </p>
        <p className="mt-1 text-sm leading-6">{roadmap.headline}</p>
      </div>
      <ol className="grid gap-2 md:grid-cols-3">
        {roadmap.grades.map((row) => (
          <li
            key={row.grade}
            className="rounded-2xl border bg-card p-4 break-inside-avoid"
          >
            <p className="text-sm font-black">{row.grade}</p>
            <p className="mt-1 text-sm leading-6">{row.decide}</p>
          </li>
        ))}
      </ol>
      <div className="rounded-2xl border bg-card p-4">
        <p className="text-sm font-bold">📌 장기 과제</p>
        <ul className="mt-2 space-y-2">
          {roadmap.longTasks.map((task) => (
            <li
              key={task.title}
              className="flex flex-wrap items-center gap-2 text-sm"
            >
              <span>· {task.title}</span>
              <span className="text-xs text-muted-foreground">
                ({task.when})
              </span>
              <span className="rounded-full border border-dashed px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                🔔 리마인드 예정
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function CaseCard({
  index,
  title,
  children,
  badge,
}: {
  index: number;
  title: string;
  children: ReactNode;
  badge?: ReactNode;
}) {
  return (
    <article className="space-y-2 rounded-2xl border bg-card p-4 break-inside-avoid">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-md bg-foreground px-2 py-0.5 text-xs font-bold text-background">
          Case {index}
        </span>
        <p className="font-bold">{title}</p>
        {badge ? <span className="ml-auto">{badge}</span> : null}
      </div>
      <div className="space-y-1.5 text-sm leading-6">{children}</div>
    </article>
  );
}

function ChangeCases({ input }: Pick<CsrProps, 'input'>) {
  const [first, second, third] = input.step5.choices;
  if (!first) return null;
  const firstName = choiceLabel(first);
  const example = CASE3_EXAMPLES[first.clusterId];
  const target: MajorChoice = third ?? { ...example, reason: '' };
  const t2 = second ? transitionBetween(first, second) : null;
  const t3 = transitionBetween(first, target);
  const keyword1 = CLUSTER_KEYWORDS[first.clusterId];
  const keyword2 = CLUSTER_KEYWORDS[target.clusterId];

  return (
    <div className="space-y-3">
      <CaseCard
        index={1}
        title={`현행 유지 — ${firstName}`}
        badge={<TransitionBadge color="green" />}
      >
        <p>
          잠정 트랙({TRACKS[clusterTrack(first.clusterId)].name})을 그대로
          확정하고, 탐구 주제를 학기마다 한 단계씩 심화해요. 가장 단단한 진로
          서사가 만들어지는 길이에요.
        </p>
      </CaseCard>
      <CaseCard
        index={2}
        title={
          second ? `2순위 ${choiceLabel(second)}(으)로 변경` : '2순위로 변경'
        }
        badge={t2 ? <TransitionBadge color={t2.color} /> : null}
      >
        {t2 ? (
          <>
            <p>{t2.detail}</p>
            {t2.notes.map((note) => (
              <p key={note} className="text-[13px] text-muted-foreground">
                · {note}
              </p>
            ))}
            {t2.color === 'red' ? (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-[13px] text-rose-800 dark:bg-rose-950 dark:text-rose-200">
                🚨 1·2순위 트랙이 달라요. 고1 과목 선택 전에 두 학과를 모두 품는
                과목 조합(복수 학과 병행 검토)을 컨설턴트와 꼭 점검해요.
              </p>
            ) : null}
          </>
        ) : (
          <p className="text-muted-foreground">
            2순위를 정하지 않았어요. 인풋에서 2순위를 추가하면 전환 판정을 보여
            드려요.
          </p>
        )}
      </CaseCard>
      <CaseCard
        index={3}
        title={`제3의 학과 — 예: ${choiceLabel(target)}`}
        badge={<TransitionBadge color={t3.color} />}
      >
        <p>
          만약 <strong>{firstName}</strong>에서{' '}
          <strong>{choiceLabel(target)}</strong>(으)로 바꾼다면, 두 학과의 교차
          키워드{' '}
          <strong>
            &lsquo;{keyword1} × {keyword2}&rsquo;
          </strong>
          로 지금까지의 탐구를 이어 갈 수 있어요.
        </p>
        <p className="rounded-xl bg-muted px-3 py-2 text-[13px]">
          📝 교차 탐구 예시: &ldquo;{firstName}에서 다룬 {keyword1}을(를){' '}
          {choiceLabel(target)}의 {keyword2} 관점으로 다시 보기&rdquo;
        </p>
        {t3.color === 'red' ? (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-[13px] text-rose-800 dark:bg-rose-950 dark:text-rose-200">
            ⚠️ 확장 이동이에요. 키워드 교집합 탐구만으로 과목 요건을 대체할 수
            없어요. {CLUSTERS[target.clusterId].name}에 필요한 심화 과목을 고1
            과목 선택 전에 확인해요.
          </p>
        ) : (
          <p className="text-[13px] text-muted-foreground">{t3.detail}</p>
        )}
        {!third ? (
          <p className="text-[12px] text-muted-foreground">
            ※ 3순위를 입력하지 않아 MEA 예시 학과로 보여 드렸어요.
          </p>
        ) : null}
      </CaseCard>
    </div>
  );
}

function ClubPlans({ input, keep, setKeep }: CsrProps) {
  const first = input.step5.choices[0];
  if (!first) return null;
  const examples: Record<ClubPlan, string[]> = {
    A: CLUB_A_EXAMPLES,
    B: CLUB_B_EXAMPLES[clusterTrack(first.clusterId)],
    C: CLUB_C_EXAMPLES[first.clusterId],
  };
  return (
    <div className="space-y-3">
      <div className="grid gap-2 md:grid-cols-3">
        {(Object.keys(CLUB_PLAN_META) as ClubPlan[]).map((plan) => {
          const selected = keep.club.plan === plan;
          return (
            <button
              key={plan}
              type="button"
              aria-pressed={selected}
              onClick={() =>
                setKeep((prev) => ({
                  ...prev,
                  club: { ...prev.club, plan: selected ? null : plan },
                }))
              }
              className={cn(
                'flex flex-col gap-2 rounded-2xl border bg-card p-4 text-left transition-colors break-inside-avoid',
                selected
                  ? 'border-2 border-brand-foreground bg-brand/20'
                  : 'hover:bg-muted/60',
              )}
            >
              <span className="font-bold">{CLUB_PLAN_META[plan].title}</span>
              <span className="text-[13px] leading-5 text-muted-foreground">
                {CLUB_PLAN_META[plan].description}
              </span>
              <span className="flex flex-wrap gap-1">
                {examples[plan].map((club) => (
                  <span
                    key={club}
                    className="rounded-md bg-muted px-1.5 py-0.5 text-[11px]"
                  >
                    {club}
                  </span>
                ))}
              </span>
              {selected ? (
                <span className="text-xs font-bold">✓ 마음에 드는 안</span>
              ) : null}
            </button>
          );
        })}
      </div>
      {keep.club.plan ? (
        <Input
          value={keep.club.reason}
          maxLength={100}
          placeholder="(선택) 이 안이 마음에 드는 이유 한 줄"
          aria-label="동아리 안 선택 이유"
          onChange={(event) =>
            setKeep((prev) => ({
              ...prev,
              club: { ...prev.club, reason: event.target.value },
            }))
          }
        />
      ) : null}
      <NextWeekNote>3월 1주차 CSR에서 더 깊게 다루어요!</NextWeekNote>
    </div>
  );
}

function SubjectTable({ input }: Pick<CsrProps, 'input'>) {
  const [first, second] = input.step5.choices;
  const highlighted = new Set(effectiveTracks(input));
  if (first) highlighted.add(clusterTrack(first.clusterId));
  const firstTrack = first ? clusterTrack(first.clusterId) : null;
  const secondTrack = second ? clusterTrack(second.clusterId) : null;

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-2xl border">
        <table className="w-full min-w-[640px] border-collapse text-[13px]">
          <thead>
            <tr className="bg-muted">
              <th className="border-b px-3 py-2 text-left">트랙</th>
              <th className="border-b px-3 py-2 text-left">일반 선택</th>
              <th className="border-b px-3 py-2 text-left">진로 선택</th>
              <th className="border-b px-3 py-2 text-left">융합 선택</th>
            </tr>
          </thead>
          <tbody>
            {TRACK_ORDER.map((id) => (
              <tr
                key={id}
                className={cn(
                  'align-top',
                  highlighted.has(id) && 'bg-brand/20 font-medium',
                )}
              >
                <td className="border-b px-3 py-2 font-bold whitespace-nowrap">
                  {TRACKS[id].name}
                  {firstTrack === id ? (
                    <span className="ml-1 rounded bg-brand-foreground px-1 text-[10px] text-brand">
                      1순위
                    </span>
                  ) : null}
                  {secondTrack === id && secondTrack !== firstTrack ? (
                    <span className="ml-1 rounded border border-brand-foreground px-1 text-[10px]">
                      2순위
                    </span>
                  ) : null}
                </td>
                <td className="border-b px-3 py-2">
                  {SUBJECT_TABLE[id].general.join(', ')}
                </td>
                <td className="border-b px-3 py-2">
                  {SUBJECT_TABLE[id].career.join(', ')}
                </td>
                <td className="border-b px-3 py-2">
                  {SUBJECT_TABLE[id].fusion.join(', ')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="space-y-1.5 rounded-2xl bg-muted/50 p-4 text-sm leading-6">
        {firstTrack && first ? (
          <p>
            · 1순위 <strong>{choiceLabel(first)}</strong>은(는){' '}
            {TRACKS[firstTrack].name} 트랙의 진로 선택 과목(
            {SUBJECT_TABLE[firstTrack].career.slice(0, 3).join('·')})을 중심으로
            준비해요. {SUBJECT_TABLE[firstTrack].note}
          </p>
        ) : null}
        {secondTrack && second ? (
          secondTrack === firstTrack ? (
            <p>
              · 2순위 <strong>{choiceLabel(second)}</strong>도 같은 트랙이라
              과목 조합을 그대로 공유할 수 있어요.
            </p>
          ) : (
            <p>
              · 2순위 <strong>{choiceLabel(second)}</strong>은(는){' '}
              {TRACKS[secondTrack].name} 트랙이에요. 두 트랙을 함께 대비하려면
              겹치는 과목(
              {SUBJECT_TABLE[secondTrack].general
                .filter(
                  (s) =>
                    firstTrack && SUBJECT_TABLE[firstTrack].general.includes(s),
                )
                .join('·') || '공통 과목 없음'}
              )부터 챙기고, 복수 학과 병행 기준으로 컨설턴트와 조합을 점검해요.
            </p>
          )
        ) : null}
        <p className="text-[12px] text-muted-foreground">
          ※ MEA 내부 상담 기준 초안(MEA Core 정책 기반)이며 대학의 공식
          필수·권장 과목을 뜻하지 않아요. 학교 개설 과목에 따라 달라질 수
          있어요.
        </p>
      </div>
      <NextWeekNote>
        2월 2주차, 5월 3주차 CSR에서 더 깊게 다루어요!
      </NextWeekNote>
    </div>
  );
}

function FirstTaskPicker({ input, keep, setKeep }: CsrProps) {
  const first = input.step5.choices[0];
  if (!first) return null;
  const tasks = FIRST_TASKS.filter(
    (task) => task.clusterId === first.clusterId,
  );
  return (
    <div className="space-y-3">
      <div className="grid gap-2 md:grid-cols-3">
        {tasks.map((task) => {
          const selected = keep.firstTask.taskId === task.id;
          return (
            <div
              key={task.id}
              className={cn(
                'flex flex-col gap-2 rounded-2xl border bg-card p-4 break-inside-avoid',
                selected && 'border-2 border-brand-foreground bg-brand/20',
              )}
            >
              <p className="font-bold">{task.title}</p>
              <p className="text-[13px] leading-5 text-muted-foreground">
                {task.description}
              </p>
              <SourceBadge source={task.source} />
              <ChoiceChip
                selected={selected}
                className="mt-auto min-h-8 py-1 text-xs print:hidden"
                onClick={() =>
                  setKeep((prev) => ({
                    ...prev,
                    firstTask: {
                      ...prev.firstTask,
                      taskId: selected ? null : task.id,
                    },
                  }))
                }
              >
                {selected ? '이 과제로 할래요' : '이 과제 고르기'}
              </ChoiceChip>
            </div>
          );
        })}
      </div>
      {keep.firstTask.taskId ? (
        <Input
          value={keep.firstTask.connection}
          maxLength={120}
          placeholder="한 줄 업그레이드 — 내 관심사와 어떻게 연결할까요?"
          aria-label="첫 탐구 과제와 내 관심사 연결"
          onChange={(event) =>
            setKeep((prev) => ({
              ...prev,
              firstTask: { ...prev.firstTask, connection: event.target.value },
            }))
          }
        />
      ) : null}
      <NextWeekNote>2월 3주차 CSR에서 더 깊게 다루어요!</NextWeekNote>
    </div>
  );
}

export function Part3Strategy(props: CsrProps) {
  return (
    <section className="space-y-8">
      <PartHeader
        id="part3"
        part="PART 3"
        title="나만의 초개인화 진로 전략 설계"
        description="확신 유형과 1·2·3순위를 바탕으로 3년 로드맵과 1학년 1학기 할 일을 정리했어요."
      />
      <div className="space-y-4">
        <SubHeader label="[1]" title="1~3학년 진로 로드맵 전략과 대응" />
        <RoadmapSection input={props.input} />
        <p className="pt-2 font-bold">
          🔀 진로가 바뀐다면? — 변경 예상안 대응 전략
        </p>
        <ChangeCases input={props.input} />
      </div>
      <div className="space-y-6">
        <SubHeader label="[2]" title="1학년 1학기 로드맵" />
        <div className="space-y-3">
          <p className="font-bold">
            🎪 동아리 선택 — 마음에 드는 안을 골라 보세요 (선택)
          </p>
          <ClubPlans {...props} />
        </div>
        <div className="space-y-3">
          <p className="font-bold">📚 선택과목 — 트랙별 한눈에 보기</p>
          <SubjectTable input={props.input} />
        </div>
        <div className="space-y-3">
          <p className="font-bold">
            🔬 멘토가 제안하는 첫 탐구 과제 — 1개 고르기
          </p>
          <FirstTaskPicker {...props} />
        </div>
      </div>
    </section>
  );
}
