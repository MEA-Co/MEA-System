'use client';

import { Star } from 'lucide-react';

import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

import { findCard, ORDERED_CARDS } from '../../_lib/cards';
import {
  EXCLUDE_MAX,
  PICK_MAX,
  REASON_MAX,
  REASON_MIN,
} from '../../_lib/logic';
import type { StepProps } from '../InputFlow';
import { Block, FieldCounter, SourceBadge, StepHeading } from '../ui';

export function Step2Cards({ input, update }: StepProps) {
  const s = input.step2;
  const favorite = findCard(s.favorite);

  const patch = (next: Partial<typeof s>) =>
    update((prev) => ({ ...prev, step2: { ...prev.step2, ...next } }));

  const togglePick = (id: string) => {
    if (s.picks.includes(id)) {
      patch({
        picks: s.picks.filter((item) => item !== id),
        favorite: s.favorite === id ? null : s.favorite,
      });
    } else if (s.picks.length < PICK_MAX) {
      patch({
        picks: [...s.picks, id],
        excludes: s.excludes.filter((item) => item !== id),
      });
    }
  };

  const toggleExclude = (id: string) => {
    if (s.excludes.includes(id)) {
      patch({ excludes: s.excludes.filter((item) => item !== id) });
    } else if (s.excludes.length < EXCLUDE_MAX) {
      patch({
        excludes: [...s.excludes, id],
        picks: s.picks.filter((item) => item !== id),
        favorite: s.favorite === id ? null : s.favorite,
      });
    }
  };

  return (
    <div className="space-y-5">
      <StepHeading
        step="Step 2"
        title="SKY 선배들이 대학에서 붙잡고 있는 문제들"
        description="실제 MEA 선배 멘토들이 들려준 질문이에요. 학과 이름보다 '질문'이 재밌어 보이는지로 골라 보세요."
        time="3~4분"
      />

      <div className="sticky top-14 z-10 -mx-1 rounded-2xl border bg-background/95 px-3 py-2.5 shadow-sm backdrop-blur">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span>
            😍 궁금해요{' '}
            <strong className="tabular-nums">
              {s.picks.length}/{PICK_MAX}
            </strong>
            <span className="text-xs text-muted-foreground"> (최소 3)</span>
          </span>
          <span>
            🙅 하기 싫어요{' '}
            <strong className="tabular-nums">
              {s.excludes.length}/{EXCLUDE_MAX}
            </strong>
            <span className="text-xs text-muted-foreground"> (최소 1)</span>
          </span>
          <span>
            ⭐ 최애 <strong>{favorite ? '1/1' : '0/1'}</strong>
          </span>
        </div>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2">
        {ORDERED_CARDS.map((card, index) => {
          const picked = s.picks.includes(card.id);
          const excluded = s.excludes.includes(card.id);
          const isFavorite = s.favorite === card.id;
          return (
            <li
              key={card.id}
              className={cn(
                'flex flex-col gap-3 rounded-2xl border bg-card p-4 transition-colors',
                picked && 'border-brand-foreground/60 bg-brand/15',
                excluded && 'opacity-55',
                isFavorite && 'ring-2 ring-brand-foreground',
              )}
            >
              <div className="flex items-start gap-2">
                <span className="mt-0.5 text-xs font-bold text-muted-foreground tabular-nums">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="leading-6 font-semibold">{card.title}</p>
                  <p className="text-[13px] leading-5 text-muted-foreground">
                    {card.description}
                  </p>
                  <SourceBadge source={card.source} />
                </div>
              </div>
              <div className="mt-auto flex flex-wrap gap-1.5">
                <button
                  type="button"
                  aria-pressed={picked}
                  disabled={!picked && s.picks.length >= PICK_MAX}
                  onClick={() => togglePick(card.id)}
                  className={cn(
                    'rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-40',
                    picked
                      ? 'border-brand-foreground bg-brand text-brand-foreground'
                      : 'hover:bg-muted',
                  )}
                >
                  😍 궁금해요
                </button>
                <button
                  type="button"
                  aria-pressed={excluded}
                  disabled={!excluded && s.excludes.length >= EXCLUDE_MAX}
                  onClick={() => toggleExclude(card.id)}
                  className={cn(
                    'rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-40',
                    excluded
                      ? 'border-rose-400 bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-200'
                      : 'hover:bg-muted',
                  )}
                >
                  🙅 하기 싫어요
                </button>
                {picked ? (
                  <button
                    type="button"
                    aria-pressed={isFavorite}
                    onClick={() =>
                      patch({ favorite: isFavorite ? null : card.id })
                    }
                    className={cn(
                      'ml-auto inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors',
                      isFavorite
                        ? 'border-brand-foreground bg-brand-foreground text-brand'
                        : 'hover:bg-muted',
                    )}
                  >
                    <Star
                      className={cn('size-3.5', isFavorite && 'fill-current')}
                      aria-hidden="true"
                    />
                    최애
                  </button>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>

      <Block
        title="⭐ 가장 꽂힌 카드, 왜 끌렸나요?"
        hint="'궁금해요'로 고른 카드 중 하나에 ⭐를 누르고, 이유를 한 줄로 적어 주세요."
        required
      >
        {favorite ? (
          <p className="rounded-xl bg-brand/20 px-3 py-2 text-sm font-semibold">
            ⭐ {favorite.title}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            아직 최애 카드를 고르지 않았어요.
          </p>
        )}
        <Textarea
          value={s.favoriteReason}
          maxLength={REASON_MAX + 20}
          placeholder="예: 암세포만 골라 없애는 방법이 있다는 게 신기했어요."
          aria-label="최애 카드 이유"
          onChange={(event) => patch({ favoriteReason: event.target.value })}
        />
        <div className="text-right">
          <FieldCounter
            value={s.favoriteReason}
            min={REASON_MIN}
            max={REASON_MAX}
          />
        </div>
      </Block>
    </div>
  );
}
