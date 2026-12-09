'use client';

import useSWRInfinite from 'swr/infinite';

import type { Page } from '@/lib/student-info/types';

/** 화면 진입·변경 성공·사용자 요청 때만 조회한다. 포커스/재연결 자동 재조회·자동 재시도·polling 없음. */
export const SWR_MANUAL_ONLY = {
  revalidateOnFocus: false,
  revalidateOnReconnect: false,
  shouldRetryOnError: false,
} as const;

/**
 * offset 페이지네이션 목록(`has_more`/`next_offset`). key가 바뀌면(검색·필터 변경) offset 0부터 다시 조회한다.
 */
export function usePagedList<T>(
  key: string | null,
  fetchPage: (offset: number) => Promise<Page<T>>,
) {
  const swr = useSWRInfinite<Page<T>, unknown>(
    (index, previous: Page<T> | null) => {
      if (key === null) return null;
      if (index === 0) return [key, 0];
      if (!previous?.page.has_more || previous.page.next_offset === null)
        return null;
      return [key, previous.page.next_offset];
    },
    ([, offset]: [string, number]) => fetchPage(offset),
    { ...SWR_MANUAL_ONLY, revalidateFirstPage: false },
  );

  const pages = swr.data ?? [];
  const items = pages.flatMap((page) => page.data);
  const last = pages.at(-1);
  const hasMore = Boolean(
    last?.page.has_more && last.page.next_offset !== null,
  );
  const loadingFirst = key !== null && !swr.data && !swr.error;
  const loadingMore =
    swr.isValidating && pages.length > 0 && swr.size > pages.length;

  return {
    items,
    error: swr.error,
    loadingFirst,
    loadingMore,
    refreshing: swr.isValidating && !loadingMore,
    hasMore,
    loadMore: () => swr.setSize(swr.size + 1),
    reload: () => swr.mutate(),
  };
}
