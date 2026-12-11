'use client';

import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';

import { CsrReport } from '@/app/(private)/dashboard/_views/student-home/feb-w1/_components/csr/CsrReport';
import { InputFlow } from '@/app/(private)/dashboard/_views/student-home/feb-w1/_components/InputFlow';
import { WeeklyModeProvider } from '@/app/(private)/dashboard/_views/student-home/feb-w1/_lib/mode';
import {
  weeklyProgress,
  weeklyStatus,
} from '@/app/(private)/dashboard/_views/student-home/feb-w1/_lib/progress';
import {
  useHydrated,
  useKeepState,
  useWeeklyInput,
} from '@/app/(private)/dashboard/_views/student-home/feb-w1/_lib/storage';
import {
  CollectionHeader,
  CollectionLoadingState,
} from '@/components/patterns/collection';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { MemoryArchive } from './components/MemoryArchive';
import { MissionCard } from './components/MissionCard';

/**
 * 학생 홈 (`home`) 및 학생 화면 체험하기 (`student-preview`) 공통 화면.
 * 기존 멘토라운드(MentorRoundView)는 코드를 보존한 채 이 화면으로 대체했다 (D-020).
 * DB 연계 없이 브라우저에 저장된 미션(내부: 2월 1주차) 기록을 읽는다.
 */
export function StudentHomeView({
  userId,
  preview = false,
}: {
  userId: string;
  preview?: boolean;
}) {
  const [mode, setMode] = useState<'home' | 'input' | 'csr'>('home');
  const changeMode = (next: typeof mode) => {
    setMode(next);
    window.scrollTo({ top: 0 });
  };

  return (
    <WeeklyModeProvider
      userId={userId}
      staff={preview}
      onOpenInput={() => changeMode('input')}
      onOpenReport={() => changeMode('csr')}
    >
      <div hidden={mode !== 'home'}>
        <StudentHome />
      </div>
      {mode !== 'home' ? (
        <section className="min-w-0 space-y-4">
          <Button
            variant="ghost"
            onClick={() => changeMode('home')}
            className="print:hidden"
          >
            <ArrowLeft aria-hidden="true" />
            돌아가기
          </Button>
          {mode === 'input' ? (
            <InputFlow />
          ) : (
            <CsrReport onReset={() => changeMode('home')} />
          )}
        </section>
      ) : null}
    </WeeklyModeProvider>
  );
}

function StudentHome() {
  const hydrated = useHydrated();
  const { input } = useWeeklyInput();
  const { keep } = useKeepState();
  const [tab, setTab] = useState('mission');
  const status = weeklyStatus(input, keep);

  return (
    <section className="min-w-0 space-y-5">
      <CollectionHeader
        id="student-home-heading"
        title="홈"
        description="메아가 안내하는 미션을 하나씩 해 나가면, 내 진로 기록이 차곡차곡 쌓여요."
      />
      {hydrated ? (
        <Tabs value={tab} onValueChange={(value) => setTab(String(value))}>
          <TabsList className="h-auto max-w-full flex-wrap">
            <TabsTrigger value="mission">지금 할 일</TabsTrigger>
            <TabsTrigger value="archive">내 누적 기록</TabsTrigger>
          </TabsList>
          <TabsContent value="mission" className="max-w-2xl">
            <MissionCard
              status={status}
              progress={weeklyProgress(input)}
              onShowArchive={() => setTab('archive')}
            />
          </TabsContent>
          <TabsContent value="archive">
            <MemoryArchive input={input} keep={keep} status={status} />
          </TabsContent>
        </Tabs>
      ) : (
        <CollectionLoadingState label="지금 할 일을 불러오는 중" />
      )}
    </section>
  );
}
