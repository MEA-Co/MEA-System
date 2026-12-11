'use client';

import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

import { MEDICAL_TIER_LABELS, type Misconception } from '../../_lib/cards';
import {
  AFFORD_ITEMS,
  AFFORD_OPTIONS,
  TEACHING_OPTIONS,
} from '../../_lib/content';
import {
  hasCardResult,
  isExplorerSignal,
  rankedClusters,
  visibleAffordGroups,
  visibleMisconceptions,
} from '../../_lib/logic';
import {
  CLUSTERS,
  SCHOOL_SUBJECT_ORDER,
  SCHOOL_SUBJECTS,
} from '../../_lib/taxonomy';
import type {
  Affordability,
  MisconceptionReaction,
  TeachingOverlay,
} from '../../_lib/types';
import type { StepProps } from '../InputFlow';
import { Block, ChoiceChip, SourceBadge, StepHeading } from '../ui';

export function Step3Reality({ input, update }: StepProps) {
  const s = input.step3;
  const patch = (next: Partial<typeof s>) =>
    update((prev) => ({ ...prev, step3: { ...prev.step3, ...next } }));

  if (!hasCardResult(input)) {
    return (
      <div className="space-y-5">
        <StepHeading step="Step 3" title="상위 2개 학과군 현실 검증" />
        <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          Step 2에서 &lsquo;궁금해요&rsquo; 카드를 3장 이상 고르면 나에게 맞는
          학과군 2개가 여기에 나타나요.
        </div>
      </div>
    );
  }

  const groups = visibleMisconceptions(input);
  const ranked = rankedClusters(input);
  const react = (id: string, reaction: MisconceptionReaction) =>
    patch({ reactions: { ...s.reactions, [id]: reaction } });

  const renderCard = (card: Misconception) => (
    <li
      key={card.id}
      className="space-y-2.5 rounded-xl border bg-background p-3.5"
    >
      {card.myth ? (
        <p className="text-sm text-muted-foreground">
          <span className="mr-1.5 rounded bg-muted px-1.5 py-0.5 text-[11px] font-bold">
            오해
          </span>
          &ldquo;{card.myth}&rdquo;
        </p>
      ) : null}
      <p className="text-[15px] leading-6 font-medium">
        <span className="mr-1.5 rounded bg-brand px-1.5 py-0.5 text-[11px] font-bold text-brand-foreground">
          진실
        </span>
        {card.truth}
      </p>
      <div className="flex flex-wrap gap-1">
        {card.sources.map((source) => (
          <SourceBadge key={source.label} source={source} />
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <ChoiceChip
          selected={s.reactions[card.id] === 'fine'}
          onClick={() => react(card.id, 'fine')}
          className="min-h-8 py-1 text-xs"
        >
          👍 이 현실도 괜찮아요
        </ChoiceChip>
        <ChoiceChip
          selected={s.reactions[card.id] === 'worried'}
          onClick={() => react(card.id, 'worried')}
          className="min-h-8 py-1 text-xs"
        >
          🤔 조금 고민돼요
        </ChoiceChip>
      </div>
    </li>
  );

  return (
    <div className="space-y-5">
      <StepHeading
        step="Step 3"
        title="나의 상위 2개 학과군, 현실도 괜찮을까?"
        description="선배 카드 결과에서 가장 높게 나온 2개 학과군만 확인해요. 선배들이 직접 말한 '오해와 진실'이에요."
        time="2~3분"
      />

      <div className="grid gap-2 sm:grid-cols-2">
        {groups.map(({ clusterId }, index) => (
          <div key={clusterId} className="rounded-2xl bg-brand/25 p-4">
            <p className="text-xs font-semibold text-muted-foreground">
              {index + 1}위 학과군 ·{' '}
              {ranked.find((item) => item.clusterId === clusterId)?.score}점
            </p>
            <p className="mt-1 text-lg font-bold">
              {CLUSTERS[clusterId].emoji} {CLUSTERS[clusterId].name}
            </p>
          </div>
        ))}
      </div>
      {isExplorerSignal(input) ? (
        <p className="rounded-xl border border-dashed px-3 py-2 text-[13px] text-muted-foreground">
          🔭 고른 카드가 여러 학과군에 고르게 퍼져 있어요. 지금은 &lsquo;넓게
          탐색하는 시기&rsquo;라는 신호일 수 있어요. 아래 2개는 참고용이에요.
        </p>
      ) : null}

      {groups.map(({ clusterId, cards }) => (
        <Block
          key={clusterId}
          title={`${CLUSTERS[clusterId].emoji} ${CLUSTERS[clusterId].name} — 오해와 진실`}
          required
        >
          {clusterId === 7 ? (
            <div className="space-y-4">
              {(['medical', 'nursing'] as const).map((tier) => (
                <div key={tier} className="space-y-2">
                  <p className="text-sm font-bold">
                    [{MEDICAL_TIER_LABELS[tier]}]
                  </p>
                  <ul className="space-y-2">
                    {cards.filter((card) => card.tier === tier).map(renderCard)}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <ul className="space-y-2">{cards.map(renderCard)}</ul>
          )}
        </Block>
      ))}

      <Block
        title="이 트랙의 핵심 과목, 감당할 수 있을까?"
        hint="상위 학과군이 속한 트랙에서 실제로 듣게 될 과목이에요. 솔직하게 골라도 결과에 불이익은 없어요."
        required
      >
        <div className="space-y-4">
          {visibleAffordGroups(input).map((group) => (
            <div key={group} className="space-y-2">
              <p className="text-sm font-bold">{AFFORD_ITEMS[group].title}</p>
              {AFFORD_ITEMS[group].items.map((item) => (
                <div
                  key={item.id}
                  className="space-y-1.5 rounded-xl bg-muted/50 p-3"
                >
                  <p className="text-sm font-medium">{item.label}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {(Object.keys(AFFORD_OPTIONS) as Affordability[]).map(
                      (option) => (
                        <button
                          key={option}
                          type="button"
                          aria-pressed={s.affordability[item.id] === option}
                          onClick={() =>
                            patch({
                              affordability: {
                                ...s.affordability,
                                [item.id]: option,
                              },
                            })
                          }
                          className={cn(
                            'rounded-lg border bg-background px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-muted',
                            s.affordability[item.id] === option &&
                              (option === 'avoid'
                                ? 'border-rose-400 bg-rose-50 text-rose-700 hover:bg-rose-50 dark:bg-rose-950 dark:text-rose-200'
                                : 'border-brand-foreground bg-brand text-brand-foreground hover:bg-brand'),
                          )}
                        >
                          {AFFORD_OPTIONS[option]}
                        </button>
                      ),
                    )}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </Block>

      <Block title="강점 과목 & 부담 과목" hint="여러 개 골라도 돼요. (선택)">
        <div className="space-y-3">
          {(
            [
              ['strengths', '💪 자신 있는 과목'],
              ['burdens', '😮‍💨 부담되는 과목'],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className="flex flex-wrap items-center gap-2">
              <span className="w-28 shrink-0 text-sm font-medium">{label}</span>
              {SCHOOL_SUBJECT_ORDER.map((subject) => {
                const selected = s[key].includes(subject);
                return (
                  <ChoiceChip
                    key={subject}
                    selected={selected}
                    className="min-h-8 px-3 py-1 text-xs"
                    onClick={() =>
                      patch({
                        [key]: selected
                          ? s[key].filter((item) => item !== subject)
                          : [...s[key], subject],
                      })
                    }
                  >
                    {SCHOOL_SUBJECTS[subject]}
                  </ChoiceChip>
                );
              })}
            </div>
          ))}
          <Input
            value={s.strengthReason}
            maxLength={100}
            placeholder="(선택) 강점 과목이 좋은 이유 한 줄"
            aria-label="강점 이유"
            onChange={(event) => patch({ strengthReason: event.target.value })}
          />
        </div>
      </Block>

      <Block
        title="혹시 선생님(교사·교육자) 진로에도 관심이 있나요?"
        hint="사범대는 '가르칠 과목'의 트랙을 따라가요. 교대(초등)는 전 과목 균형형 예외로 따로 안내해요."
        required
      >
        <div className="flex flex-wrap gap-2">
          {(Object.keys(TEACHING_OPTIONS) as TeachingOverlay[]).map(
            (option) => (
              <ChoiceChip
                key={option}
                selected={s.teaching === option}
                onClick={() => patch({ teaching: option })}
              >
                {TEACHING_OPTIONS[option]}
              </ChoiceChip>
            ),
          )}
        </div>
      </Block>
    </div>
  );
}
