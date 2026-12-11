'use client';

import {
  ArrowLeft,
  ArrowRight,
  FileText,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

import { completedSteps, STEP_COUNT, stepIssues } from '../_lib/logic';
import { useWeeklyMode, useWeeklyNavigation } from '../_lib/mode';
import { useHydrated, useWeeklyInput } from '../_lib/storage';
import type { WeeklyInput } from '../_lib/types';

import { Step0Hook } from './steps/Step0Hook';
import { Step1Snapshot } from './steps/Step1Snapshot';
import { Step2Cards } from './steps/Step2Cards';
import { Step3Reality } from './steps/Step3Reality';
import { Step4Experience } from './steps/Step4Experience';
import { Step5Output } from './steps/Step5Output';
import { useWeeklyTools } from './useWeeklyTools';

export type StepProps = {
  input: WeeklyInput;
  update: (updater: (prev: WeeklyInput) => WeeklyInput) => void;
};

const STEP_LABELS = [
  '고1 달력',
  '지금 내 마음',
  '선배 카드',
  '현실 검증',
  '내 경험',
  '오늘의 결론',
];

export function PrototypeBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-dashed border-amber-400 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-200">
      🧪 내부 점검용 프로토타입 · DB 미저장 · 브라우저 임시 저장
    </span>
  );
}

export function InputFlow() {
  const hydrated = useHydrated();
  const { openReport } = useWeeklyNavigation();
  const { staff } = useWeeklyMode();
  const { input, update } = useWeeklyInput();
  const tools = useWeeklyTools();
  const step = Math.min(Math.max(input.step, 0), STEP_COUNT - 1);
  const done = completedSteps(input);
  const doneCount = done.filter(Boolean).length;
  const issues = stepIssues(input, step);

  const goTo = (next: number) => {
    update((prev) => ({ ...prev, step: next }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!hydrated) {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-4">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  const StepView = [
    Step0Hook,
    Step1Snapshot,
    Step2Cards,
    Step3Reality,
    Step4Experience,
    Step5Output,
  ][step]!;

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="space-y-3 rounded-2xl border bg-card p-4">
        {staff ? (
          <div className="flex flex-wrap items-center gap-2">
            <PrototypeBadge />
            <div className="ml-auto flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="highlight"
                onClick={() => tools.fillSample()}
              >
                <Sparkles aria-hidden="true" />
                샘플 채우기
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  if (tools.reset()) window.scrollTo({ top: 0 });
                }}
              >
                <RotateCcw aria-hidden="true" />
                초기화
              </Button>
              <Button size="sm" variant="outline" onClick={openReport}>
                <FileText aria-hidden="true" />
                CSR 바로 보기
              </Button>
            </div>
          </div>
        ) : (
          <div>
            <p className="text-xs font-semibold text-muted-foreground">
              2월 1주차 · 메아가 안내하는 이번 시기의 할 일
            </p>
            <p className="mt-0.5 font-bold">
              학과는 열어 두고, 과목 트랙만 안전하게 잡아요
            </p>
          </div>
        )}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
            <span>
              {staff
                ? '🎓 2월 1주차 · 약 10분 · 실제 학생 정보는 입력하지 마세요'
                : '🎓 약 10분 · 입력한 내용은 자동으로 이어서 저장돼요'}
            </span>
            <span className="font-semibold tabular-nums">
              {doneCount}/{STEP_COUNT} 단계 완료
            </span>
          </div>
          <div
            className="h-2 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={STEP_COUNT}
            aria-valuenow={doneCount}
            aria-label="진행률"
          >
            <div
              className="h-full rounded-full bg-brand transition-[width] duration-500"
              style={{ width: `${(doneCount / STEP_COUNT) * 100}%` }}
            />
          </div>
        </div>
        <ol className="grid grid-cols-6 gap-1" aria-label="단계">
          {STEP_LABELS.map((label, index) => (
            <li key={label}>
              <button
                type="button"
                onClick={() => goTo(index)}
                aria-current={index === step ? 'step' : undefined}
                className={cn(
                  'flex w-full flex-col items-center gap-1 rounded-lg px-1 py-1.5 text-[11px] leading-tight text-muted-foreground transition-colors hover:bg-muted',
                  index === step && 'bg-muted font-semibold text-foreground',
                )}
              >
                <span
                  className={cn(
                    'flex size-6 items-center justify-center rounded-full border text-[11px] font-bold',
                    done[index] &&
                      'border-brand-foreground bg-brand text-brand-foreground',
                    index === step && !done[index] && 'border-foreground',
                  )}
                >
                  {done[index] ? '✓' : index}
                </span>
                <span className="hidden text-center sm:block">{label}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-6">
        <StepView input={input} update={update} />
      </div>

      <div className="sticky bottom-0 z-20 mt-6 border-t bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
        <div className="mx-auto flex w-full max-w-3xl items-center gap-3 px-4 py-3">
          <Button
            variant="outline"
            onClick={() => goTo(step - 1)}
            disabled={step === 0}
          >
            <ArrowLeft aria-hidden="true" />
            이전
          </Button>
          <p
            className="min-w-0 flex-1 truncate text-center text-xs text-muted-foreground"
            aria-live="polite"
          >
            {issues.length ? `👉 ${issues[0]}` : '좋아요! 다음으로 넘어가요.'}
          </p>
          {step < STEP_COUNT - 1 ? (
            <Button onClick={() => goTo(step + 1)} disabled={issues.length > 0}>
              다음
              <ArrowRight aria-hidden="true" />
            </Button>
          ) : (
            <Button onClick={openReport} disabled={issues.length > 0}>
              CSR 미리보기
              <ArrowRight aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
