'use client';

import { createContext, type ReactNode, useContext, useMemo } from 'react';

type WeeklyMode = {
  /** 브라우저 저장 키를 사용자별로 나누기 위한 계정 ID (화면에는 표시하지 않음) */
  userId: string;
  /** 학생 화면 체험하기의 내부 점검 도구 표시 여부 */
  staff: boolean;
  onOpenInput: () => void;
  onOpenReport: () => void;
};

const WeeklyModeContext = createContext<WeeklyMode | null>(null);

export function WeeklyModeProvider({
  userId,
  staff,
  children,
  onOpenInput,
  onOpenReport,
}: WeeklyMode & { children: ReactNode }) {
  const value = useMemo(
    () => ({ userId, staff, onOpenInput, onOpenReport }),
    [userId, staff, onOpenInput, onOpenReport],
  );
  return (
    <WeeklyModeContext.Provider value={value}>
      {children}
    </WeeklyModeContext.Provider>
  );
}

export function useWeeklyMode() {
  const mode = useContext(WeeklyModeContext);
  if (!mode) throw new Error('WeeklyModeProvider가 필요합니다.');
  return mode;
}

/** 학생 홈 본문의 인풋·CSR 화면을 전환한다. */
export function useWeeklyNavigation() {
  const { onOpenInput, onOpenReport } = useWeeklyMode();
  return {
    openInput: onOpenInput,
    openReport: onOpenReport,
  };
}
