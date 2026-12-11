'use client';

import { cn } from '@/lib/utils';

import { findCard } from '../../_lib/cards';
import { clusterScores, isExplorerSignal, topClusters } from '../../_lib/logic';
import { CLUSTERS, TRACK_ORDER, TRACKS } from '../../_lib/taxonomy';
import type { ClusterId, WeeklyInput } from '../../_lib/types';
import { BeforeAfter } from '../BeforeAfter';
import { TrackTranslationCard } from '../TrackTranslation';
import { SourceBadge } from '../ui';

import { PartHeader, SubHeader } from './shared';

function ScoreBars({ input }: { input: WeeklyInput }) {
  const scores = clusterScores(input);
  const top = topClusters(input);
  const min = Math.min(0, ...scores.map((item) => item.score));
  const max = Math.max(1, ...scores.map((item) => item.score));
  const range = max - min;
  const zero = (-min / range) * 100;

  return (
    <figure className="space-y-2 rounded-2xl border bg-card p-4 break-inside-avoid">
      <figcaption className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>7개 학과군 점수 (궁금해요 +2 · 최애 +1 · 하기 싫어요 −1.5)</span>
        <span className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="size-2.5 rounded-sm bg-brand ring-1 ring-brand-foreground" />
            상위 2개
          </span>
          <span className="flex items-center gap-1">
            <span className="size-2.5 rounded-sm bg-rose-300" />
            제외 반영
          </span>
        </span>
      </figcaption>
      <ul className="space-y-1.5">
        {scores.map(({ clusterId, score }) => {
          const left = ((Math.min(score, 0) - min) / range) * 100;
          const width = (Math.abs(score) / range) * 100;
          const isTop = top.includes(clusterId);
          return (
            <li
              key={clusterId}
              className="grid grid-cols-[minmax(0,9.5rem)_1fr_2.5rem] items-center gap-2 text-sm sm:grid-cols-[13rem_1fr_3rem]"
            >
              <span className={cn('truncate', isTop && 'font-bold')}>
                {CLUSTERS[clusterId].emoji} {CLUSTERS[clusterId].name}
              </span>
              <span className="relative h-5 rounded bg-muted/60">
                <span
                  className="absolute inset-y-0 w-px bg-foreground/40"
                  style={{ left: `${zero}%` }}
                  aria-hidden="true"
                />
                {score !== 0 ? (
                  <span
                    className={cn(
                      'absolute inset-y-0.5 rounded-sm print:border print:border-foreground',
                      score < 0
                        ? 'bg-rose-300'
                        : isTop
                          ? 'bg-brand ring-1 ring-brand-foreground'
                          : 'bg-foreground/25',
                    )}
                    style={{ left: `${left}%`, width: `${width}%` }}
                  />
                ) : null}
              </span>
              <span
                className={cn(
                  'text-right tabular-nums',
                  isTop ? 'font-bold' : 'text-muted-foreground',
                )}
              >
                {score > 0 ? `+${score}` : score}
              </span>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}

function CardInsights({ input }: { input: WeeklyInput }) {
  const s = input.step2;
  const picks = s.picks.map(findCard).filter((card) => card !== null);
  const excludes = s.excludes.map(findCard).filter((card) => card !== null);
  const count = new Map<ClusterId, number>();
  picks.forEach((card) =>
    count.set(card.clusterId, (count.get(card.clusterId) ?? 0) + 1),
  );
  const [dominant] = [...count.entries()].sort((a, b) => b[1] - a[1]);
  const excludedClusters = [...new Set(excludes.map((card) => card.clusterId))];

  return (
    <div className="grid gap-3 md:grid-cols-2">
      <div className="space-y-2 rounded-2xl border bg-card p-4 break-inside-avoid">
        <p className="font-bold">😍 내가 고른 카드 {picks.length}장</p>
        <ul className="space-y-2">
          {picks.map((card) => (
            <li key={card.id} className="text-sm leading-5">
              {s.favorite === card.id ? '⭐ ' : '· '}
              <span className="font-medium">{card.title}</span>
              <span className="ml-1 text-xs text-muted-foreground">
                {CLUSTERS[card.clusterId].name}
              </span>
              <div className="mt-0.5">
                <SourceBadge source={card.source} />
              </div>
            </li>
          ))}
        </ul>
        {dominant && dominant[1] >= 2 ? (
          <p className="rounded-xl bg-brand/20 px-3 py-2 text-[13px] leading-5">
            💡 {picks.length}장 중 {dominant[1]}장이{' '}
            <strong>{CLUSTERS[dominant[0]].name}</strong> 질문이에요. 이 분야의
            &lsquo;질문하는 방식&rsquo;이 나와 잘 맞는다는 신호예요.
          </p>
        ) : (
          <p className="rounded-xl bg-muted px-3 py-2 text-[13px] leading-5">
            💡 고른 카드가 여러 학과군에 고르게 퍼져 있어요. 넓은 호기심은
            강점이에요 — 과목 선택의 문을 닫지 않는 전략이 좋아요.
          </p>
        )}
        {s.favoriteReason.trim() ? (
          <blockquote className="border-l-4 border-brand-foreground/40 pl-3 text-sm text-muted-foreground">
            &ldquo;{s.favoriteReason.trim()}&rdquo;
          </blockquote>
        ) : null}
      </div>
      <div className="space-y-2 rounded-2xl border bg-card p-4 break-inside-avoid">
        <p className="font-bold">🙅 제외한 카드 {excludes.length}장</p>
        <ul className="space-y-1.5">
          {excludes.map((card) => (
            <li
              key={card.id}
              className="text-sm leading-5 text-muted-foreground"
            >
              · {card.title}{' '}
              <span className="text-xs">({CLUSTERS[card.clusterId].name})</span>
            </li>
          ))}
        </ul>
        {excludedClusters.length ? (
          <p className="rounded-xl bg-muted px-3 py-2 text-[13px] leading-5">
            💡 &lsquo;하기 싫은 것&rsquo;을 아는 것도 중요한 정보예요.{' '}
            {excludedClusters.map((id) => CLUSTERS[id].name).join(', ')} 방향은
            지금은 우선순위에서 내려 두되, 과목 트랙이 겹친다면 나중에 다시 열어
            볼 수 있어요.
          </p>
        ) : null}
      </div>
    </div>
  );
}

function TrackMap({ input }: { input: WeeklyInput }) {
  const top = topClusters(input);
  const [first, second] = input.step5.choices;
  return (
    <div className="space-y-2 break-inside-avoid">
      <div className="grid gap-2 sm:grid-cols-4">
        {TRACK_ORDER.map((trackId) => {
          const clusters = (
            Object.keys(CLUSTERS).map(Number) as ClusterId[]
          ).filter((id) => CLUSTERS[id].track === trackId);
          const active = clusters.some(
            (id) => id === first?.clusterId || top[0] === id,
          );
          return (
            <div
              key={trackId}
              className={cn(
                'space-y-2 rounded-2xl border p-3',
                active && 'border-2 border-brand-foreground bg-brand/10',
              )}
            >
              <p className="text-sm font-black">{TRACKS[trackId].name}</p>
              {clusters.map((id) => {
                const isFirst = first?.clusterId === id;
                const isSecond = second?.clusterId === id;
                return (
                  <div
                    key={id}
                    className={cn(
                      'rounded-xl border bg-background px-2.5 py-2 text-[13px] leading-5',
                      top.includes(id) &&
                        'border-brand-foreground bg-brand/30 font-semibold',
                    )}
                  >
                    {CLUSTERS[id].emoji} {CLUSTERS[id].name}
                    {CLUSTERS[id].trackNote ? (
                      <span className="block text-[11px] font-normal text-muted-foreground">
                        + {CLUSTERS[id].trackNote}
                      </span>
                    ) : null}
                    <span className="mt-1 flex flex-wrap gap-1">
                      {isFirst ? (
                        <span className="rounded bg-brand-foreground px-1.5 text-[10px] font-bold text-brand">
                          📍 1순위
                        </span>
                      ) : null}
                      {isSecond ? (
                        <span className="rounded border border-brand-foreground px-1.5 text-[10px] font-bold">
                          2순위
                        </span>
                      ) : null}
                      {top.includes(id) ? (
                        <span className="rounded bg-muted px-1.5 text-[10px] font-semibold text-muted-foreground">
                          카드 상위
                        </span>
                      ) : null}
                    </span>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
      <p className="text-[12px] leading-5 text-muted-foreground">
        세로줄(트랙)은 고1 과목 선택 이후 바꾸기 어려운 단위, 칸(학과군)은
        언제든 옮겨 다닐 수 있는 탐색 단위예요.
      </p>
    </div>
  );
}

export function Part1Diagnosis({ input }: { input: WeeklyInput }) {
  return (
    <section className="space-y-6">
      <PartHeader
        id="part1"
        part="PART 1"
        title="나의 계열·트랙 진단 리포트"
        description="선배 카드 선택과 현실 검증 응답으로 본 나의 현재 위치예요."
      />
      <div className="space-y-3">
        <SubHeader label="01" title="7개 학과군 관심 점수" />
        {isExplorerSignal(input) ? (
          <p className="text-[13px] text-muted-foreground">
            🔭 점수가 고르게 퍼진 &lsquo;탐색기&rsquo; 신호가 보여요.
          </p>
        ) : null}
        <ScoreBars input={input} />
      </div>
      <div className="space-y-3">
        <SubHeader label="02" title="6계열 → MEA 4트랙 번역" />
        <TrackTranslationCard input={input} />
      </div>
      <div className="space-y-3">
        <SubHeader label="03" title="Before / After" />
        <BeforeAfter input={input} />
      </div>
      <div className="space-y-3">
        <SubHeader label="04" title="고른 카드 & 제외한 카드 인사이트" />
        <CardInsights input={input} />
      </div>
      <div className="space-y-3">
        <SubHeader
          label="05"
          title="MEA 4트랙 × 7학과군 지도 — 지금 나의 위치"
        />
        <TrackMap input={input} />
      </div>
    </section>
  );
}
