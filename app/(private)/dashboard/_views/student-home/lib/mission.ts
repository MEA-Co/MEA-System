import type { WeeklyStatus } from '@/app/(private)/dashboard/_views/student-home/feb-w1/_lib/progress';

/**
 * 학생에게 보여 주는 '지금 해야 할 미션'.
 */
export const MISSION = {
  title: '2월 1주차: 계열, 학과 그리고 진로',
  summary:
    '선배들이 대학에서 붙잡고 있는 질문을 고르다 보면 내 방향이 보여요. 학과는 열어 두고, 바꾸기 어려운 과목 트랙만 안전하게 잡아요.',
  minutes: 10,
};

export function isReportOpen(status: WeeklyStatus) {
  return status === 'report_ready' || status === 'done';
}
