'use client';

import {
  ArchiveRestore,
  LoaderCircle,
  Pencil,
  Plus,
  RotateCw,
  Search,
  Trash2,
  UsersRound,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/toast';
import { formatKoreanDateTime } from '@/lib/date-time';
import type { StudentSummary } from '@/lib/student-info/types';

import {
  errorMessage,
  isErrorCode,
  type ListState,
  studentInfoApi,
  trimSpaces,
} from '../_lib/api';
import { usePagedList } from '../_lib/use-paged-list';

import { ConfirmDialog } from './ConfirmDialog';
import { StudentFormDialog } from './StudentFormDialog';

const PAGE_SIZE = 30;

export function StudentList() {
  const router = useRouter();
  const [state, setState] = useState<ListState>('active');
  const [queryInput, setQueryInput] = useState('');
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<StudentSummary | null>(null);
  const [deleting, setDeleting] = useState<StudentSummary | null>(null);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  const params = new URLSearchParams({ limit: String(PAGE_SIZE), state });
  if (query) params.set('q', query);
  const key = `student-info:students?${params}`;
  const list = usePagedList(key, (offset) => {
    const pageParams = new URLSearchParams(params);
    pageParams.set('offset', String(offset));
    return studentInfoApi.listStudents(pageParams);
  });

  function submitSearch(event: FormEvent) {
    event.preventDefault();
    setQuery(trimSpaces(queryInput).slice(0, 100));
  }

  function clearSearch() {
    setQueryInput('');
    setQuery('');
  }

  async function restore(student: StudentSummary) {
    if (restoringId) return;
    setRestoringId(student.id);
    const toastId = toast.add({
      type: 'loading',
      title: `${student.name} 학생을 복구하고 있어요.`,
      timeout: 0,
    });
    try {
      await studentInfoApi.restoreStudent(student.id, student.revision);
      toast.update(toastId, {
        type: 'success',
        title: `${student.name} 학생을 복구했어요.`,
        timeout: 3000,
      });
    } catch (cause) {
      toast.update(toastId, {
        type: 'error',
        title: errorMessage(cause, '복구하지 못했어요.'),
        timeout: 7000,
      });
    } finally {
      setRestoringId(null);
      void list.reload();
    }
  }

  const empty = !list.loadingFirst && !list.error && list.items.length === 0;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 md:px-6 md:py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">학생 목록</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            학생을 선택하면 주차별 문서를 시간순으로 확인하고 작성할 수 있어요.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          <Plus aria-hidden="true" />새 학생 추가
        </Button>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form
          role="search"
          onSubmit={submitSearch}
          className="flex w-full max-w-md items-center gap-2"
        >
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={queryInput}
              onChange={(event) => setQueryInput(event.target.value)}
              placeholder="이름으로 검색"
              aria-label="학생 이름 검색"
              maxLength={100}
              className="pr-9 pl-9"
            />
            {queryInput ? (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="검색어 지우기"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>
          <Button type="submit" variant="outline">
            검색
          </Button>
        </form>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="목록 종류"
            className="inline-flex rounded-lg bg-muted p-1"
          >
            <Button
              size="sm"
              variant="filter"
              aria-pressed={state === 'active'}
              onClick={() => setState('active')}
            >
              <UsersRound aria-hidden="true" />
              학생
            </Button>
            <Button
              size="sm"
              variant="filter"
              aria-pressed={state === 'deleted'}
              onClick={() => setState('deleted')}
            >
              <Trash2 aria-hidden="true" />
              휴지통
            </Button>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="목록 새로고침"
            disabled={list.refreshing}
            onClick={() => void list.reload()}
          >
            <RotateCw
              className={list.refreshing ? 'animate-spin' : undefined}
              aria-hidden="true"
            />
          </Button>
        </div>
      </div>

      {query ? (
        <p className="mt-3 text-sm text-muted-foreground">
          ‘{query}’ 검색 결과
        </p>
      ) : null}

      <div className="mt-4">
        {list.loadingFirst ? (
          <div className="grid gap-2" aria-busy="true" aria-label="불러오는 중">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className="h-16" />
            ))}
          </div>
        ) : list.error ? (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>학생 목록을 불러오지 못했어요.</EmptyTitle>
              <EmptyDescription>
                {errorMessage(list.error, '잠시 후 다시 시도해 주세요.')}
              </EmptyDescription>
            </EmptyHeader>
            <Button variant="outline" onClick={() => void list.reload()}>
              다시 시도
            </Button>
          </Empty>
        ) : empty ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                {state === 'deleted' ? <Trash2 /> : <UsersRound />}
              </EmptyMedia>
              <EmptyTitle>
                {query
                  ? '검색 결과가 없어요.'
                  : state === 'deleted'
                    ? '휴지통이 비어 있어요.'
                    : '아직 등록된 학생이 없어요.'}
              </EmptyTitle>
              <EmptyDescription>
                {query
                  ? '다른 이름으로 검색해 보세요.'
                  : state === 'deleted'
                    ? '삭제한 학생은 이곳에서 복구할 수 있어요.'
                    : '새 학생 추가 버튼으로 첫 학생을 등록해 주세요.'}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="divide-y rounded-lg border">
            {list.items.map((student) => (
              <li
                key={student.id}
                className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/40"
              >
                <Link
                  href={`/student-info/${student.id}`}
                  className="min-w-0 flex-1 rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{student.name}</span>
                    {student.student_period ? (
                      <Badge variant="subtle">{student.student_period}</Badge>
                    ) : null}
                    {student.deleted_at ? (
                      <Badge variant="destructive">삭제됨</Badge>
                    ) : null}
                  </div>
                  <div className="mt-1 flex flex-col gap-0.5 text-xs text-muted-foreground sm:flex-row sm:gap-3">
                    {student.memo ? (
                      <span className="truncate">{student.memo}</span>
                    ) : null}
                    <span className="shrink-0 tabular-nums">
                      {student.deleted_at
                        ? `삭제 ${formatKoreanDateTime(student.deleted_at)}`
                        : `최근 수정 ${formatKoreanDateTime(student.updated_at)}`}
                    </span>
                  </div>
                </Link>
                <div className="flex shrink-0 items-center gap-1">
                  {student.deleted_at ? (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={restoringId !== null}
                      onClick={() => void restore(student)}
                    >
                      {restoringId === student.id ? (
                        <LoaderCircle
                          className="animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <ArchiveRestore aria-hidden="true" />
                      )}
                      복구
                    </Button>
                  ) : (
                    <>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`${student.name} 정보 수정`}
                        onClick={() => {
                          setEditing(student);
                          setFormOpen(true);
                        }}
                      >
                        <Pencil aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`${student.name} 삭제`}
                        className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => setDeleting(student)}
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        {list.hasMore ? (
          <div className="mt-4 flex justify-center">
            <Button
              variant="outline"
              disabled={list.loadingMore}
              onClick={() => void list.loadMore()}
            >
              {list.loadingMore ? (
                <LoaderCircle className="animate-spin" aria-hidden="true" />
              ) : null}
              더 보기
            </Button>
          </div>
        ) : null}
      </div>

      <StudentFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        student={editing}
        onSaved={(saved) => {
          if (editing) void list.reload();
          else router.push(`/student-info/${saved.id}`);
        }}
      />

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="학생을 삭제할까요?"
        description={`‘${deleting?.name ?? ''}’ 학생을 휴지통으로 옮겨요. 작성된 문서는 보존되며 휴지통에서 언제든 복구할 수 있어요.`}
        confirmLabel="삭제"
        pendingLabel="삭제 중"
        destructive
        onConfirm={async () => {
          if (!deleting) return;
          try {
            await studentInfoApi.deleteStudent(deleting.id, deleting.revision);
          } catch (cause) {
            if (isErrorCode(cause, 'REVISION_CONFLICT')) void list.reload();
            throw cause;
          }
          toast.add({
            type: 'success',
            title: `${deleting.name} 학생을 휴지통으로 옮겼어요.`,
            timeout: 3000,
          });
          void list.reload();
        }}
      />
    </div>
  );
}
