'use client';

import { Archive, ArrowRight, RotateCcw, Sparkles } from 'lucide-react';

import { useWeeklyTools } from '@/app/(private)/dashboard/_views/student-home/feb-w1/_components/useWeeklyTools';
import { STEP_COUNT } from '@/app/(private)/dashboard/_views/student-home/feb-w1/_lib/logic';
import {
  useWeeklyMode,
  useWeeklyNavigation,
} from '@/app/(private)/dashboard/_views/student-home/feb-w1/_lib/mode';
import {
  WEEKLY_STATUS_META,
  type WeeklyStatus,
} from '@/app/(private)/dashboard/_views/student-home/feb-w1/_lib/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

import { isReportOpen, MISSION } from '../lib/mission';

const STATUS_COPY: Record<WeeklyStatus, string> = {
  not_started: MISSION.summary,
  in_progress:
    '하던 곳부터 이어서 할 수 있어요. 입력한 내용은 자동으로 저장돼요.',
  report_ready:
    '내 진로 지도 리포트가 준비됐어요. 마음에 드는 멘토·연구실·탐구 주제를 킵하고 확정해 보세요.',
  done: '미션을 완료했어요! 내 기록이 누적 기록에 쌓였고, 리포트는 언제든 다시 볼 수 있어요.',
};

const bigButton = 'h-12 px-6 text-base';

/** 지금 해야 할 미션 카드 1개 */
export function MissionCard({
  status,
  progress,
  onShowArchive,
}: {
  status: WeeklyStatus;
  progress: number;
  onShowArchive: () => void;
}) {
  const { staff } = useWeeklyMode();
  const { openInput, openReport } = useWeeklyNavigation();
  const tools = useWeeklyTools();
  const meta = WEEKLY_STATUS_META[status];
  const reportOpen = isReportOpen(status);

  return (
    <div className="space-y-2">
      <Card variant="accent">
        <CardHeader variant="emphasis">
          <CardDescription className="flex flex-wrap items-center gap-2">
            지금 해야 할 미션
            <Badge variant={meta.variant}>{meta.label}</Badge>
          </CardDescription>
          <CardTitle className="text-2xl break-keep">{MISSION.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <p className="leading-6 break-keep text-muted-foreground">
            {STATUS_COPY[status]}
          </p>

          {status === 'not_started' ? (
            <p className="text-sm font-medium">⏱ 약 {MISSION.minutes}분</p>
          ) : null}

          {status === 'in_progress' ? (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>진행 단계</span>
                <span className="font-semibold tabular-nums">
                  {progress}/{STEP_COUNT}
                </span>
              </div>
              <div
                className="h-2 overflow-hidden rounded-full bg-muted"
                role="progressbar"
                aria-label="미션 진행률"
                aria-valuemin={0}
                aria-valuemax={STEP_COUNT}
                aria-valuenow={progress}
              >
                <div
                  className="h-full rounded-full bg-brand transition-[width] duration-500"
                  style={{ width: `${(progress / STEP_COUNT) * 100}%` }}
                />
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-2">
            {reportOpen ? (
              <>
                <Button onClick={openReport} size="lg" className={bigButton}>
                  리포트 보기
                  <ArrowRight />
                </Button>
                <Button onClick={openInput} variant="outline">
                  입력 다시 보기
                </Button>
                <Button variant="ghost" onClick={onShowArchive}>
                  <Archive />내 누적 기록 보기
                </Button>
              </>
            ) : (
              <Button onClick={openInput} size="lg" className={bigButton}>
                {status === 'in_progress' ? '이어서 하기' : '시작하기'}
                <ArrowRight />
              </Button>
            )}
            {tools.hasProgress ? (
              <Button size="sm" variant="ghost" onClick={() => tools.reset()}>
                <RotateCcw aria-hidden="true" />
                초기화
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>

      {staff ? (
        <div className="flex flex-wrap items-center justify-end gap-1.5 text-xs text-muted-foreground">
          <span>점검 도구 · 학생에게는 보이지 않아요</span>
          <Button size="xs" variant="ghost" onClick={() => tools.fillSample()}>
            <Sparkles />
            샘플 채우기
          </Button>
        </div>
      ) : null}
    </div>
  );
}
