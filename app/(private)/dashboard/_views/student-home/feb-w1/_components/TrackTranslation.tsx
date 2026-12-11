'use client';

import { cn } from '@/lib/utils';

import { translation } from '../_lib/logic';
import {
  CLUSTERS,
  FAMILIES,
  FAMILY_ORDER,
  josa,
  TRACK_ORDER,
  TRACKS,
} from '../_lib/taxonomy';
import type { WeeklyInput } from '../_lib/types';

import { Collapsible } from './ui';

/** 6계열 → MEA 4트랙 개인화 번역 카드 (학생 화면: 트랙 코드 미노출) */
export function TrackTranslationCard({ input }: { input: WeeklyInput }) {
  const t = translation(input);
  const families = t.familyNames.join('·');
  const tracks = t.familyTracks.map((id) => `'${TRACKS[id].name}'`).join(', ');
  const recommended = t.recommended ? TRACKS[t.recommended].name : null;

  return (
    <div className="space-y-3 rounded-2xl border-2 border-brand-foreground/80 bg-brand/15 p-4 sm:p-5">
      <p className="text-xs font-bold tracking-wide text-muted-foreground">
        🔁 내 계열, 실제 과목 트랙으로 번역하면?
      </p>
      {families ? (
        <p className="text-[15px] leading-7">
          처음에 고른 <strong>{families}</strong>
          {josa(families, '은', '는')}{' '}
          {t.familyTracks.length > 1 ? (
            <>
              실제 선택과목에서는 <strong>{tracks}</strong> 트랙으로 나뉘어요.
            </>
          ) : (
            <>
              선택과목 기준으로 <strong>{tracks}</strong> 트랙이에요.
            </>
          )}
        </p>
      ) : (
        <p className="text-[15px] leading-7">
          처음엔 끌리는 계열을 고르지 않았어요. 대신 선배 카드 결과로 내 트랙을
          찾아봤어요.
        </p>
      )}
      {recommended ? (
        <p className="text-lg leading-8 font-bold">
          지금 내 결과는 <span className="bg-brand px-1">{recommended}</span>{' '}
          트랙에 가장 가까워요!
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">
          선배 카드를 고르면 가장 가까운 트랙을 알려 드려요.
        </p>
      )}
      {!t.matchesFamily && recommended ? (
        <p className="rounded-xl bg-background/70 px-3 py-2 text-[13px] leading-5">
          💡 처음 고른 계열과 다른 트랙이 나왔어요. 선배 카드에서 새로 발견한
          방향일 수 있어요. 오늘은 둘 중 무엇을 잠정 트랙으로 둘지 정해 봐요.
        </p>
      ) : null}
      {t.notes.map((note) => (
        <p key={note} className="text-[13px] leading-5 text-muted-foreground">
          · {note}
        </p>
      ))}
      <ParentTrackTable
        highlightFamilies={input.step1.families}
        highlightTrack={t.recommended}
      />
    </div>
  );
}

/** 학부모용 6계열 ↔ 4트랙 대응표 */
export function ParentTrackTable({
  highlightFamilies = [],
  highlightTrack = null,
}: {
  highlightFamilies?: string[];
  highlightTrack?: string | null;
}) {
  return (
    <Collapsible
      summary="👨‍👩‍👧 학부모님용 · 표준 6계열 ↔ MEA 4트랙 대응표"
      className="bg-background/80"
    >
      <p className="mb-3 text-[13px] leading-5 text-muted-foreground">
        학과는 언제든 바뀔 수 있지만, 고1 과목 선택 이후 바꾸기 어려운 건
        &lsquo;선택과목 트랙&rsquo;이에요. MEA는 익숙한 6계열을 실제 과목 장벽
        기준인 4개 트랙으로 다시 묶어 안내해요.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] border-collapse text-[13px]">
          <thead>
            <tr>
              <th className="border bg-muted px-2 py-1.5 text-left">
                표준 6계열
              </th>
              {TRACK_ORDER.map((id) => (
                <th
                  key={id}
                  className={cn(
                    'border bg-muted px-2 py-1.5 text-center',
                    highlightTrack === id && 'bg-brand text-brand-foreground',
                  )}
                >
                  {TRACKS[id].name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {FAMILY_ORDER.map((family) => (
              <tr
                key={family}
                className={cn(
                  highlightFamilies.includes(family) && 'bg-brand/15',
                )}
              >
                <td className="border px-2 py-1.5 font-medium">
                  {FAMILIES[family].name}
                </td>
                {TRACK_ORDER.map((id) => (
                  <td key={id} className="border px-2 py-1.5 text-center">
                    {FAMILIES[family].tracks.includes(id) ? '●' : ''}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="mt-3 space-y-1 text-[12px] leading-5 text-muted-foreground">
        {TRACK_ORDER.map((id) => (
          <li key={id}>
            <strong className="text-foreground">{TRACKS[id].name}</strong>:{' '}
            {TRACKS[id].summary} — 학과군{' '}
            {Object.values(CLUSTERS)
              .filter((cluster) => cluster.track === id)
              .map((cluster) => cluster.name)
              .join(', ')}
          </li>
        ))}
      </ul>
    </Collapsible>
  );
}
