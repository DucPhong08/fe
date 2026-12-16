'use client';

import { useCallback, useMemo, useRef } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  formatSortParam,
  parseSortParam,
  parseTableQueryParams,
  withoutUrlFilters,
  withUrlFilter,
  withUrlLimit,
  withUrlPage,
  withUrlSearch,
  withUrlSort,
  type TableQueryState,
} from '@/lib/table-state';
import type { SortOrder } from '@/types/api';

export type { TableQueryState } from '@/lib/table-state';

export interface UseQueryStateOptions {
  defaultLimit?: number;
  defaultSortField?: string;
  defaultSortOrder?: SortOrder;
  filterKeys?: readonly string[];
}

const EMPTY_FILTER_KEYS: readonly string[] = [];

export function useQueryState(options: UseQueryStateOptions = {}) {
  const {
    defaultLimit = 10,
    defaultSortField = 'createdAt',
    defaultSortOrder = 'desc',
    filterKeys = EMPTY_FILTER_KEYS,
  } = options;

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const rawQuery = searchParams.toString();

  // Đồng bộ theo từng tick để 2 setter gọi liên tiếp không ghi đè lẫn nhau,
  // đồng thời reset ngay khi URL thay đổi từ ngoài (Back/Forward).
  const syncedRawRef = useRef(rawQuery);
  const pendingParamsRef = useRef<URLSearchParams>(
    new URLSearchParams(rawQuery),
  );
  if (syncedRawRef.current !== rawQuery) {
    syncedRawRef.current = rawQuery;
    pendingParamsRef.current = new URLSearchParams(rawQuery);
  }

  const state: TableQueryState = useMemo(
    () =>
      parseTableQueryParams(rawQuery, {
        defaultLimit,
        defaultSortField,
        defaultSortOrder,
        filterKeys,
      }),
    [rawQuery, defaultLimit, defaultSortField, defaultSortOrder, filterKeys],
  );

  const commitParams = useCallback(
    (mutate: (current: URLSearchParams) => URLSearchParams) => {
      const next = mutate(pendingParamsRef.current);
      pendingParamsRef.current = next;
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router],
  );

  const setPage = useCallback(
    (page: number) => {
      commitParams((current) => withUrlPage(current, page));
    },
    [commitParams],
  );

  const setLimit = useCallback(
    (limit: number) => {
      commitParams((current) => withUrlLimit(current, limit, defaultLimit));
    },
    [commitParams, defaultLimit],
  );

  const setSearch = useCallback(
    (search: string) => {
      commitParams((current) => withUrlSearch(current, search));
    },
    [commitParams],
  );

  const toggleSort = useCallback(
    (field: string, order?: SortOrder) => {
      commitParams((current) => {
        const currentSort = parseSortParam(
          current.get('sort'),
          defaultSortField,
          defaultSortOrder,
        );
        return withUrlSort(current, currentSort, field, order);
      });
    },
    [commitParams, defaultSortField, defaultSortOrder],
  );

  const setFilter = useCallback(
    (key: string, value: string) => {
      commitParams((current) => withUrlFilter(current, key, value));
    },
    [commitParams],
  );

  const resetFilters = useCallback(() => {
    commitParams((current) => withoutUrlFilters(current, filterKeys));
  }, [commitParams, filterKeys]);

  const sortParam = formatSortParam(state.sortField, state.sortOrder);

  return useMemo(
    () => ({
      state,
      sortParam,
      setPage,
      setLimit,
      setSearch,
      toggleSort,
      setFilter,
      resetFilters,
    }),
    [
      state,
      sortParam,
      setPage,
      setLimit,
      setSearch,
      toggleSort,
      setFilter,
      resetFilters,
    ],
  );
}
