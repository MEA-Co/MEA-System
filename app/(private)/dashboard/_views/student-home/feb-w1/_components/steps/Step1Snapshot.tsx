'use client';

import { Plus, X } from 'lucide-react';
import { useState } from 'react';

import { Input } from '@/components/ui/input';

import { CONFIDENCE_LABELS, PARENT_OPTIONS } from '../../_lib/content';
import {
  CLUSTERS,
  type Department,
  FAMILIES,
  FAMILY_ORDER,
  matchDepartment,
  searchDepartments,
} from '../../_lib/taxonomy';
import type { Interest, ParentAlignment } from '../../_lib/types';
import type { StepProps } from '../InputFlow';
import { Block, ChoiceChip, StepHeading } from '../ui';

const MAX_INTERESTS = 2;
const MAX_FAMILIES = 2;

export function Step1Snapshot({ input, update }: StepProps) {
  const s = input.step1;
  const [query, setQuery] = useState('');
  const results = searchDepartments(query).filter(
    (dept) => !s.interests.some((item) => item.departmentId === dept.id),
  );
  const full = s.interests.length >= MAX_INTERESTS;

  const patch = (next: Partial<typeof s>) =>
    update((prev) => ({ ...prev, step1: { ...prev.step1, ...next } }));

  const addInterest = (interest: Interest) => {
    update((prev) => {
      const list = prev.step1.interests;
      if (
        list.length >= MAX_INTERESTS ||
        list.some((item) => item.label === interest.label)
      )
        return prev;
      return {
        ...prev,
        step1: {
          ...prev.step1,
          interests: [...list, interest],
          interestUnsure: false,
        },
      };
    });
    setQuery('');
  };

  const addFromDepartment = (dept: Department) =>
    addInterest({
      label: dept.name,
      departmentId: dept.id,
      clusterId: dept.clusterId,
    });

  const addFreeText = () => {
    const text = query.trim();
    if (!text) return;
    const matched = matchDepartment(text);
    addInterest({
      label: text,
      departmentId: matched?.id ?? null,
      clusterId: matched?.clusterId ?? null,
    });
  };

  return (
    <div className="space-y-5">
      <StepHeading
        step="Step 1"
        title="지금 내 마음 — 30초 비포 스냅샷"
        description="정답은 없어요. 지금 떠오르는 대로 가볍게 눌러 주세요. 오늘 마지막에 '처음 마음'과 비교해 볼 거예요."
        time="1분"
      />

      <Block
        title="떠오르는 관심 분야·학과가 있나요?"
        hint="0~2개. 검색해서 고르거나 직접 입력(Enter)해도 돼요."
        required
      >
        {s.interests.length ? (
          <div className="flex flex-wrap gap-2">
            {s.interests.map((item) => (
              <span
                key={item.label}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-3 py-1.5 text-sm font-semibold text-brand-foreground"
              >
                {item.label}
                {item.clusterId ? (
                  <span className="text-[11px] font-medium opacity-70">
                    {CLUSTERS[item.clusterId].name}
                  </span>
                ) : null}
                <button
                  type="button"
                  aria-label={`${item.label} 삭제`}
                  onClick={() =>
                    patch({
                      interests: s.interests.filter(
                        (i) => i.label !== item.label,
                      ),
                    })
                  }
                  className="rounded-full p-0.5 hover:bg-black/10"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>
        ) : null}
        <div className="flex gap-2">
          <Input
            value={query}
            disabled={full}
            placeholder={
              full ? '최대 2개까지 고를 수 있어요' : '예: 생명공학, 심리, 경영…'
            }
            aria-label="관심 학과 검색 또는 직접 입력"
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
                event.preventDefault();
                addFreeText();
              }
            }}
          />
          <button
            type="button"
            onClick={addFreeText}
            disabled={full || !query.trim()}
            className="inline-flex h-10 shrink-0 items-center gap-1 rounded-md border px-3 text-sm font-medium hover:bg-muted disabled:opacity-40"
          >
            <Plus className="size-4" aria-hidden="true" />
            추가
          </button>
        </div>
        {results.length && !full ? (
          <div className="flex flex-wrap gap-1.5">
            {results.map((dept) => (
              <button
                key={dept.id}
                type="button"
                onClick={() => addFromDepartment(dept)}
                className="rounded-lg border bg-background px-2.5 py-1 text-xs hover:bg-muted"
              >
                {dept.name}
                <span className="ml-1 text-muted-foreground">
                  · {CLUSTERS[dept.clusterId].name}
                </span>
              </button>
            ))}
          </div>
        ) : null}
        <ChoiceChip
          selected={s.interestUnsure}
          onClick={() =>
            patch({ interestUnsure: !s.interestUnsure, interests: [] })
          }
        >
          🤔 아직 잘 모르겠어요
        </ChoiceChip>
      </Block>

      <Block
        title="익숙한 6계열 중 지금 끌리는 것은?"
        hint="0~2개. 학교에서 흔히 쓰는 계열 이름이에요."
        required
      >
        <div className="flex flex-wrap gap-2">
          {FAMILY_ORDER.map((family) => {
            const selected = s.families.includes(family);
            return (
              <ChoiceChip
                key={family}
                selected={selected}
                disabled={!selected && s.families.length >= MAX_FAMILIES}
                onClick={() =>
                  patch({
                    families: selected
                      ? s.families.filter((f) => f !== family)
                      : [...s.families, family],
                    familyUnsure: false,
                  })
                }
              >
                {FAMILIES[family].name}
              </ChoiceChip>
            );
          })}
          <ChoiceChip
            selected={s.familyUnsure}
            onClick={() =>
              patch({ familyUnsure: !s.familyUnsure, families: [] })
            }
          >
            아직 모르겠어요
          </ChoiceChip>
        </div>
      </Block>

      <Block title="지금 진로 확신도는?" required>
        <div className="space-y-2">
          <input
            type="range"
            min={1}
            max={5}
            step={1}
            value={s.confidence}
            onChange={(event) =>
              patch({ confidence: Number(event.target.value) })
            }
            aria-label="진로 확신도"
            aria-valuetext={`${s.confidence}점 ${CONFIDENCE_LABELS[s.confidence]}`}
            className="w-full accent-[var(--brand-foreground)]"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>1 전혀 모르겠음</span>
            <span className="text-sm font-bold text-foreground">
              {s.confidence}점 · {CONFIDENCE_LABELS[s.confidence]}
            </span>
            <span>5 확고함</span>
          </div>
        </div>
      </Block>

      <Block title="부모님(보호자)이 바라는 방향은?" required>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(PARENT_OPTIONS) as ParentAlignment[]).map((option) => (
            <ChoiceChip
              key={option}
              selected={s.parent === option}
              onClick={() => patch({ parent: option })}
            >
              {PARENT_OPTIONS[option]}
            </ChoiceChip>
          ))}
        </div>
        {s.parent === 'different' ? (
          <Input
            value={s.parentNote}
            maxLength={100}
            placeholder="(선택) 어떻게 다른지 한 줄로 — 예: 부모님은 교대를 권하세요"
            aria-label="부모님 희망 메모"
            onChange={(event) => patch({ parentNote: event.target.value })}
          />
        ) : null}
      </Block>
    </div>
  );
}
