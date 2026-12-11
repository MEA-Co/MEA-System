import { completedSteps, isInputComplete } from './logic';
import type { KeepState, WeeklyInput } from './types';

export type WeeklyStatus =
  'not_started' | 'in_progress' | 'report_ready' | 'done';

export const WEEKLY_STATUS_META: Record<
  WeeklyStatus,
  { label: string; variant: 'subtle' | 'highlight' | 'default' | 'success' }
> = {
  not_started: { label: '시작 전', variant: 'subtle' },
  in_progress: { label: '작성 중', variant: 'highlight' },
  report_ready: { label: '리포트 확인 가능', variant: 'default' },
  done: { label: '완료', variant: 'success' },
};

/**
 * 2월 1주차 진행 상태.
 * 시작 전(입력 없음) → 작성 중(6단계 미완료) → 리포트 확인 가능(인풋 완료) → 완료(CSR 킵 확정).
 */
export function weeklyStatus(
  input: WeeklyInput,
  keep: KeepState,
): WeeklyStatus {
  if (input.updatedAt === null) return 'not_started';
  if (!isInputComplete(input)) return 'in_progress';
  return keep.confirmed ? 'done' : 'report_ready';
}

export function weeklyProgress(input: WeeklyInput) {
  return completedSteps(input).filter(Boolean).length;
}
