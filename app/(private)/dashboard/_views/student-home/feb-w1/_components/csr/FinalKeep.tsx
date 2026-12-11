'use client';

import { CheckCircle2, X } from 'lucide-react';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { formatKoreanDateTime } from '@/lib/date-time';

import { CONFIDENCE_TYPES } from '../../_lib/content';
import {
  CLUB_PLAN_META,
  findLab,
  findMentor,
  findTask,
  resolveTopic,
  SUBJECT_TABLE,
  TOPIC_CONTEXT_LABELS,
} from '../../_lib/csr-content';
import {
  choiceLabel,
  effectiveConfidenceType,
  effectiveTracks,
} from '../../_lib/logic';
import { useWeeklyMode } from '../../_lib/mode';
import {
  buildFinalMarkdown,
  buildMemoryJson,
  memoryFingerprint,
  stringifyMemory,
} from '../../_lib/output';
import { CLUSTERS, TRACKS } from '../../_lib/taxonomy';
import { OutputPreview } from '../ui';

import { type CsrProps, PartHeader } from './shared';

function KeepGroup({
  title,
  count,
  empty,
  children,
}: {
  title: string;
  count: number;
  empty: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2 rounded-2xl border bg-card p-4 break-inside-avoid">
      <p className="font-bold">
        {title}{' '}
        <span className="text-muted-foreground tabular-nums">({count})</span>
      </p>
      {count ? (
        <ul className="space-y-1.5">{children}</ul>
      ) : (
        <p className="text-[13px] text-muted-foreground">{empty}</p>
      )}
    </div>
  );
}

function RemoveButton({
  onClick,
  label,
}: {
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-label={`${label} 킵 해제`}
      onClick={onClick}
      className="ml-auto shrink-0 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground print:hidden"
    >
      <X className="size-3.5" aria-hidden="true" />
    </button>
  );
}

export function FinalKeep({ input, keep, setKeep }: CsrProps) {
  const { staff } = useWeeklyMode();
  const tracks = effectiveTracks(input);
  const type = CONFIDENCE_TYPES[effectiveConfidenceType(input)];
  const mentors = keep.mentors.map(findMentor).filter((m) => m !== null);
  const labs = keep.labs.map(findLab).filter((item) => item !== null);
  const topics = keep.topics.map(resolveTopic).filter((t) => t !== null);
  const task = findTask(keep.firstTask.taskId);

  const currentJson = stringifyMemory(buildMemoryJson(input, keep));
  const confirmed = keep.confirmed;
  const stale =
    confirmed !== null &&
    memoryFingerprint(confirmed.json) !== memoryFingerprint(currentJson);

  const confirm = () => {
    const markdown = buildFinalMarkdown(input, keep);
    setKeep((prev) => ({
      ...prev,
      confirmed: { at: new Date().toISOString(), markdown, json: currentJson },
    }));
    toast.add({
      type: 'success',
      title: staff
        ? 'Student Memory 확정본을 만들었어요. (내부 미리보기 · DB 미저장)'
        : '내 누적 기록에 반영했어요. 대시보드에서 언제든 다시 볼 수 있어요.',
      timeout: 3500,
    });
  };

  return (
    <section className="space-y-6">
      <PartHeader
        id="final"
        part="FINAL"
        title="CSR 마무리 — 킵한 항목 확정 & Student Memory 반영"
      />
      <p className="rounded-2xl bg-brand/25 p-4 text-[15px] leading-7">
        🧠 또 한 번의 리포트가 아니라, 앞으로의 주차(2월 2주차·3주차, 3월
        1주차)를 나에게 딱 맞추기 위해 오늘 킵한 재료들을 내 Student Memory에
        저장하는 단계예요!
      </p>

      <div className="space-y-2 rounded-2xl border-2 border-brand-foreground/70 p-4 break-inside-avoid">
        <p className="font-bold">📍 확정된 트랙 & 1~3순위</p>
        <p className="text-sm">
          잠정 트랙:{' '}
          <strong>
            {tracks.map((id) => TRACKS[id].name).join(' / ') || '—'}
          </strong>{' '}
          · 확신 유형: {type.emoji} {type.name}
        </p>
        <ol className="relative space-y-1.5 border-l-2 border-dashed pl-4 text-sm">
          <li className="text-[11px] font-semibold text-muted-foreground">
            2월 1주차 기록 (이후 주차마다 아래에 쌓여요)
          </li>
          {input.step5.choices.map((choice, index) =>
            choice ? (
              <li key={index}>
                <strong>{index + 1}순위</strong> {choiceLabel(choice)}{' '}
                <span className="text-xs text-muted-foreground">
                  ({CLUSTERS[choice.clusterId].name})
                </span>
              </li>
            ) : null,
          )}
        </ol>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <KeepGroup
          title="🎓 관심 멘토"
          count={mentors.length}
          empty="Part 2에서 [관심 멘토 킵하기]를 눌러 보세요."
        >
          {mentors.map((m) => (
            <li
              key={m.id}
              className="flex items-start gap-1 text-[13px] leading-5"
            >
              <span>· {m.source.label}</span>
              <RemoveButton
                label={m.source.label}
                onClick={() =>
                  setKeep((prev) => ({
                    ...prev,
                    mentors: prev.mentors.filter((id) => id !== m.id),
                  }))
                }
              />
            </li>
          ))}
        </KeepGroup>
        <KeepGroup
          title="🔬 추천 연구실"
          count={labs.length}
          empty="Part 2 SKY 딥다이브에서 [연구실 킵하기]를 눌러 보세요."
        >
          {labs.map(({ lab, dept }) => (
            <li
              key={lab.id}
              className="flex items-start gap-1 text-[13px] leading-5"
            >
              <span>
                · {dept.university} {dept.department} · {lab.name}
              </span>
              <RemoveButton
                label={lab.name}
                onClick={() =>
                  setKeep((prev) => ({
                    ...prev,
                    labs: prev.labs.filter((id) => id !== lab.id),
                  }))
                }
              />
            </li>
          ))}
        </KeepGroup>
        <KeepGroup
          title="💡 탐구 주제 후보"
          count={topics.length}
          empty="멘토 이야기에서 [탐구 주제 후보 킵하기]를 눌러 보세요."
        >
          {topics.map((t) => (
            <li
              key={t.id}
              className="flex items-start gap-1 text-[13px] leading-5"
            >
              <span>
                · {t.title}
                <span className="mt-0.5 block text-[11px] text-muted-foreground">
                  {TOPIC_CONTEXT_LABELS[t.kind]} · {t.story.source.label}
                </span>
              </span>
              <RemoveButton
                label={t.title}
                onClick={() =>
                  setKeep((prev) => ({
                    ...prev,
                    topics: prev.topics.filter((id) => id !== t.id),
                  }))
                }
              />
            </li>
          ))}
        </KeepGroup>
      </div>

      <div className="space-y-2 rounded-2xl border bg-card p-4 break-inside-avoid">
        <p className="font-bold">📝 Temp 초안</p>
        <ul className="space-y-1.5 text-sm leading-6">
          <li>
            · 동아리:{' '}
            {keep.club.plan ? (
              <strong>{CLUB_PLAN_META[keep.club.plan].title}</strong>
            ) : (
              <span className="text-muted-foreground">
                미선택 (Part 3에서 고를 수 있어요)
              </span>
            )}
            {keep.club.reason.trim() ? ` — ${keep.club.reason.trim()}` : ''}
          </li>
          <li>
            · 선택과목:{' '}
            {tracks.length ? (
              tracks
                .map(
                  (id) =>
                    `${TRACKS[id].name}(${SUBJECT_TABLE[id].career.slice(0, 3).join('·')})`,
                )
                .join(' / ')
            ) : (
              <span className="text-muted-foreground">트랙 미정</span>
            )}
          </li>
          <li>
            · 첫 탐구 과제:{' '}
            {task ? (
              <strong>{task.title}</strong>
            ) : (
              <span className="text-muted-foreground">
                미선택 (Part 3에서 고를 수 있어요)
              </span>
            )}
            {keep.firstTask.connection.trim()
              ? ` — ${keep.firstTask.connection.trim()}`
              : ''}
          </li>
        </ul>
      </div>

      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <Button size="lg" onClick={confirm}>
          <CheckCircle2 aria-hidden="true" />
          {confirmed ? '다시 확정하기' : '내 Student Memory 확정하기'}
        </Button>
        {confirmed ? (
          <p className="text-sm text-muted-foreground">
            마지막 확정: {formatKoreanDateTime(confirmed.at)}
          </p>
        ) : null}
      </div>
      {stale ? (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100 print:hidden">
          ⚠️ 확정 이후 킵 항목이나 인풋이 바뀌었어요. 다시 확정하면 최신 내용이
          반영돼요.
        </p>
      ) : null}
      {confirmed ? (
        <OutputPreview
          markdown={confirmed.markdown}
          json={confirmed.json}
          title="✅ Student Memory 확정본"
          internal={staff}
          note={
            staff
              ? "추후 student_documents(source='weekly_form', week_number=1)에 저장될 최종 마크다운 문서와 Student Memory JSON이에요. 지금은 브라우저에만 보관돼요."
              : '대시보드 [내 누적 기록]에서도 이 문서를 다시 열어 보고 복사할 수 있어요.'
          }
        />
      ) : null}
    </section>
  );
}
