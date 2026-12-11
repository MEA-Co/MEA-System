'use client';

import { ArrowRight, Pencil, X } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

import {
  CONFIDENCE_TYPE_ORDER,
  CONFIDENCE_TYPES,
  TIMING_OPTIONS,
} from '../../_lib/content';
import {
  avoidedAffordItems,
  choiceLabel,
  effectiveConfidenceType,
  effectiveTracks,
  estimateConfidenceType,
  recommendedTrack,
  stepIssues,
  topClusters,
  transitionBetween,
} from '../../_lib/logic';
import { useWeeklyMode, useWeeklyNavigation } from '../../_lib/mode';
import {
  buildInputMarkdown,
  buildMemoryJson,
  stringifyMemory,
} from '../../_lib/output';
import {
  CLUSTER_IDS,
  CLUSTERS,
  clusterTrack,
  DEPARTMENTS,
  matchDepartment,
  TRACK_ORDER,
  TRACKS,
} from '../../_lib/taxonomy';
import type { ClusterId, MajorChoice, TrackId } from '../../_lib/types';
import { BeforeAfter } from '../BeforeAfter';
import type { StepProps } from '../InputFlow';
import { TrackTranslationCard } from '../TrackTranslation';
import { Block, OutputPreview, StepHeading, TransitionNote } from '../ui';

const RANKS = [
  { label: '1순위', hint: '필수 · 학과 또는 학과군' },
  { label: '2순위', hint: '권장' },
  { label: '3순위', hint: '선택' },
] as const;

type Suggestion = Omit<MajorChoice, 'reason'>;

function ChoiceEditor({
  rank,
  value,
  suggestions,
  onChange,
}: {
  rank: number;
  value: MajorChoice | null;
  suggestions: Suggestion[];
  onChange: (next: MajorChoice | null) => void;
}) {
  const [text, setText] = useState('');
  const [cluster, setCluster] = useState<ClusterId | ''>('');

  if (value) {
    return (
      <div className="space-y-2 rounded-xl border bg-background p-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-brand px-2 py-0.5 text-xs font-bold text-brand-foreground">
            {RANKS[rank]!.label}
          </span>
          <span className="font-semibold">{choiceLabel(value)}</span>
          <span className="text-xs text-muted-foreground">
            {CLUSTERS[value.clusterId].name} ·{' '}
            {TRACKS[clusterTrack(value.clusterId)].name} 트랙
          </span>
          <Button
            size="xs"
            variant="ghost"
            className="ml-auto"
            onClick={() => onChange(null)}
          >
            <X aria-hidden="true" />
            바꾸기
          </Button>
        </div>
        <Input
          value={value.reason}
          maxLength={100}
          placeholder="간단한 이유 한 줄 (선택)"
          aria-label={`${RANKS[rank]!.label} 이유`}
          onChange={(event) =>
            onChange({ ...value, reason: event.target.value })
          }
        />
      </div>
    );
  }

  const addCustom = () => {
    const label = text.trim();
    const matched = matchDepartment(label);
    const clusterId = cluster || matched?.clusterId;
    if (!clusterId) return;
    onChange({
      label: label || CLUSTERS[clusterId].name,
      clusterId,
      departmentId:
        matched && matched.clusterId === clusterId ? matched.id : null,
      reason: '',
    });
    setText('');
    setCluster('');
  };

  return (
    <div className="space-y-2.5 rounded-xl border border-dashed p-3">
      <p className="text-sm font-semibold">
        {RANKS[rank]!.label}{' '}
        <span className="text-xs font-normal text-muted-foreground">
          {RANKS[rank]!.hint}
        </span>
      </p>
      {suggestions.length ? (
        <div className="flex flex-wrap gap-1.5">
          {suggestions.map((item) => (
            <button
              key={`${item.label}-${item.clusterId}`}
              type="button"
              onClick={() => onChange({ ...item, reason: '' })}
              className="rounded-lg border bg-background px-2.5 py-1.5 text-xs font-medium hover:bg-muted"
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={text}
          maxLength={40}
          placeholder="직접 입력 — 학과명 (비워 두면 학과군 단위)"
          aria-label={`${RANKS[rank]!.label} 직접 입력`}
          onChange={(event) => {
            setText(event.target.value);
            const matched = matchDepartment(event.target.value);
            if (matched) setCluster(matched.clusterId);
          }}
        />
        <select
          value={cluster}
          aria-label="학과군 선택"
          onChange={(event) =>
            setCluster(
              event.target.value
                ? (Number(event.target.value) as ClusterId)
                : '',
            )
          }
          className="h-10 rounded-md bg-muted px-2 text-sm sm:w-56"
        >
          <option value="">학과군 선택</option>
          {CLUSTER_IDS.map((id) => (
            <option key={id} value={id}>
              {id}. {CLUSTERS[id].name}
            </option>
          ))}
        </select>
        <Button
          variant="outline"
          onClick={addCustom}
          disabled={!cluster && !matchDepartment(text)}
        >
          정하기
        </Button>
      </div>
    </div>
  );
}

export function Step5Output({ input, update }: StepProps) {
  const { openReport } = useWeeklyNavigation();
  const { staff } = useWeeklyMode();
  const s = input.step5;
  const recommended = recommendedTrack(input);
  const tracks = effectiveTracks(input);
  const estimated = estimateConfidenceType(input);
  const confidenceType = effectiveConfidenceType(input);
  const timing = input.step0.timing ? TIMING_OPTIONS[input.step0.timing] : null;
  const avoided = avoidedAffordItems(input);
  const ready = stepIssues(input, 5).length === 0;

  const patch = (next: Partial<typeof s>) =>
    update((prev) => ({ ...prev, step5: { ...prev.step5, ...next } }));

  const setChoice = (index: number, value: MajorChoice | null) =>
    update((prev) => {
      const choices = [...prev.step5.choices] as typeof prev.step5.choices;
      choices[index] = value;
      return { ...prev, step5: { ...prev.step5, choices } };
    });

  const toggleTrack = (id: TrackId) => {
    const current = effectiveTracks(input);
    const next = current.includes(id)
      ? current.filter((item) => item !== id)
      : current.length >= 2
        ? [current[1]!, id]
        : [...current, id];
    patch({ tracks: next });
  };

  const suggestions: Suggestion[] = (() => {
    const list: Suggestion[] = [];
    const push = (item: Suggestion) => {
      if (
        !list.some((x) => x.label === item.label) &&
        !s.choices.some((c) => c?.label === item.label)
      )
        list.push(item);
    };
    input.step1.interests.forEach((interest) => {
      if (interest.clusterId)
        push({
          label: interest.label,
          clusterId: interest.clusterId,
          departmentId: interest.departmentId,
        });
    });
    topClusters(input).forEach((clusterId) => {
      DEPARTMENTS.filter((dept) => dept.clusterId === clusterId)
        .slice(0, 3)
        .forEach((dept) =>
          push({ label: dept.name, clusterId, departmentId: dept.id }),
        );
      push({ label: CLUSTERS[clusterId].name, clusterId, departmentId: null });
    });
    return list.slice(0, 9);
  })();

  const [first] = s.choices;
  const markdown = ready ? buildInputMarkdown(input) : '';
  const json = ready ? stringifyMemory(buildMemoryJson(input, null)) : '';

  return (
    <div className="space-y-5">
      <StepHeading
        step="Step 5"
        title="오늘의 결론 & 임시 확정"
        description="오늘 정한 건 '임시'예요. 학과는 언제든 바뀌어도 괜찮고, 트랙만 안전하게 잡아 두면 돼요."
        time="2분"
      />

      <TrackTranslationCard input={input} />
      <BeforeAfter input={input} />

      <Block
        title="① 잠정 과목 트랙"
        hint="추천 트랙이 기본으로 선택돼 있어요. 고민되면 2개까지 후보로 둘 수 있어요."
        required
      >
        <div className="grid gap-2 sm:grid-cols-2">
          {TRACK_ORDER.map((id) => {
            const selected = tracks.includes(id);
            return (
              <button
                key={id}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleTrack(id)}
                className={cn(
                  'rounded-xl border p-3 text-left transition-colors',
                  selected
                    ? 'border-brand-foreground bg-brand text-brand-foreground'
                    : 'hover:bg-muted',
                )}
              >
                <span className="flex items-center gap-2 font-bold">
                  {TRACKS[id].name}
                  {recommended === id ? (
                    <span className="rounded bg-brand-foreground px-1.5 py-0.5 text-[10px] text-brand">
                      추천
                    </span>
                  ) : null}
                </span>
                <span className="mt-1 block text-xs leading-5 opacity-80">
                  {TRACKS[id].summary}
                </span>
              </button>
            );
          })}
        </div>
        <p className="text-sm">
          ⏰ 우리 학교 기준 트랙 확정 권장 시점:{' '}
          <strong>
            {timing ? timing.deadline : 'Step 0에서 선택 시기를 골라 주세요'}
          </strong>
        </p>
        {avoided.length ? (
          <p className="rounded-xl bg-amber-50 px-3 py-2 text-[13px] leading-5 text-amber-900 dark:bg-amber-950 dark:text-amber-100">
            ⚠️ &lsquo;많이 피하고 싶어요&rsquo;로 고른 과목이 있어요:{' '}
            {avoided.map((item) => item.label).join(', ')}. 이 트랙을 고른다면
            CSR에서 대안 전략을 함께 볼게요.
          </p>
        ) : null}
      </Block>

      <Block
        title="② 2월 임시 1·2·3순위"
        hint="추천 학과를 누르거나 직접 입력하세요. 학과가 아직 어렵다면 학과군 단위도 괜찮아요."
        required
      >
        <div className="space-y-3">
          {s.choices.map((choice, index) => (
            <div key={index} className="space-y-2">
              <ChoiceEditor
                rank={index}
                value={choice}
                suggestions={suggestions}
                onChange={(next) => setChoice(index, next)}
              />
              {index > 0 && choice && first ? (
                <TransitionNote
                  transition={transitionBetween(first, choice)}
                  title={<span>1순위 → {RANKS[index]!.label} 이동 시</span>}
                />
              ) : null}
            </div>
          ))}
        </div>
      </Block>

      <Block
        title="③ 나의 진로 확신 유형"
        hint="앞선 응답으로 시스템이 먼저 추정했어요. 맞지 않으면 바꿔 주세요."
      >
        <div className="grid gap-2 sm:grid-cols-2">
          {CONFIDENCE_TYPE_ORDER.map((type) => {
            const meta = CONFIDENCE_TYPES[type];
            const selected = confidenceType === type;
            return (
              <button
                key={type}
                type="button"
                aria-pressed={selected}
                onClick={() => patch({ confidenceType: type })}
                className={cn(
                  'rounded-xl border p-3 text-left transition-colors',
                  selected
                    ? 'border-brand-foreground bg-brand text-brand-foreground'
                    : 'hover:bg-muted',
                )}
              >
                <span className="flex items-center gap-2 font-bold">
                  {meta.emoji} {meta.name}
                  {estimated === type ? (
                    <span className="rounded border border-current px-1 py-0.5 text-[10px] font-semibold">
                      시스템 추정
                    </span>
                  ) : null}
                </span>
                <span className="mt-1 block text-xs leading-5 opacity-80">
                  {meta.description}
                </span>
              </button>
            );
          })}
        </div>
        <Textarea
          value={s.noteToConsultant}
          maxLength={200}
          placeholder="(선택) 담당 컨설턴트에게 남길 한마디"
          aria-label="컨설턴트에게 남길 한마디"
          onChange={(event) => patch({ noteToConsultant: event.target.value })}
        />
      </Block>

      {ready ? (
        <>
          <OutputPreview
            markdown={markdown}
            json={json}
            title="📦 오늘의 인풋 요약"
            internal={staff}
            note={
              staff
                ? "추후 student_documents(source='weekly_form', week_number=1)에 저장될 형식의 미리보기예요. JSON의 track_code는 내부 데이터용이며 학생 화면에는 노출하지 않아요."
                : '오늘 정리한 내용은 대시보드의 [내 누적 기록]에 차곡차곡 쌓여요.'
            }
          />
          <div className="rounded-2xl bg-brand p-5 text-brand-foreground">
            <p className="text-lg font-bold">🎉 오늘의 인풋 완료!</p>
            <p className="mt-1 text-sm leading-6 opacity-90">
              {staff
                ? '실제 서비스에서는 3일 뒤 담당 컨설턴트 검수를 거쳐 CSR 리포트가 도착해요. 지금은 내부 점검용으로 바로 미리 볼 수 있어요.'
                : '오늘 답한 내용으로 나만의 진로 지도(CSR 리포트)를 만들었어요. 리포트에서 마음에 드는 멘토·연구실·탐구 주제를 킵해 보세요.'}
            </p>
            <Button
              className="mt-3 bg-brand-foreground text-brand hover:bg-brand-foreground/90"
              onClick={openReport}
            >
              {staff
                ? '내 2월 1주차 CSR 리포트 미리보기'
                : '내 CSR 리포트 보기'}
              <ArrowRight aria-hidden="true" />
            </Button>
          </div>
        </>
      ) : (
        <p className="flex items-center gap-2 rounded-2xl border border-dashed p-4 text-sm text-muted-foreground">
          <Pencil className="size-4" aria-hidden="true" />
          트랙과 1순위를 정하면 오늘의 요약과 CSR 미리보기 버튼이 나타나요.
        </p>
      )}
    </div>
  );
}
