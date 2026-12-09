'use client';

import {
  ArchiveRestore,
  ArrowLeft,
  FileText,
  LoaderCircle,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import useSWR, { useSWRConfig } from 'swr';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/toast';
import type { StudentDocument } from '@/lib/student-info/types';
import { cn } from '@/lib/utils';

import { errorMessage, isErrorCode, studentInfoApi } from '../_lib/api';
import { SWR_MANUAL_ONLY, usePagedList } from '../_lib/use-paged-list';

import { ConfirmDialog } from './ConfirmDialog';
import { DocumentEditor } from './DocumentEditor';
import { DocumentReader } from './DocumentReader';
import {
  DocumentTimeline,
  EMPTY_FILTERS,
  type TimelineFilters,
} from './DocumentTimeline';
import { StudentFormDialog } from './StudentFormDialog';

const PAGE_SIZE = 30;

type Mode =
  | { kind: 'read' }
  | { kind: 'create'; nonce: number }
  | { kind: 'edit'; doc: StudentDocument };

export function StudentWorkspace({
  studentId,
  initialDocId,
}: {
  studentId: string;
  initialDocId: string | null;
}) {
  const router = useRouter();
  const { mutate } = useSWRConfig();
  const [selectedId, setSelectedId] = useState<string | null>(initialDocId);
  const [mode, setMode] = useState<Mode>({ kind: 'read' });
  const [filters, setFilters] = useState<TimelineFilters>(EMPTY_FILTERS);
  const [dirty, setDirty] = useState(false);
  const [pendingLeave, setPendingLeave] = useState<(() => void) | null>(null);
  const [studentFormOpen, setStudentFormOpen] = useState(false);
  const [studentDeleteOpen, setStudentDeleteOpen] = useState(false);
  const [studentRestoring, setStudentRestoring] = useState(false);

  // ---- 학생 ----
  const studentQuery = useSWR(
    ['student-info:student', studentId],
    () => studentInfoApi.getStudent(studentId),
    SWR_MANUAL_ONLY,
  );
  const student = studentQuery.data;
  const studentDeleted = Boolean(student?.deleted_at);

  // ---- 문서 목록 (content 없는 요약) ----
  const listParams = new URLSearchParams({
    limit: String(PAGE_SIZE),
    state: filters.trash ? 'deleted' : 'active',
  });
  if (filters.q) {
    listParams.set('q', filters.q);
    listParams.set('search_in', filters.searchIn);
  }
  if (filters.week !== null)
    listParams.set('week_number', String(filters.week));
  if (studentDeleted) listParams.set('include_deleted_student', 'true');
  const documents = usePagedList(
    student ? `student-info:documents:${studentId}?${listParams}` : null,
    (offset) => {
      const params = new URLSearchParams(listParams);
      params.set('offset', String(offset));
      return studentInfoApi.listDocuments(studentId, params);
    },
  );

  // ---- 선택된 문서 상세 (본문 포함) ----
  const docQuery = useSWR(
    selectedId ? ['student-info:document', selectedId] : null,
    ([, id]: [string, string]) => studentInfoApi.getDocument(id),
    SWR_MANUAL_ONLY,
  );
  const doc =
    docQuery.data && docQuery.data.id === selectedId ? docQuery.data : null;
  const docForeign = doc !== null && doc.student_id !== studentId;

  // ---- URL(?doc=) 동기화: 기록을 쌓지 않도록 replaceState 사용 ----
  const urlDocId = mode.kind === 'create' ? null : selectedId;
  useEffect(() => {
    const url = new URL(window.location.href);
    if (urlDocId) url.searchParams.set('doc', urlDocId);
    else url.searchParams.delete('doc');
    if (url.href !== window.location.href)
      window.history.replaceState(null, '', url);
  }, [urlDocId]);

  // ---- 미저장 이탈 보호 (새로고침·탭 닫기·전체 페이지 이동) ----
  const editing = mode.kind !== 'read';
  const unsaved = editing && dirty;
  useEffect(() => {
    if (!unsaved) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [unsaved]);

  /** 편집 중 변경이 있으면 확인 후 실행한다. */
  function guard(action: () => void) {
    if (unsaved) setPendingLeave(() => action);
    else action();
  }

  function leaveEditor() {
    setMode({ kind: 'read' });
    setDirty(false);
  }

  function select(id: string) {
    guard(() => {
      leaveEditor();
      setSelectedId(id);
    });
  }

  function startCreate() {
    guard(() => {
      setDirty(false);
      setMode({ kind: 'create', nonce: Date.now() });
    });
  }

  function backToTimeline() {
    guard(() => {
      leaveEditor();
      setSelectedId(null);
    });
  }

  /** 저장·삭제·복구 응답을 상세 캐시에 반영한다. null이면 서버에서 다시 읽는다. */
  function cacheDocument(next: StudentDocument) {
    void mutate(['student-info:document', next.id], next, {
      revalidate: false,
    });
  }

  function onDocChanged(next: StudentDocument | null) {
    if (next) cacheDocument(next);
    else void docQuery.mutate();
    void documents.reload();
  }

  async function restoreStudent() {
    if (!student || studentRestoring) return;
    setStudentRestoring(true);
    try {
      const restored = await studentInfoApi.restoreStudent(
        student.id,
        student.revision,
      );
      void studentQuery.mutate(restored, { revalidate: false });
      toast.add({
        type: 'success',
        title: '학생을 복구했어요.',
        timeout: 3000,
      });
    } catch (cause) {
      toast.add({
        type: 'error',
        title: errorMessage(cause, '복구하지 못했어요.'),
        timeout: 7000,
      });
      if (isErrorCode(cause, 'REVISION_CONFLICT')) void studentQuery.mutate();
    } finally {
      setStudentRestoring(false);
    }
  }

  // ---- 학생 로딩/오류 ----
  if (!student) {
    if (studentQuery.error) {
      const notFound = isErrorCode(studentQuery.error, 'NOT_FOUND');
      return (
        <div className="mx-auto w-full max-w-xl px-4 py-16">
          <Empty>
            <EmptyHeader>
              <EmptyTitle>
                {notFound
                  ? '학생을 찾을 수 없어요.'
                  : '학생 정보를 불러오지 못했어요.'}
              </EmptyTitle>
              <EmptyDescription>
                {notFound
                  ? '주소가 올바른지 확인해 주세요.'
                  : errorMessage(
                      studentQuery.error,
                      '잠시 후 다시 시도해 주세요.',
                    )}
              </EmptyDescription>
            </EmptyHeader>
            <div className="flex gap-2">
              <Button variant="outline" render={<Link href="/student-info" />}>
                학생 목록으로
              </Button>
              {!notFound ? (
                <Button onClick={() => void studentQuery.mutate()}>
                  다시 시도
                </Button>
              ) : null}
            </div>
          </Empty>
        </div>
      );
    }
    return (
      <div
        className="grid gap-4 p-4 md:p-6"
        aria-busy="true"
        aria-label="불러오는 중"
      >
        <Skeleton className="h-12 w-72" />
        <div className="grid gap-4 lg:grid-cols-[20rem_1fr]">
          <Skeleton className="h-96" />
          <Skeleton className="hidden h-96 lg:block" />
        </div>
      </div>
    );
  }

  const mainVisible = editing || selectedId !== null;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* 상단 바 */}
      <div className="border-b px-4 py-3 md:px-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link
            href="/student-info"
            onClick={(event) => {
              if (!unsaved) return;
              event.preventDefault();
              guard(() => router.push('/student-info'));
            }}
            className="flex items-center gap-1 rounded-md text-sm text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            학생 목록
          </Link>
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
            <h1 className="truncate text-xl font-bold tracking-tight">
              {student.name}
            </h1>
            {student.student_period ? (
              <Badge variant="subtle">{student.student_period}</Badge>
            ) : null}
            {studentDeleted ? (
              <Badge variant="destructive">삭제됨</Badge>
            ) : null}
            {student.memo ? (
              <span className="min-w-0 truncate text-sm text-muted-foreground">
                {student.memo}
              </span>
            ) : null}
          </div>
          <div className="flex items-center gap-1">
            {studentDeleted ? (
              <Button
                size="sm"
                variant="outline"
                disabled={studentRestoring}
                onClick={() => void restoreStudent()}
              >
                {studentRestoring ? (
                  <LoaderCircle className="animate-spin" aria-hidden="true" />
                ) : (
                  <ArchiveRestore aria-hidden="true" />
                )}
                학생 복구
              </Button>
            ) : (
              <>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label="학생 정보 수정"
                  onClick={() => setStudentFormOpen(true)}
                >
                  <Pencil aria-hidden="true" />
                </Button>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label="학생 삭제"
                  disabled={editing}
                  className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => setStudentDeleteOpen(true)}
                >
                  <Trash2 aria-hidden="true" />
                </Button>
                <Button
                  size="sm"
                  className="ml-1"
                  disabled={mode.kind === 'create'}
                  onClick={startCreate}
                >
                  <Plus aria-hidden="true" />새 문서
                </Button>
              </>
            )}
          </div>
        </div>
        {studentDeleted ? (
          <p className="mt-2 text-xs text-destructive">
            휴지통에 있는 학생이에요. 문서를 읽을 수 있지만, 작성·수정하려면
            먼저 학생을 복구해 주세요.
          </p>
        ) : null}
      </div>

      {/* 2단 워크스페이스: 넓은 화면은 좌우, 좁은 화면은 목록 ↔ 본문 전환 */}
      <div className="grid min-h-0 flex-1 lg:grid-cols-[20rem_minmax(0,1fr)] xl:grid-cols-[22rem_minmax(0,1fr)]">
        <aside
          aria-label="문서 타임라인"
          className={cn(
            'flex min-h-0 flex-col border-r lg:sticky lg:top-14 lg:h-[calc(100dvh-3.5rem)]',
            mainVisible && 'hidden lg:flex',
          )}
        >
          <DocumentTimeline
            filters={filters}
            onFiltersChange={setFilters}
            items={documents.items}
            loading={documents.loadingFirst}
            error={documents.error}
            hasMore={documents.hasMore}
            loadingMore={documents.loadingMore}
            refreshing={documents.refreshing}
            onLoadMore={() => void documents.loadMore()}
            onReload={() => void documents.reload()}
            selectedId={selectedId}
            onSelect={select}
            studentDeleted={studentDeleted}
          />
        </aside>

        <section
          aria-label="문서 본문"
          className={cn(
            'min-w-0 px-4 py-5 md:px-8 md:py-6',
            !mainVisible && 'hidden lg:block',
          )}
        >
          {mainVisible ? (
            <Button
              variant="ghost"
              size="sm"
              className="mb-3 -ml-2 lg:hidden"
              onClick={backToTimeline}
            >
              <ArrowLeft aria-hidden="true" />
              문서 목록
            </Button>
          ) : null}

          {mode.kind === 'create' ? (
            <DocumentEditor
              key={`create-${mode.nonce}`}
              studentId={studentId}
              doc={null}
              onDirtyChange={setDirty}
              onCancel={() => guard(leaveEditor)}
              onSaved={(saved) => {
                cacheDocument(saved);
                setSelectedId(saved.id);
                leaveEditor();
                void documents.reload();
              }}
            />
          ) : mode.kind === 'edit' ? (
            <DocumentEditor
              key={`edit-${mode.doc.id}-${mode.doc.revision}`}
              studentId={studentId}
              doc={mode.doc}
              onDirtyChange={setDirty}
              onCancel={() => guard(leaveEditor)}
              onSaved={(saved) => {
                cacheDocument(saved);
                leaveEditor();
                void documents.reload();
              }}
            />
          ) : selectedId === null ? (
            <Empty className="mx-auto mt-10 max-w-xl">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <FileText />
                </EmptyMedia>
                <EmptyTitle>문서를 선택해 주세요.</EmptyTitle>
                <EmptyDescription>
                  왼쪽 타임라인에서 문서를 선택하거나 새 문서를 작성할 수
                  있어요.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : docQuery.error ? (
            <Empty className="mx-auto mt-10 max-w-xl">
              <EmptyHeader>
                <EmptyTitle>
                  {isErrorCode(docQuery.error, 'NOT_FOUND')
                    ? '문서를 찾을 수 없어요.'
                    : '문서를 불러오지 못했어요.'}
                </EmptyTitle>
                <EmptyDescription>
                  {errorMessage(docQuery.error, '잠시 후 다시 시도해 주세요.')}
                </EmptyDescription>
              </EmptyHeader>
              {!isErrorCode(docQuery.error, 'NOT_FOUND') ? (
                <Button
                  variant="outline"
                  onClick={() => void docQuery.mutate()}
                >
                  다시 시도
                </Button>
              ) : null}
            </Empty>
          ) : !doc ? (
            <div
              className="mx-auto grid max-w-3xl gap-4"
              aria-busy="true"
              aria-label="불러오는 중"
            >
              <Skeleton className="h-6 w-24" />
              <Skeleton className="h-9 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="mt-4 h-64" />
            </div>
          ) : docForeign ? (
            <Empty className="mx-auto mt-10 max-w-xl">
              <EmptyHeader>
                <EmptyTitle>이 학생의 문서가 아니에요.</EmptyTitle>
                <EmptyDescription>
                  주소를 확인하거나 타임라인에서 문서를 다시 선택해 주세요.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <DocumentReader
              key={doc.id}
              doc={doc}
              studentDeleted={studentDeleted}
              onEdit={() => {
                setDirty(false);
                setMode({ kind: 'edit', doc });
              }}
              onChanged={onDocChanged}
            />
          )}
        </section>
      </div>

      <StudentFormDialog
        open={studentFormOpen}
        onOpenChange={setStudentFormOpen}
        student={student}
        onSaved={(saved) =>
          void studentQuery.mutate(saved, { revalidate: false })
        }
      />

      <ConfirmDialog
        open={studentDeleteOpen}
        onOpenChange={setStudentDeleteOpen}
        title="학생을 삭제할까요?"
        description={`‘${student.name}’ 학생을 휴지통으로 옮겨요. 작성된 문서는 보존되며 학생 목록의 휴지통에서 복구할 수 있어요.`}
        confirmLabel="삭제"
        pendingLabel="삭제 중"
        destructive
        onConfirm={async () => {
          try {
            const removed = await studentInfoApi.deleteStudent(
              student.id,
              student.revision,
            );
            void studentQuery.mutate(removed, { revalidate: false });
            toast.add({
              type: 'success',
              title: `${student.name} 학생을 휴지통으로 옮겼어요.`,
              timeout: 3000,
            });
          } catch (cause) {
            if (isErrorCode(cause, 'REVISION_CONFLICT'))
              void studentQuery.mutate();
            throw cause;
          }
        }}
      />

      <ConfirmDialog
        open={pendingLeave !== null}
        onOpenChange={(open) => {
          if (!open) setPendingLeave(null);
        }}
        title="저장하지 않은 내용이 있어요."
        description="지금 나가면 작성 중인 내용이 사라져요. 계속할까요?"
        confirmLabel="저장하지 않고 나가기"
        destructive
        onConfirm={() => {
          const action = pendingLeave;
          setPendingLeave(null);
          setDirty(false);
          action?.();
        }}
      />
    </div>
  );
}
