'use client';

import { ExternalLink } from 'lucide-react';
import { type ReactNode, useState } from 'react';

import { cn } from '@/lib/utils';

import { findCard, MISCONCEPTIONS } from '../../_lib/cards';
import { AFFORD_GROUP_OF, AFFORD_ITEMS } from '../../_lib/content';
import {
  findMentor,
  MENTOR_STORIES,
  type MentorStory,
  NURSING_DRAFT_NOTE,
  SKY_DEEP_DIVE,
  topicId,
  UNIVERSITY_HOME,
} from '../../_lib/csr-content';
import { choiceLabel, transitionBetween } from '../../_lib/logic';
import {
  CLUSTERS,
  clusterTrack,
  SCHOOL_SUBJECTS,
  TRACKS,
} from '../../_lib/taxonomy';
import type {
  ClusterId,
  MajorChoice,
  SchoolSubject,
  WeeklyInput,
} from '../../_lib/types';
import { SourceBadge, TransitionNote } from '../ui';

import {
  type CsrProps,
  KeepButton,
  PartHeader,
  SubHeader,
  toggleKeepList,
} from './shared';

const CLUSTER_SUBJECTS: Record<ClusterId, SchoolSubject[]> = {
  1: ['korean', 'english'],
  2: ['social', 'korean'],
  3: ['math', 'social'],
  4: ['math'],
  5: ['math', 'science'],
  6: ['science', 'math'],
  7: ['science', 'english'],
};

function FitAnalysis({
  input,
  clusterId,
}: {
  input: WeeklyInput;
  clusterId: ClusterId;
}) {
  const fits: string[] = [];
  const cautions: string[] = [];
  const picks = input.step2.picks
    .map(findCard)
    .filter((card) => card?.clusterId === clusterId);
  if (picks.length)
    fits.push(
      `선배 카드 중 ${picks.length}장(${picks.map((card) => `"${card!.title}"`).join(', ')})을 궁금해했어요.`,
    );
  if (findCard(input.step2.favorite)?.clusterId === clusterId)
    fits.push('가장 꽂힌 ⭐ 최애 카드가 바로 이 학과군이에요.');
  const related = CLUSTER_SUBJECTS[clusterId];
  const strong = input.step3.strengths.filter((s) => related.includes(s));
  const weak = input.step3.burdens.filter((s) => related.includes(s));
  if (strong.length)
    fits.push(
      `이 학과군에서 중요한 ${strong.map((s) => SCHOOL_SUBJECTS[s]).join('·')} 과목이 강점이에요.`,
    );
  if (weak.length)
    cautions.push(
      `${weak.map((s) => SCHOOL_SUBJECTS[s]).join('·')}이(가) 부담 과목이에요. 이 학과군에서 자주 쓰이니 1학기부터 기초를 다져요.`,
    );
  const group = AFFORD_GROUP_OF[clusterId];
  AFFORD_ITEMS[group].items.forEach((item) => {
    const value = input.step3.affordability[item.id];
    if (value === 'ok') fits.push(`'${item.label}'도 해볼 만하다고 답했어요.`);
    if (value === 'avoid')
      cautions.push(
        `'${item.label}'을(를) 많이 피하고 싶다고 했어요. 이 학과군 트랙의 핵심이라 대안 전략이 필요해요.`,
      );
  });
  MISCONCEPTIONS.filter(
    (card) =>
      card.clusterId === clusterId &&
      input.step3.reactions[card.id] === 'worried',
  ).forEach((card) =>
    cautions.push(
      `선배의 현실 이야기 "${card.truth}"에 조금 고민된다고 답했어요.`,
    ),
  );

  return (
    <div className="grid gap-3 md:grid-cols-2">
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 dark:border-emerald-900 dark:bg-emerald-950/40 break-inside-avoid">
        <p className="font-bold">✅ 나와 잘 맞는 점</p>
        <ul className="mt-2 space-y-1.5 text-sm leading-6">
          {fits.length ? (
            fits.map((text) => <li key={text}>· {text}</li>)
          ) : (
            <li className="text-muted-foreground">
              아직 이 학과군과 연결된 응답이 적어요. 아래 선배 이야기로 탐색해
              봐요.
            </li>
          )}
        </ul>
      </div>
      <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 dark:border-amber-900 dark:bg-amber-950/40 break-inside-avoid">
        <p className="font-bold">⚠️ 미리 챙길 점</p>
        <ul className="mt-2 space-y-1.5 text-sm leading-6">
          {cautions.length ? (
            cautions.map((text) => <li key={text}>· {text}</li>)
          ) : (
            <li className="text-muted-foreground">
              특별히 걸리는 응답은 없었어요. 지금 방향 그대로 깊이를 쌓아요.
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}

function SkyDeepDive({
  clusterId,
  keep,
  setKeep,
}: { clusterId: ClusterId } & Pick<CsrProps, 'keep' | 'setKeep'>) {
  return (
    <div className="grid gap-3 lg:grid-cols-3">
      {SKY_DEEP_DIVE[clusterId].map((dept) => (
        <article
          key={dept.university}
          className="flex flex-col gap-3 rounded-2xl border bg-card p-4 break-inside-avoid"
        >
          <div>
            <p className="text-xs font-black tracking-wide text-muted-foreground">
              {dept.university}
            </p>
            <p className="text-lg font-bold">{dept.department}</p>
          </div>
          <div className="flex flex-wrap gap-1">
            {dept.fields.map((field) => (
              <span
                key={field}
                className="rounded-md bg-muted px-2 py-0.5 text-xs"
              >
                #{field}
              </span>
            ))}
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-muted-foreground">
              대표 전공 수업
            </p>
            <ol className="list-decimal space-y-0.5 pl-5 text-sm">
              {dept.courses.map((course) => (
                <li key={course}>{course}</li>
              ))}
            </ol>
            <SourceBadge source={dept.courseSource} />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground">
              추천 연구실 유형{' '}
              <span className="rounded border border-dashed border-amber-400 px-1 text-[10px] text-amber-700 dark:text-amber-300">
                내부 초안 · 링크 검증 예정
              </span>
            </p>
            {dept.labs.map((lab) => (
              <div
                key={lab.id}
                className="space-y-1.5 rounded-xl border bg-background p-3"
              >
                <p className="text-sm font-semibold">{lab.name}</p>
                <p className="text-[13px] leading-5 text-muted-foreground">
                  {lab.summary}
                </p>
                <p className="text-[12px] leading-5">👉 {lab.reason}</p>
                <p className="text-[11px] text-muted-foreground">
                  교수·연구실명 확인 예정
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <KeepButton
                    kept={keep.labs.includes(lab.id)}
                    label="연구실 킵하기"
                    onToggle={() =>
                      setKeep((prev) => ({
                        ...prev,
                        labs: toggleKeepList(prev.labs, lab.id),
                      }))
                    }
                  />
                  <a
                    href={UNIVERSITY_HOME[dept.university]}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    referrerPolicy="no-referrer"
                    className="inline-flex items-center gap-1 text-[11px] text-muted-foreground underline underline-offset-2 print:hidden"
                  >
                    대학 홈페이지
                    <ExternalLink className="size-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}

function Bubble({
  question,
  children,
  side = 'left',
}: {
  question: string;
  children: ReactNode;
  side?: 'left' | 'right';
}) {
  return (
    <div className="space-y-1.5 break-inside-avoid">
      <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-brand px-3.5 py-2 text-sm font-semibold text-brand-foreground">
        Q. {question}
      </p>
      <div
        className={cn(
          'w-fit max-w-[92%] rounded-2xl rounded-bl-sm border bg-card px-3.5 py-2.5 text-sm leading-6',
          side === 'right' && 'ml-auto',
        )}
      >
        {children}
      </div>
    </div>
  );
}

function MentorQa({
  story,
  keep,
  setKeep,
}: { story: MentorStory } & Pick<CsrProps, 'keep' | 'setKeep'>) {
  const toggleTopic = (kind: 'project' | 'trend') =>
    setKeep((prev) => ({
      ...prev,
      topics: toggleKeepList(prev.topics, topicId(story.id, kind)),
    }));
  const pending = (
    <span className="text-muted-foreground">
      아직 이 질문에 대한 멘토 인터뷰는 수집 전이에요.{' '}
      <span className="rounded border border-dashed border-amber-400 px-1 text-[11px] text-amber-700 dark:text-amber-300">
        인터뷰 보강 예정
      </span>
    </span>
  );
  return (
    <div className="space-y-3">
      <Bubble question="고등학교 3년, 진로는 어떻게 바뀌어 왔나요?">
        {story.journey ?? pending}
      </Bubble>
      <Bubble question="이 학과, 실제로 와 보니 오해와 진실은?">
        {story.misconception ?? pending}
      </Bubble>
      <Bubble question="대학에서 인상 깊었던 과제·프로젝트는?">
        <p>{story.project}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2 border-t pt-2">
          <span className="text-[12px] text-muted-foreground">
            💡 탐구 주제 후보:{' '}
            <strong className="text-foreground">{story.projectTopic}</strong>
          </span>
          <KeepButton
            kept={keep.topics.includes(topicId(story.id, 'project'))}
            label="이 과제로 탐구 주제 후보 킵하기"
            onToggle={() => toggleTopic('project')}
          />
        </div>
      </Bubble>
      <Bubble question="요즘 학과에서 중요해진 문제·변화는?">
        <p>{story.trend}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2 border-t pt-2">
          <span className="text-[12px] text-muted-foreground">
            💡 탐구 주제 후보:{' '}
            <strong className="text-foreground">{story.trendTopic}</strong>
          </span>
          <KeepButton
            kept={keep.topics.includes(topicId(story.id, 'trend'))}
            label="이 트렌드로 탐구 주제 후보 킵하기"
            onToggle={() => toggleTopic('trend')}
          />
        </div>
      </Bubble>
      <div className="flex justify-end">
        <SourceBadge source={story.source} />
      </div>
    </div>
  );
}

function MentorStories({
  clusterId,
  keep,
  setKeep,
}: { clusterId: ClusterId } & Pick<CsrProps, 'keep' | 'setKeep'>) {
  const stories = MENTOR_STORIES.filter(
    (story) => story.clusterId === clusterId,
  );
  const [selectedId, setSelectedId] = useState(stories[0]?.id ?? '');
  const selected = findMentor(selectedId) ?? stories[0];

  return (
    <div className="space-y-4">
      <div className="grid gap-2 md:grid-cols-3">
        {stories.map((story) => (
          <div
            key={story.id}
            className={cn(
              'flex flex-col gap-2 rounded-2xl border bg-card p-3.5 transition-colors break-inside-avoid',
              selected?.id === story.id && 'border-2 border-brand-foreground',
              story.draft && 'border-dashed',
            )}
          >
            <button
              type="button"
              onClick={() => setSelectedId(story.id)}
              aria-pressed={selected?.id === story.id}
              className="space-y-1.5 text-left"
            >
              <span className="flex items-center gap-2">
                <span
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand text-lg"
                  aria-hidden="true"
                >
                  {story.draft ? '📝' : '🎓'}
                </span>
                <SourceBadge source={story.source} />
              </span>
              <span className="block text-[13px] leading-5">{story.intro}</span>
            </button>
            <div className="mt-auto flex flex-wrap items-center gap-2">
              <KeepButton
                kept={keep.mentors.includes(story.id)}
                label="관심 멘토 킵하기"
                disabled={story.draft}
                disabledLabel="멘토 보강 후 킵 가능"
                onToggle={() =>
                  setKeep((prev) => ({
                    ...prev,
                    mentors: toggleKeepList(prev.mentors, story.id),
                  }))
                }
              />
              <span className="text-[11px] text-muted-foreground print:hidden">
                {selected?.id === story.id
                  ? '▼ 아래에서 이야기 보는 중'
                  : '눌러서 이야기 보기'}
              </span>
            </div>
          </div>
        ))}
      </div>
      <p className="text-[12px] text-muted-foreground print:hidden">
        💌 마이페이지에서 관심 멘토로 지정해 두고, 앞으로의 주차들에서 더 많은
        이야기를 함께해 보세요!
      </p>
      {clusterId === 7 ? (
        <p className="rounded-xl border border-dashed border-amber-400 px-3 py-2 text-[13px] text-amber-800 dark:text-amber-200">
          {NURSING_DRAFT_NOTE}
        </p>
      ) : null}
      {stories.map((story) => (
        <div
          key={story.id}
          className={cn(
            'rounded-2xl bg-muted/40 p-4',
            story.id !== selected?.id && 'hidden print:block',
          )}
        >
          <MentorQa story={story} keep={keep} setKeep={setKeep} />
        </div>
      ))}
    </div>
  );
}

function ClusterSection({
  input,
  keep,
  setKeep,
  clusterId,
  heading,
}: CsrProps & { clusterId: ClusterId; heading: ReactNode }) {
  const cluster = CLUSTERS[clusterId];
  return (
    <div className="space-y-6 rounded-3xl border-2 p-4 sm:p-6">
      <div className="space-y-1">
        {heading}
        <p className="text-sm text-muted-foreground">
          {cluster.emoji} {cluster.name} · {TRACKS[cluster.track].name} 트랙
        </p>
      </div>
      <div className="space-y-3">
        <SubHeader label="[1]" title="희망 학과 알아보기" />
        <div className="rounded-2xl bg-muted/50 p-4 text-sm leading-6">
          <p className="font-medium">{cluster.description}</p>
          <p className="mt-1 text-muted-foreground">
            대표 학과: {cluster.majors}
          </p>
        </div>
        <FitAnalysis input={input} clusterId={clusterId} />
      </div>
      <div className="space-y-3">
        <SubHeader label="[2]" title="SKY 학과 딥다이브" />
        <SkyDeepDive clusterId={clusterId} keep={keep} setKeep={setKeep} />
      </div>
      <div className="space-y-3">
        <SubHeader label="[3]" title="SKY 멘토의 생생 이야기" />
        <MentorStories clusterId={clusterId} keep={keep} setKeep={setKeep} />
      </div>
    </div>
  );
}

function ChoiceHeading({
  rank,
  choice,
}: {
  rank: string;
  choice: MajorChoice;
}) {
  return (
    <h3 className="text-xl font-black">
      <span className="mr-2 rounded-md bg-brand px-2 py-0.5 text-sm text-brand-foreground">
        {rank}
      </span>
      {choiceLabel(choice)}
    </h3>
  );
}

export function Part2DeepDive(props: CsrProps) {
  const [first, second] = props.input.step5.choices;
  if (!first) return null;
  const unified = !second || second.clusterId === first.clusterId;

  return (
    <section className="space-y-6">
      <PartHeader
        id="part2"
        part="PART 2"
        title="희망 학과 딥다이브"
        description={
          unified
            ? '1·2순위가 같은 학과군이라 하나로 합쳐 깊게 살펴봐요.'
            : '1·2순위가 다른 학과군이라 각각 따로 살펴봐요.'
        }
      />
      {second ? (
        <TransitionNote
          transition={transitionBetween(first, second)}
          title={
            <span>
              1순위 {choiceLabel(first)} ↔ 2순위 {choiceLabel(second)}
            </span>
          }
        />
      ) : null}
      {unified ? (
        <ClusterSection
          {...props}
          clusterId={first.clusterId}
          heading={
            <div className="space-y-1">
              <ChoiceHeading rank="1순위" choice={first} />
              {second ? (
                <p className="text-sm font-semibold text-muted-foreground">
                  + 2순위 {choiceLabel(second)} 통합
                </p>
              ) : null}
            </div>
          }
        />
      ) : (
        <>
          <ClusterSection
            {...props}
            clusterId={first.clusterId}
            heading={<ChoiceHeading rank="1순위" choice={first} />}
          />
          <ClusterSection
            {...props}
            clusterId={second.clusterId}
            heading={<ChoiceHeading rank="2순위" choice={second} />}
          />
        </>
      )}
      <p className="text-[12px] text-muted-foreground">
        ※ 트랙: 1순위 {TRACKS[clusterTrack(first.clusterId)].name}
        {second
          ? ` · 2순위 ${TRACKS[clusterTrack(second.clusterId)].name}`
          : ''}
        . SKY 학과·연구실 정보는 내부 초안이며, 멘토 인용은 5주차 멘토 응답을
        마스킹 출처와 함께 요약한 것이에요.
      </p>
    </section>
  );
}
