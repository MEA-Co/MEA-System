'use client';

import { cn } from '@/lib/utils';

import {
  HOOK_MESSAGE,
  TIMELINE,
  TIMING_OPTIONS,
  TIMING_ORDER,
} from '../../_lib/content';
import type { StepProps } from '../InputFlow';
import { Block, ChoiceChip, StepHeading } from '../ui';

export function Step0Hook({ input, update }: StepProps) {
  const viewed = input.step0.viewedMonth;
  const selected = TIMELINE.find((item) => item.month === viewed) ?? null;

  return (
    <div className="space-y-5">
      <StepHeading
        step="Step 0"
        title="고1 1년, 언제 무엇을 정할까?"
        time="30초"
      />
      <div className="rounded-2xl bg-brand/25 p-4 text-[15px] leading-7 font-medium sm:p-5">
        💡 {HOOK_MESSAGE}
      </div>

      <Block
        title="📅 고1 연간 달력"
        hint="월을 눌러 보면 그 시기에 어떤 입시 선택이 있고, 내 Student Memory의 무엇이 연결되는지 알 수 있어요."
      >
        <div className="-mx-1 overflow-x-auto pb-2">
          <ol className="flex min-w-max gap-2 px-1">
            {TIMELINE.map((item) => (
              <li key={item.month}>
                <button
                  type="button"
                  onClick={() =>
                    update((prev) => ({
                      ...prev,
                      step0: { ...prev.step0, viewedMonth: item.month },
                    }))
                  }
                  aria-pressed={viewed === item.month}
                  className={cn(
                    'flex h-24 w-24 flex-col justify-between rounded-xl border p-2.5 text-left transition-colors sm:w-28',
                    item.highlight && 'border-brand-foreground/40 bg-brand/15',
                    viewed === item.month
                      ? 'border-brand-foreground bg-brand text-brand-foreground shadow-sm'
                      : 'hover:bg-muted',
                  )}
                >
                  <span className="text-lg font-black tabular-nums">
                    {item.month}월
                  </span>
                  <span className="text-[11px] leading-tight font-medium">
                    {item.title}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        {selected ? (
          <div className="grid gap-2 rounded-xl bg-muted/60 p-3 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold text-muted-foreground">
                {selected.month}월 · 이 시기의 입시 선택
              </p>
              <p className="mt-1 leading-6">{selected.decision}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground">
                🧠 Student Memory 연결
              </p>
              <p className="mt-1 leading-6">{selected.memory}</p>
            </div>
          </div>
        ) : null}
      </Block>

      <Block
        title="우리 학교 선택과목 1차 수요조사(선택) 시기는 언제인가요?"
        hint="고른 시기는 오늘의 결론과 CSR에서 '트랙을 정해야 하는 마감일'로 쓰여요. 학교 홈페이지·담임 선생님께 확인할 수 있어요."
        required
      >
        <div className="flex flex-wrap gap-2">
          {TIMING_ORDER.map((timing) => (
            <ChoiceChip
              key={timing}
              selected={input.step0.timing === timing}
              onClick={() =>
                update((prev) => ({
                  ...prev,
                  step0: { ...prev.step0, timing },
                }))
              }
            >
              {TIMING_OPTIONS[timing].label}
            </ChoiceChip>
          ))}
        </div>
        {input.step0.timing ? (
          <p className="text-sm text-muted-foreground">
            ⏰ 트랙 확정 권장 시점:{' '}
            <strong className="text-foreground">
              {TIMING_OPTIONS[input.step0.timing].deadline}
            </strong>
          </p>
        ) : null}
      </Block>
    </div>
  );
}
