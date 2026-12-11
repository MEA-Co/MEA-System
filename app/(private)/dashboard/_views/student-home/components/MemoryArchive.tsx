'use client';

import {
  BookOpen,
  FileText,
  FlaskConical,
  GraduationCap,
  Route,
  Sparkles,
} from 'lucide-react';
import { type ReactNode, useState } from 'react';

import {
  OutputPreview,
  SourceBadge,
  TransitionBadge,
} from '@/app/(private)/dashboard/_views/student-home/feb-w1/_components/ui';
import { useWeeklyTools } from '@/app/(private)/dashboard/_views/student-home/feb-w1/_components/useWeeklyTools';
import {
  CONFIDENCE_TYPES,
  EXPERIENCE_TYPES,
  TIMING_OPTIONS,
} from '@/app/(private)/dashboard/_views/student-home/feb-w1/_lib/content';
import {
  CLUB_PLAN_META,
  findLab,
  findMentor,
  findTask,
  resolveTopic,
  SUBJECT_TABLE,
  TOPIC_CONTEXT_LABELS,
} from '@/app/(private)/dashboard/_views/student-home/feb-w1/_lib/csr-content';
import {
  choiceLabel,
  effectiveConfidenceType,
  effectiveTracks,
  isInputComplete,
  transitionBetween,
} from '@/app/(private)/dashboard/_views/student-home/feb-w1/_lib/logic';
import {
  useWeeklyMode,
  useWeeklyNavigation,
} from '@/app/(private)/dashboard/_views/student-home/feb-w1/_lib/mode';
import {
  buildInputMarkdown,
  buildMemoryJson,
  stringifyMemory,
} from '@/app/(private)/dashboard/_views/student-home/feb-w1/_lib/output';
import type { WeeklyStatus } from '@/app/(private)/dashboard/_views/student-home/feb-w1/_lib/progress';
import { CLUSTERS, TRACKS } from '@/app/(private)/dashboard/_views/student-home/feb-w1/_lib/taxonomy';
import type {
  KeepState,
  WeeklyInput,
} from '@/app/(private)/dashboard/_views/student-home/feb-w1/_lib/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { formatKoreanDateTime } from '@/lib/date-time';
import { cn } from '@/lib/utils';

function Section({
  icon,
  title,
  description,
  children,
  className,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card size="sm" className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <span className="text-muted-foreground [&_svg]:size-4">{icon}</span>
          {title}
        </CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent className="space-y-3">{children}</CardContent>
    </Card>
  );
}

function EmptyLine({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-lg border border-dashed px-3 py-3 text-[13px] leading-5 text-muted-foreground">
      {children}
    </p>
  );
}

const SECTIONS = [
  { icon: <Route />, title: '나의 과목 트랙 & 학과 흐름' },
  { icon: <FlaskConical />, title: '쌓인 탐구 주제 후보' },
  { icon: <GraduationCap />, title: '관심 멘토 & 추천 연구실' },
  { icon: <BookOpen />, title: '1학기 준비 초안' },
  { icon: <FileText />, title: '누적 문서 기록' },
];

function EmptyArchive() {
  const { openInput } = useWeeklyNavigation();
  const { staff } = useWeeklyMode();
  const tools = useWeeklyTools();
  return (
    <div className="space-y-4">
      <Card variant="accent">
        <CardHeader variant="emphasis">
          <CardDescription>내 누적 기록</CardDescription>
          <CardTitle className="text-xl break-keep">
            첫 미션을 시작하면 내 기록이 이곳에 쌓여요
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="leading-6 text-muted-foreground">
            시기마다 메아가 안내하는 할 일을 하나씩 해 나가면, 과목 트랙·학과
            흐름·탐구 주제·관심 멘토가 이곳에 차곡차곡 모여요.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={openInput}>
              미션 바로 시작하기
            </Button>
            {staff ? (
              <Button
                variant="highlight"
                onClick={() => tools.fillSample({ confirm: false })}
              >
                <Sparkles />
                샘플 채우기
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>
      <div className="grid gap-3 md:grid-cols-2">
        {SECTIONS.map((section) => (
          <Section
            key={section.title}
            icon={section.icon}
            title={section.title}
          >
            <EmptyLine>아직 비어 있어요.</EmptyLine>
          </Section>
        ))}
      </div>
    </div>
  );
}

function TrackFlow({ input }: { input: WeeklyInput }) {
  const tracks = effectiveTracks(input);
  const type = CONFIDENCE_TYPES[effectiveConfidenceType(input)];
  const timing = input.step0.timing ? TIMING_OPTIONS[input.step0.timing] : null;
  const [first] = input.step5.choices;
  return (
    <ol className="relative space-y-4 border-l-2 border-brand-foreground/30 pl-5">
      <li className="relative">
        <span
          aria-hidden="true"
          className="absolute top-1 -left-[27px] size-3 rounded-full border-2 border-brand-foreground bg-brand"
        />
        <p className="text-xs font-semibold text-muted-foreground">
          첫 기록
          {input.updatedAt ? ` · ${formatKoreanDateTime(input.updatedAt)}` : ''}
        </p>
        <div className="mt-2 space-y-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-sm text-muted-foreground">잠정 트랙</span>
            {tracks.length ? (
              tracks.map((id) => (
                <Badge key={id} variant="highlight">
                  {TRACKS[id].name}
                </Badge>
              ))
            ) : (
              <span className="text-sm">아직 정하지 않았어요</span>
            )}
          </div>
          <p className="text-sm">
            <span className="text-muted-foreground">학교 과목 선택 마감 </span>
            <strong>{timing ? timing.deadline : '아직 몰라요'}</strong>
          </p>
          <ul className="space-y-1.5">
            {input.step5.choices.map((choice, index) =>
              choice ? (
                <li
                  key={index}
                  className="flex flex-wrap items-center gap-2 text-sm"
                >
                  <Badge variant={index === 0 ? 'default' : 'outline'}>
                    {index + 1}순위
                  </Badge>
                  <span className="font-semibold">{choiceLabel(choice)}</span>
                  <span className="text-xs text-muted-foreground">
                    {CLUSTERS[choice.clusterId].name}
                  </span>
                  {index > 0 && first ? (
                    <TransitionBadge
                      color={transitionBetween(first, choice).color}
                    />
                  ) : null}
                </li>
              ) : null,
            )}
            {!first ? (
              <li className="text-sm text-muted-foreground">
                아직 1순위를 정하지 않았어요.
              </li>
            ) : null}
          </ul>
          <p className="text-sm">
            <span className="text-muted-foreground">진로 확신 유형 </span>
            <strong>
              {type.emoji} {type.name}
            </strong>
          </p>
        </div>
      </li>
      <li className="relative text-muted-foreground">
        <span
          aria-hidden="true"
          className="absolute top-1 -left-[25px] size-2 rounded-full bg-muted-foreground/40"
        />
        <p className="text-xs">다음 시기의 기록이 이어서 쌓일 자리예요</p>
      </li>
    </ol>
  );
}

function DocumentRow({
  title,
  meta,
  markdown,
  json,
}: {
  title: string;
  meta: string;
  markdown: string;
  json?: string;
}) {
  const { staff } = useWeeklyMode();
  const [open, setOpen] = useState(false);
  return (
    <li className="space-y-2">
      <div className="flex flex-wrap items-center gap-2 rounded-lg border p-3">
        <FileText className="size-4 text-muted-foreground" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{title}</p>
          <p className="text-xs text-muted-foreground">{meta}</p>
        </div>
        <Button
          size="sm"
          variant={open ? 'secondary' : 'outline'}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? '접기' : '열람'}
        </Button>
      </div>
      {open ? (
        <OutputPreview
          markdown={markdown}
          json={json}
          title={title}
          internal={staff}
        />
      ) : null}
    </li>
  );
}

function FilledArchive({
  input,
  keep,
  status,
}: {
  input: WeeklyInput;
  keep: KeepState;
  status: WeeklyStatus;
}) {
  const { openReport } = useWeeklyNavigation();
  const reportOpen = status === 'report_ready' || status === 'done';
  const topics = keep.topics.map(resolveTopic).filter((t) => t !== null);
  const mentors = keep.mentors.map(findMentor).filter((m) => m !== null);
  const labs = keep.labs.map(findLab).filter((item) => item !== null);
  const task = findTask(keep.firstTask.taskId);
  const tracks = effectiveTracks(input);
  const main = input.step4.main;
  const keepHint = reportOpen ? (
    <>
      <Button
        onClick={openReport}
        variant="link"
        className="h-auto p-0 font-semibold underline underline-offset-2"
      >
        리포트
      </Button>
      에서 킵하면 여기에 쌓여요.
    </>
  ) : (
    '미션을 마치면 리포트에서 킵한 항목이 여기에 쌓여요.'
  );
  const complete = isInputComplete(input);

  return (
    <div className="grid items-start gap-3 lg:grid-cols-2">
      <Section
        icon={<Route />}
        title="나의 과목 트랙 & 학과 흐름"
        description="시기마다 정한 트랙과 학과가 시간 순서대로 쌓여요."
        className="lg:row-span-2"
      >
        <TrackFlow input={input} />
      </Section>

      <Section icon={<FlaskConical />} title="쌓인 탐구 주제 후보">
        {topics.length ? (
          <ul className="space-y-2">
            {topics.map((t) => (
              <li key={t.id} className="space-y-1 rounded-lg border p-3">
                <p className="font-medium break-keep">{t.title}</p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="subtle">{TOPIC_CONTEXT_LABELS[t.kind]}</Badge>
                  <SourceBadge source={t.story.source} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyLine>{keepHint}</EmptyLine>
        )}
        <div className="rounded-lg bg-muted/50 p-3 text-sm">
          <p className="text-xs font-semibold text-muted-foreground">
            첫 탐구 과제 초안 · 다음 미션에서 이어져요
          </p>
          {task ? (
            <p className="mt-1 font-medium">
              {task.title}
              {keep.firstTask.connection.trim()
                ? ` — ${keep.firstTask.connection.trim()}`
                : ''}
            </p>
          ) : (
            <p className="mt-1 text-muted-foreground">아직 고르지 않았어요.</p>
          )}
        </div>
      </Section>

      <Section icon={<GraduationCap />} title="관심 멘토 & 추천 연구실">
        {mentors.length || labs.length ? (
          <div className="space-y-3">
            {mentors.length ? (
              <ul className="space-y-1.5">
                {mentors.map((m) => (
                  <li key={m.id} className="space-y-1">
                    <SourceBadge source={m.source} />
                    <p className="text-[13px] leading-5 text-muted-foreground">
                      {m.intro}
                    </p>
                  </li>
                ))}
              </ul>
            ) : null}
            {labs.length ? (
              <ul className="space-y-1.5 border-t pt-3">
                {labs.map(({ lab, dept }) => (
                  <li key={lab.id} className="text-sm">
                    <span className="font-medium">
                      {dept.university} {dept.department}
                    </span>{' '}
                    · {lab.name}
                    <span className="block text-xs text-muted-foreground">
                      {lab.summary}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : (
          <EmptyLine>{keepHint}</EmptyLine>
        )}
      </Section>

      <Section
        icon={<BookOpen />}
        title="1학기 준비 초안"
        description="후속 시기에 이 초안을 이어서 다듬어요."
      >
        <dl className="space-y-2.5 text-sm">
          <div>
            <dt className="text-xs font-semibold text-muted-foreground">
              동아리 초안
            </dt>
            <dd className="mt-0.5">
              {keep.club.plan ? (
                <>
                  <span className="font-medium">
                    {CLUB_PLAN_META[keep.club.plan].title}
                  </span>
                  {keep.club.reason.trim()
                    ? ` — ${keep.club.reason.trim()}`
                    : ''}
                </>
              ) : (
                <span className="text-muted-foreground">
                  아직 고르지 않았어요.
                </span>
              )}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-muted-foreground">
              선택과목 초안
            </dt>
            <dd className="mt-0.5">
              {tracks.length ? (
                tracks.map((id) => (
                  <span key={id} className="block">
                    <span className="font-medium">{TRACKS[id].name}</span> —{' '}
                    {SUBJECT_TABLE[id].career.slice(0, 4).join(', ')}
                  </span>
                ))
              ) : (
                <span className="text-muted-foreground">
                  트랙을 정하면 채워져요.
                </span>
              )}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-muted-foreground">
              기억에 남는 경험
            </dt>
            <dd className="mt-0.5">
              {main.title.trim() ? (
                <>
                  <span className="font-medium">
                    {main.type ? `${EXPERIENCE_TYPES[main.type]} ` : ''}
                    {main.title.trim()}
                  </span>
                  {main.why.trim() ? (
                    <span className="block text-xs text-muted-foreground">
                      {main.why.trim()}
                    </span>
                  ) : null}
                </>
              ) : (
                <span className="text-muted-foreground">
                  아직 적지 않았어요.
                </span>
              )}
            </dd>
          </div>
        </dl>
      </Section>

      <Section
        icon={<FileText />}
        title="누적 문서 기록"
        description="활동을 마칠 때마다 정리된 문서가 한 장씩 쌓여요."
        className={cn('lg:col-span-2')}
      >
        {complete || keep.confirmed ? (
          <ul className="space-y-2">
            {keep.confirmed ? (
              <DocumentRow
                title="나의 진로 지도 (확정본)"
                meta={`확정 ${formatKoreanDateTime(keep.confirmed.at)}`}
                markdown={keep.confirmed.markdown}
                json={keep.confirmed.json}
              />
            ) : null}
            {complete ? (
              <DocumentRow
                title="첫 미션 · 내 답변 요약"
                meta={
                  input.updatedAt
                    ? `작성 ${formatKoreanDateTime(input.updatedAt)}`
                    : '작성 완료'
                }
                markdown={buildInputMarkdown(input)}
                json={stringifyMemory(buildMemoryJson(input, null))}
              />
            ) : null}
          </ul>
        ) : (
          <EmptyLine>
            첫 미션의 6단계를 모두 마치면 첫 번째 문서가 여기에 쌓여요.
          </EmptyLine>
        )}
      </Section>
    </div>
  );
}

export function MemoryArchive({
  input,
  keep,
  status,
}: {
  input: WeeklyInput;
  keep: KeepState;
  status: WeeklyStatus;
}) {
  if (status === 'not_started') return <EmptyArchive />;
  return <FilledArchive input={input} keep={keep} status={status} />;
}
