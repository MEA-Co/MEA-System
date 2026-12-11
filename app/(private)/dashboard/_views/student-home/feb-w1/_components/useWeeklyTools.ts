'use client';

import { toast } from '@/components/ui/toast';

import { sampleInput } from '../_lib/sample';
import { useKeepState, useWeeklyInput } from '../_lib/storage';

/** 샘플 채우기는 운영진 전용 UI에서, 계정별 초기화는 학생도 사용한다. */
export function useWeeklyTools() {
  const {
    setValue,
    input,
    clear: clearInput,
    hasStored: hasInput,
  } = useWeeklyInput();
  const { clear: clearKeep, hasStored: hasKeep } = useKeepState();

  const fillSample = ({ confirm = true }: { confirm?: boolean } = {}) => {
    if (
      confirm &&
      input.updatedAt !== null &&
      !window.confirm('지금 입력한 내용을 샘플 학생 데이터로 덮어쓸까요?')
    )
      return false;
    const ok = setValue(sampleInput());
    toast.add({
      type: ok ? 'success' : 'error',
      title: ok
        ? '샘플 학생 데이터로 채웠어요.'
        : '브라우저 저장소에 저장하지 못했어요.',
      timeout: 3000,
    });
    return ok;
  };

  const reset = () => {
    if (
      !window.confirm('입력과 CSR 킵 항목을 모두 지우고 처음부터 시작할까요?')
    )
      return false;
    const inputCleared = clearInput();
    const keepCleared = clearKeep();
    const ok = inputCleared && keepCleared;
    toast.add({
      type: ok ? 'success' : 'error',
      title: ok
        ? '처음부터 다시 시작해요.'
        : '일부 데이터를 지우지 못했어요. 다시 시도해 주세요.',
      timeout: 2500,
    });
    return ok;
  };

  return { fillSample, reset, hasProgress: hasInput || hasKeep };
}
