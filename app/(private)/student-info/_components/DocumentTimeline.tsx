'use client';

import {
  FileText,
  LoaderCircle,
  RotateCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { formatKoreanDate } from '@/lib/date-time';
import type { DocumentSummary } from '@/lib/student-info/types';
import { cn } from '@/lib/utils';

import { errorMessage, trimSpaces } from '../_lib/api';

export type TimelineFilters = {
  q: string;
  searchIn: 'title' | 'content';
  week: number | null;
  trash: boolean;
};

export const EMPTY_FILTERS: TimelineFilters = {
  q: '',
  searchIn: 'title',
  week: null,
  trash: false,
};

type DocumentTimelineProps = {
  filters: TimelineFilters;
  onFiltersChange: (filters: TimelineFilters) => void;
  items: DocumentSummary[];
  loading: boolean;
  error: unknown;
  hasMore: boolean;
  loadingMore: boolean;
  refreshing: boolean;
  onLoadMore: () => void;
  onReload: () => void;
  selectedId: string | null;
  onSelect: (id: string) => void;
  studentDeleted: boolean;
};

export function DocumentTimeline({
  filters,
  onFiltersChange,
  items,
  loading,
  error,
  hasMore,
  loadingMore,
  refreshing,
  onLoadMore,
  onReload,
  selectedId,
  onSelect,
  studentDeleted,
}: DocumentTimelineProps) {
  const [q, setQ] = useState(filters.q);
  const [searchIn, setSearchIn] = useState(filters.searchIn);
  const [week, setWeek] = useState(filters.week ? String(filters.week) : '');
  const weekNumber = week.trim() === '' ? null : Number(week);
  const weekInvalid =
    weekNumber !== null &&
    (!Number.isInteger(weekNumber) || weekNumber < 1 || weekNumber > 520);
  const filtered = Boolean(filters.q || filters.week);

  function apply(event: FormEvent) {
    event.preventDefault();
    if (weekInvalid) return;
    onFiltersChange({
      ...filters,
      q: trimSpaces(q).slice(0, 100),
      searchIn,
      week: weekNumber,
    });
  }

  function reset() {
    setQ('');
    setSearchIn('title');
    setWeek('');
    onFiltersChange({ ...EMPTY_FILTERS, trash: filters.trash });
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <form
        role="search"
        onSubmit={apply}
        className="grid gap-2 border-b p-3"
        aria-label="문서 검색"
      >
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder={searchIn === 'title' ? '제목 검색' : '본문 검색'}
            aria-label="문서 검색어"
            maxLength={100}
            className="h-9 pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="검색 대상"
            className="inline-flex shrink-0 rounded-md bg-muted p-0.5"
          >
            <Button
              type="button"
              size="xs"
              variant="filter"
              aria-pressed={searchIn === 'title'}
              onClick={() => setSearchIn('title')}
            >
              제목
            </Button>
            <Button
              type="button"
              size="xs"
              variant="filter"
              aria-pressed={searchIn === 'content'}
              onClick={() => setSearchIn('content')}
            >
              본문
            </Button>
          </div>
          <Input
            value={week}
            onChange={(event) => setWeek(event.target.value.replace(/\D/g, ''))}
            inputMode="numeric"
            placeholder="주차"
            aria-label="주차 필터 (1~520)"
            aria-invalid={weekInvalid || undefined}
            maxLength={3}
            className="h-8 w-16 px-2 text-center"
          />
          <Button type="submit" size="sm" variant="outline" className="ml-auto">
            적용
          </Button>
          {filtered ? (
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              aria-label="검색·필터 초기화"
              onClick={reset}
            >
              <X aria-hidden="true" />
            </Button>
          ) : null}
        </div>
        {weekInvalid ? (
          <p className="text-xs text-destructive">
            주차는 1~520 사이 숫자예요.
          </p>
        ) : null}
      </form>

      <div className="flex items-center justify-between gap-2 px-3 py-2">
        <div
          role="group"
          aria-label="문서 종류"
          className="inline-flex rounded-md bg-muted p-0.5"
        >
          <Button
            size="xs"
            variant="filter"
            aria-pressed={!filters.trash}
            onClick={() => onFiltersChange({ ...filters, trash: false })}
          >
            <FileText aria-hidden="true" />
            문서
          </Button>
          <Button
            size="xs"
            variant="filter"
            aria-pressed={filters.trash}
            onClick={() => onFiltersChange({ ...filters, trash: true })}
          >
            <Trash2 aria-hidden="true" />
            휴지통
          </Button>
        </div>
        <Button
          size="icon-xs"
          variant="ghost"
          aria-label="문서 목록 새로고침"
          disabled={refreshing}
          onClick={onReload}
        >
          <RotateCw
            className={refreshing ? 'animate-spin' : undefined}
            aria-hidden="true"
          />
        </Button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-4">
        {loading ? (
          <div
            className="grid gap-2 px-1"
            aria-busy="true"
            aria-label="불러오는 중"
          >
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-16" />
            ))}
          </div>
        ) : error ? (
          <div className="grid justify-items-center gap-3 px-3 py-10 text-center text-sm">
            <p className="text-muted-foreground">
              {errorMessage(error, '문서 목록을 불러오지 못했어요.')}
            </p>
            <Button size="sm" variant="outline" onClick={onReload}>
              다시 시도
            </Button>
          </div>
        ) : items.length === 0 ? (
          <p className="px-3 py-10 text-center text-sm text-muted-foreground">
            {filtered
              ? '조건에 맞는 문서가 없어요.'
              : filters.trash
                ? '휴지통이 비어 있어요.'
                : studentDeleted
                  ? '문서가 없어요.'
                  : '아직 문서가 없어요. 새 문서를 작성해 보세요.'}
          </p>
        ) : (
          <ol
            className="grid gap-1"
            aria-label="문서 타임라인 (기준 시점 최신순)"
          >
            {items.map((doc) => {
              const selected = doc.id === selectedId;
              return (
                <li key={doc.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(doc.id)}
                    aria-current={selected ? 'true' : undefined}
                    className={cn(
                      'grid w-full gap-1 rounded-md border border-transparent px-3 py-2.5 text-left transition-colors hover:bg-muted focus-visible:border-ring focus-visible:outline-none',
                      selected && 'border-border bg-muted',
                    )}
                  >
                    <span className="flex flex-wrap items-center gap-1.5">
                      {doc.week_number !== null ? (
                        <Badge variant="highlight" className="tabular-nums">
                          W{doc.week_number}
                        </Badge>
                      ) : null}
                      {doc.topic ? (
                        <Badge variant="subtle" className="max-w-40 truncate">
                          {doc.topic}
                        </Badge>
                      ) : null}
                      <span className="ml-auto text-xs text-muted-foreground tabular-nums">
                        {formatKoreanDate(doc.recorded_at)}
                      </span>
                    </span>
                    <span
                      className={cn(
                        'line-clamp-2 text-sm font-medium',
                        doc.deleted_at && 'text-muted-foreground line-through',
                      )}
                    >
                      {doc.title}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        )}

        {hasMore ? (
          <div className="mt-2 flex justify-center">
            <Button
              size="sm"
              variant="ghost"
              disabled={loadingMore}
              onClick={onLoadMore}
            >
              {loadingMore ? (
                <LoaderCircle className="animate-spin" aria-hidden="true" />
              ) : null}
              더 보기
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
