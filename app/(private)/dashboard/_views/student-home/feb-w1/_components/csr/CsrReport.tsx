'use client';

import { ArrowLeft, Printer, RotateCcw, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { formatKoreanDateTime } from '@/lib/date-time';
import { cn } from '@/lib/utils';

import { choiceLabel, hasCardResult } from '../../_lib/logic';
import { useWeeklyMode, useWeeklyNavigation } from '../../_lib/mode';
import { useHydrated, useKeepState, useWeeklyInput } from '../../_lib/storage';
import { PrototypeBadge } from '../InputFlow';
import { useWeeklyTools } from '../useWeeklyTools';

import { FinalKeep } from './FinalKeep';
import { Part1Diagnosis } from './Part1Diagnosis';
import { Part2DeepDive } from './Part2DeepDive';
import { Part3Strategy } from './Part3Strategy';

const NAV = [
  { id: 'part1', label: 'Part 1 진단' },
  { id: 'part2', label: 'Part 2 학과 딥다이브' },
  { id: 'part3', label: 'Part 3 전략' },
  { id: 'final', label: '킵 확정' },
];

export function CsrReport({ onReset }: { onReset: () => void }) {
  const { openInput } = useWeeklyNavigation();
  const hydrated = useHydrated();
  const { staff } = useWeeklyMode();
  const { input } = useWeeklyInput();
  const tools = useWeeklyTools();
  const { keep, setValue: setKeep } = useKeepState();

  if (!hydrated) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-4">
        <Skeleton className="h-28 w-full rounded-2xl" />
        <Skeleton className="h-[480px] w-full rounded-2xl" />
      </div>
    );
  }

  const first = input.step5.choices[0];
  const ready = hasCardResult(input) && first !== null;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-10 print:max-w-none print:space-y-8 print:p-0">
      <div
        className={cn(
          'space-y-3',
          staff &&
            'rounded-2xl border border-dashed border-amber-400 bg-amber-50/70 p-4 dark:bg-amber-950/40 print:border-solid',
          !staff && 'print:hidden',
        )}
      >
        <div className="flex flex-wrap items-center gap-2">
          {staff ? <PrototypeBadge /> : null}
          <div className="ml-auto flex flex-wrap gap-2 print:hidden">
            <Button onClick={openInput} size="sm" variant="outline">
              <ArrowLeft aria-hidden="true" />
              {staff ? '인풋으로 돌아가기' : '내 답변 다시 보기'}
            </Button>
            {tools.hasProgress ? (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  if (tools.reset()) onReset();
                }}
              >
                <RotateCcw aria-hidden="true" />
                초기화
              </Button>
            ) : null}
            {ready ? (
              <Button size="sm" onClick={() => window.print()}>
                <Printer aria-hidden="true" />
                인쇄 / PDF 저장
              </Button>
            ) : null}
          </div>
        </div>
        {staff ? (
          <p className="text-sm leading-6">
            <strong>내부 점검용 CSR 미리보기</strong> — 실제 서비스에서는 인풋
            후 3일 뒤 컨설턴트 검수를 거쳐 제공됩니다.
          </p>
        ) : null}
      </div>

      {!ready ? (
        <div className="space-y-4 rounded-3xl border-2 border-dashed p-8 text-center">
          <p className="text-4xl" aria-hidden="true">
            📭
          </p>
          <p className="text-lg font-bold">아직 CSR을 만들 인풋이 없어요</p>
          <p className="text-sm leading-6 text-muted-foreground">
            {staff
              ? 'CSR은 선배 카드(3장 이상)와 1순위 학과가 있어야 만들어져요. 인풋을 이어서 하거나, 샘플 학생으로 바로 확인해 보세요.'
              : '2월 1주차 활동에서 선배 카드를 고르고 1순위 학과를 정하면 나만의 진로 지도가 만들어져요.'}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {staff ? (
              <Button
                variant="highlight"
                onClick={() => tools.fillSample({ confirm: false })}
              >
                <Sparkles aria-hidden="true" />
                샘플 학생으로 CSR 보기
              </Button>
            ) : null}
            <Button onClick={openInput} variant="outline">
              {staff ? '인풋 이어서 하기' : '2월 1주차 이어서 하기'}
            </Button>
          </div>
        </div>
      ) : (
        <>
          <header className="space-y-2">
            <p className="text-xs font-black tracking-widest text-muted-foreground">
              MEA CAREER STRATEGY REPORT · 2월 1주차
            </p>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              {choiceLabel(first)}을(를) 향한 나의 첫 진로 지도
            </h1>
            <p className="text-sm text-muted-foreground">
              {input.updatedAt
                ? `인풋 기준 시점 ${formatKoreanDateTime(input.updatedAt)}`
                : ''}
            </p>
            <nav
              aria-label="리포트 목차"
              className="flex flex-wrap gap-1.5 pt-2 print:hidden"
            >
              {NAV.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="rounded-full border px-3 py-1 text-xs font-semibold hover:bg-muted"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </header>
          <Part1Diagnosis input={input} />
          <div className="print:break-before-page">
            <Part2DeepDive input={input} keep={keep} setKeep={setKeep} />
          </div>
          <div className="print:break-before-page">
            <Part3Strategy input={input} keep={keep} setKeep={setKeep} />
          </div>
          <div className="print:break-before-page">
            <FinalKeep input={input} keep={keep} setKeep={setKeep} />
          </div>
        </>
      )}
    </div>
  );
}
