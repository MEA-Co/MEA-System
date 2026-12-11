'use client';

import { Check, ChevronDown, Copy } from 'lucide-react';
import { type ReactNode, useState } from 'react';

import { MarkdownView } from '@/app/(private)/student-info/_components/MarkdownView';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { cn } from '@/lib/utils';

import { type Transition, TRANSITION_META } from '../_lib/logic';
import type { Source, TransitionColor } from '../_lib/types';

/** 멘토 출처 배지. 초안은 별도 색으로 명확히 구분한다. */
export function SourceBadge({
  source,
  className,
}: {
  source: Source;
  className?: string;
}) {
  const draft = source.status === 'draft';
  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center rounded-md border px-1.5 py-0.5 text-[11px] leading-4 font-medium wrap-anywhere',
        draft
          ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200'
          : 'border-border bg-muted/60 text-muted-foreground',
        className,
      )}
      title={
        source.status === 'school_tbd'
          ? '소속 학교 확인 필요 (내부 메타)'
          : draft
            ? '멘토 보강 전 MEA 초안'
            : '5주차 멘토 응답 기반'
      }
    >
      [{source.label}]
    </span>
  );
}

const TRANSITION_STYLES: Record<TransitionColor, string> = {
  green:
    'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
  yellow:
    'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200',
  red: 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-200',
};

export function TransitionBadge({ color }: { color: TransitionColor }) {
  const meta = TRANSITION_META[color];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold whitespace-nowrap',
        TRANSITION_STYLES[color],
      )}
    >
      {meta.emoji} {meta.label}
    </span>
  );
}

export function TransitionNote({
  transition,
  title,
}: {
  transition: Transition;
  title?: ReactNode;
}) {
  return (
    <div
      className={cn(
        'rounded-xl border p-3 text-sm',
        TRANSITION_STYLES[transition.color],
      )}
    >
      <div className="flex flex-wrap items-center gap-2 font-semibold">
        {title}
        <TransitionBadge color={transition.color} />
      </div>
      <p className="mt-1.5 leading-6">{transition.detail}</p>
      {transition.notes.map((note) => (
        <p key={note} className="mt-1 text-[13px] leading-5 opacity-90">
          · {note}
        </p>
      ))}
    </div>
  );
}

/** 토글형 선택 칩 */
export function ChoiceChip({
  selected,
  onClick,
  children,
  disabled,
  className,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-40',
        selected
          ? 'border-brand-foreground bg-brand text-brand-foreground shadow-sm'
          : 'border-border bg-background hover:bg-muted',
        className,
      )}
    >
      {selected ? <Check className="size-4" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

export function StepHeading({
  step,
  title,
  description,
  time,
}: {
  step: string;
  title: string;
  description?: ReactNode;
  time?: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-muted-foreground">
        <span className="rounded-full bg-brand px-2 py-0.5 text-brand-foreground">
          {step}
        </span>
        {time ? <span>⏱ {time}</span> : null}
      </div>
      <h2 className="text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
      {description ? (
        <p className="text-sm leading-6 text-muted-foreground">{description}</p>
      ) : null}
    </div>
  );
}

export function Block({
  title,
  hint,
  required,
  children,
  className,
}: {
  title: ReactNode;
  hint?: ReactNode;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        'space-y-3 rounded-2xl border bg-card p-4 sm:p-5',
        className,
      )}
    >
      <div className="space-y-1">
        <h3 className="flex flex-wrap items-center gap-2 font-semibold">
          {title}
          {required ? (
            <span className="text-xs font-medium text-rose-600">필수</span>
          ) : null}
        </h3>
        {hint ? (
          <p className="text-[13px] leading-5 text-muted-foreground">{hint}</p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

/** 접이식 영역. <details>를 써서 인쇄·키보드 접근이 기본 동작한다. */
export function Collapsible({
  summary,
  children,
  defaultOpen,
  className,
}: {
  summary: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
}) {
  return (
    <details
      open={defaultOpen}
      className={cn('group rounded-2xl border bg-card', className)}
    >
      <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm font-semibold select-none [&::-webkit-details-marker]:hidden">
        <ChevronDown
          className="size-4 shrink-0 transition-transform group-open:rotate-180"
          aria-hidden="true"
        />
        {summary}
      </summary>
      <div className="border-t px-4 py-4">{children}</div>
    </details>
  );
}

export async function copyText(text: string, label: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.add({
      type: 'success',
      title: `${label}을(를) 복사했어요.`,
      timeout: 2500,
    });
  } catch {
    toast.add({
      type: 'error',
      title: '복사하지 못했어요. 브라우저의 클립보드 권한을 확인해 주세요.',
      timeout: 5000,
    });
  }
}

export function CopyButton({
  text,
  label,
  size = 'sm',
  variant = 'outline',
}: {
  text: string;
  label: string;
  size?: 'xs' | 'sm';
  variant?: 'outline' | 'secondary';
}) {
  return (
    <Button
      type="button"
      size={size}
      variant={variant}
      onClick={() => copyText(text, label)}
    >
      <Copy aria-hidden="true" />
      {label} 복사
    </Button>
  );
}

/** 마크다운 / JSON 미리보기 + 복사 */
export function OutputPreview({
  markdown,
  json,
  title = '저장 예정 데이터 미리보기',
  note,
  internal = true,
}: {
  markdown: string;
  json?: string;
  title?: string;
  note?: ReactNode;
  /** 운영진 전용: 내부 배지와 JSON 탭을 표시한다. 학생 화면에서는 false. */
  internal?: boolean;
}) {
  const [tab, setTab] = useState<'markdown' | 'raw' | 'json'>('markdown');
  const showJson = internal && json !== undefined;
  const tabs = (
    [
      { id: 'markdown', label: '마크다운 보기' },
      { id: 'raw', label: '마크다운 원문' },
      { id: 'json', label: 'Student Memory JSON' },
    ] as const
  ).filter((item) => item.id !== 'json' || showJson);
  const activeTab = tab === 'json' && !showJson ? 'markdown' : tab;
  return (
    <div className="space-y-3 rounded-2xl border bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-semibold">{title}</h3>
        {internal ? (
          <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
            내부 점검용 · DB 미저장
          </span>
        ) : null}
        <div className="ml-auto flex flex-wrap gap-2">
          <CopyButton text={markdown} label="마크다운" />
          {showJson ? <CopyButton text={json} label="JSON" /> : null}
        </div>
      </div>
      {note ? (
        <p className="text-[13px] leading-5 text-muted-foreground">{note}</p>
      ) : null}
      <div
        role="tablist"
        aria-label="미리보기 형식"
        className="inline-flex rounded-lg bg-muted p-1"
      >
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={activeTab === item.id}
            onClick={() => setTab(item.id)}
            className={cn(
              'rounded-md px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors',
              activeTab === item.id &&
                'bg-background font-semibold text-foreground shadow-sm',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="max-h-[480px] overflow-auto rounded-xl border bg-background p-4">
        {activeTab === 'markdown' ? (
          <MarkdownView content={markdown} />
        ) : (
          <pre className="font-mono text-xs leading-5 whitespace-pre-wrap">
            {activeTab === 'raw' ? markdown : json}
          </pre>
        )}
      </div>
    </div>
  );
}

export function ScaleButtons({
  value,
  onChange,
  labels,
  ariaLabel,
}: {
  value: number | null;
  onChange: (value: number | null) => void;
  labels?: [string, string];
  ariaLabel: string;
}) {
  return (
    <div
      className="flex flex-wrap items-center gap-2"
      aria-label={ariaLabel}
      role="group"
    >
      {labels ? (
        <span className="text-xs text-muted-foreground">{labels[0]}</span>
      ) : null}
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          aria-pressed={value === n}
          onClick={() => onChange(value === n ? null : n)}
          className={cn(
            'size-9 rounded-full border text-sm font-semibold transition-colors',
            value === n
              ? 'border-brand-foreground bg-brand text-brand-foreground'
              : 'bg-background hover:bg-muted',
          )}
        >
          {n}
        </button>
      ))}
      {labels ? (
        <span className="text-xs text-muted-foreground">{labels[1]}</span>
      ) : null}
    </div>
  );
}

export function FieldCounter({
  value,
  min,
  max,
}: {
  value: string;
  min?: number;
  max: number;
}) {
  const length = value.trim().length;
  const invalid =
    (min !== undefined && length > 0 && length < min) || length > max;
  return (
    <span
      className={cn(
        'text-xs tabular-nums text-muted-foreground',
        invalid && 'text-rose-600',
      )}
    >
      {length}/{max}
      {min !== undefined ? ` (최소 ${min}자)` : ''}
    </span>
  );
}
