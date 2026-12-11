import { CONFIDENCE_LABELS, PARENT_OPTIONS } from '../_lib/content';
import { rankedClusters } from '../_lib/logic';
import { CLUSTERS, FAMILIES } from '../_lib/taxonomy';
import type { WeeklyInput } from '../_lib/types';

export function BeforeAfter({ input }: { input: WeeklyInput }) {
  const s1 = input.step1;
  const top = rankedClusters(input).slice(0, 2);
  const interests =
    s1.interests.map((item) => item.label).join(', ') ||
    (s1.interestUnsure ? '아직 잘 모르겠어요' : '—');
  const families =
    s1.families.map((family) => FAMILIES[family].name).join(', ') ||
    (s1.familyUnsure ? '아직 모르겠어요' : '—');

  return (
    <div className="grid items-stretch gap-2 sm:grid-cols-[1fr_auto_1fr]">
      <div className="rounded-2xl border bg-card p-4">
        <p className="text-xs font-bold text-muted-foreground">
          BEFORE · 처음 마음
        </p>
        <dl className="mt-2 space-y-1.5 text-sm">
          <div>
            <dt className="inline text-muted-foreground">관심 </dt>
            <dd className="inline font-semibold">{interests}</dd>
          </div>
          <div>
            <dt className="inline text-muted-foreground">끌리는 계열 </dt>
            <dd className="inline font-semibold">{families}</dd>
          </div>
          <div>
            <dt className="inline text-muted-foreground">확신도 </dt>
            <dd className="inline font-semibold">
              {s1.confidence}점 ({CONFIDENCE_LABELS[s1.confidence]})
            </dd>
          </div>
        </dl>
      </div>
      <div
        className="flex items-center justify-center text-2xl"
        aria-hidden="true"
      >
        <span className="rotate-90 sm:rotate-0">➜</span>
      </div>
      <div className="rounded-2xl border-2 border-brand-foreground/70 bg-brand/15 p-4">
        <p className="text-xs font-bold text-muted-foreground">
          AFTER · 선배 카드 탐색 후
        </p>
        {input.step2.picks.length ? (
          <ol className="mt-2 space-y-1.5 text-sm">
            {top.map((item, index) => (
              <li key={item.clusterId} className="font-semibold">
                {index + 1}위 {CLUSTERS[item.clusterId].emoji}{' '}
                {CLUSTERS[item.clusterId].name}{' '}
                <span className="font-normal text-muted-foreground">
                  ({item.score}점)
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">
            아직 카드 결과가 없어요.
          </p>
        )}
      </div>
      <p className="text-[13px] text-muted-foreground sm:col-span-3">
        👪 부모님 희망:{' '}
        <strong className="text-foreground">
          {s1.parent ? PARENT_OPTIONS[s1.parent] : '—'}
        </strong>
        {s1.parent === 'different'
          ? ` — 차이가 있어요${s1.parentNote.trim() ? `: ${s1.parentNote.trim()}` : ''}. CSR에서 컨설턴트가 함께 정리해 드려요.`
          : ''}
      </p>
    </div>
  );
}
