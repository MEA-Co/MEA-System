'use client';

import { Plus, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

import { EXPERIENCE_TYPES, PARENT_QUESTION } from '../../_lib/content';
import type { Experience, ExperienceType } from '../../_lib/types';
import type { StepProps } from '../InputFlow';
import {
  Block,
  ChoiceChip,
  Collapsible,
  CopyButton,
  ScaleButtons,
  StepHeading,
} from '../ui';

const MAX_EXTRAS = 2;

function ExperienceFields({
  value,
  onChange,
  idPrefix,
}: {
  value: Experience;
  onChange: (next: Experience) => void;
  idPrefix: string;
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label="경험 유형">
        {(Object.keys(EXPERIENCE_TYPES) as ExperienceType[]).map((type) => (
          <ChoiceChip
            key={type}
            selected={value.type === type}
            className="min-h-9 py-1.5"
            onClick={() => onChange({ ...value, type })}
          >
            {EXPERIENCE_TYPES[type]}
          </ChoiceChip>
        ))}
      </div>
      <Input
        value={value.title}
        maxLength={100}
        placeholder="제목이나 내용 — 예: 『이기적 유전자』, 과학 시간 세포 관찰 실험"
        aria-label={`${idPrefix} 제목`}
        onChange={(event) => onChange({ ...value, title: event.target.value })}
      />
      <Textarea
        value={value.why}
        maxLength={150}
        placeholder="왜 기억에 남았나요? 한 줄이면 충분해요."
        aria-label={`${idPrefix} 기억에 남은 이유`}
        onChange={(event) => onChange({ ...value, why: event.target.value })}
      />
    </div>
  );
}

export function Step4Experience({ input, update }: StepProps) {
  const s = input.step4;
  const patch = (next: Partial<typeof s>) =>
    update((prev) => ({ ...prev, step4: { ...prev.step4, ...next } }));

  return (
    <div className="space-y-5">
      <StepHeading
        step="Step 4"
        title="내 경험 1개 가볍게 얹기"
        description="딱 하나만 있으면 돼요. 거창하지 않아도 오래 기억에 남은 장면이면 충분해요."
        time="1~2분"
      />

      <Block title="기억에 남는 경험 딱 1개" required>
        <ExperienceFields
          value={s.main}
          idPrefix="대표 경험"
          onChange={(main) => patch({ main })}
        />
      </Block>

      <Collapsible
        summary={
          <span>
            ➕ 더 적고 싶다면 (선택) — 추가 경험 · 진로적성검사 · 부모님 이야기
          </span>
        }
        defaultOpen={s.extrasOpen}
      >
        <div className="space-y-5">
          <div className="space-y-3">
            <p className="text-sm font-semibold">추가 경험 (최대 2개)</p>
            {s.extras.map((extra, index) => (
              <div key={index} className="space-y-2 rounded-xl border p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted-foreground">
                    추가 경험 {index + 1}
                  </span>
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() =>
                      patch({ extras: s.extras.filter((_, i) => i !== index) })
                    }
                  >
                    <Trash2 aria-hidden="true" />
                    삭제
                  </Button>
                </div>
                <ExperienceFields
                  value={extra}
                  idPrefix={`추가 경험 ${index + 1}`}
                  onChange={(next) =>
                    patch({
                      extras: s.extras.map((item, i) =>
                        i === index ? next : item,
                      ),
                    })
                  }
                />
              </div>
            ))}
            {s.extras.length < MAX_EXTRAS ? (
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  patch({
                    extrasOpen: true,
                    extras: [...s.extras, { type: null, title: '', why: '' }],
                  })
                }
              >
                <Plus aria-hidden="true" />
                경험 추가
              </Button>
            ) : null}
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold">진로적성검사·상담 결과</p>
            <div className="grid gap-2 sm:grid-cols-2">
              <Input
                value={s.aptitude.name}
                maxLength={50}
                placeholder="검사명 — 예: 중3 진로적성검사"
                aria-label="검사명"
                onChange={(event) =>
                  patch({
                    aptitude: { ...s.aptitude, name: event.target.value },
                  })
                }
              />
              <Input
                value={s.aptitude.result}
                maxLength={100}
                placeholder="결과 — 예: 탐구형·사회형 높음"
                aria-label="검사 결과"
                onChange={(event) =>
                  patch({
                    aptitude: { ...s.aptitude, result: event.target.value },
                  })
                }
              />
            </div>
            <ScaleButtons
              ariaLabel="검사 결과 동의 정도"
              value={s.aptitude.agreement}
              labels={['동의 안 함', '매우 동의']}
              onChange={(agreement) =>
                patch({ aptitude: { ...s.aptitude, agreement } })
              }
            />
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold">주변인(부모님) 평가</p>
            <div className="flex flex-wrap items-center gap-2 rounded-xl bg-muted/60 p-3">
              <p className="min-w-0 flex-1 text-sm leading-6">
                💬 이렇게 물어보세요: {PARENT_QUESTION}
              </p>
              <CopyButton text={PARENT_QUESTION} label="질문" size="xs" />
            </div>
            <Textarea
              value={s.parentView.content}
              maxLength={200}
              placeholder="부모님이 해 주신 말을 적어 주세요."
              aria-label="부모님 평가 내용"
              onChange={(event) =>
                patch({
                  parentView: { ...s.parentView, content: event.target.value },
                })
              }
            />
            <ScaleButtons
              ariaLabel="부모님 평가 동의 정도"
              value={s.parentView.agreement}
              labels={['동의 안 함', '매우 동의']}
              onChange={(agreement) =>
                patch({ parentView: { ...s.parentView, agreement } })
              }
            />
          </div>
        </div>
      </Collapsible>
    </div>
  );
}
