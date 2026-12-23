'use client';

import { useCallback, useMemo, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  TABLE_DEFAULTS,
  formatSortParam,
  fromSearchParams,
  nextSearchParams,
  type TableQueryAction,
  type TableQueryDefaults,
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
    defaultLimit = TABLE_DEFAULTS.limit,
    defaultSortField = TABLE_DEFAULTS.sortField,
    defaultSortOrder = TABLE_DEFAULTS.sortOrder,
    filterKeys = EMPTY_FILTER_KEYS,
  } = options;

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

  const defaults = useMemo<TableQueryDefaults>(
    () => ({
      defaultLimit,
      defaultSortField,
      defaultSortOrder,
      filterKeys,
    }),
    [defaultLimit, defaultSortField, defaultSortOrder, filterKeys],
  );

  const state: TableQueryState = useMemo(
    () => fromSearchParams(rawQuery, defaults),
    [rawQuery, defaults],
  );

  const dispatch = useCallback(
    (action: TableQueryAction) => {
      const next = nextSearchParams(pendingParamsRef.current, action, defaults);
      pendingParamsRef.current = next;
      const qs = next.toString();
      window.history.replaceState(
        null,
        '',
        qs ? `?${qs}` : window.location.pathname,
      );
    },
    [defaults],
  );

  const setPage = useCallback(
    (page: number) => dispatch({ type: 'page', page }),
    [dispatch],
  );

  const setLimit = useCallback(
    (limit: number) => dispatch({ type: 'limit', limit }),
    [dispatch],
  );

  const setSearch = useCallback(
    (search: string) => dispatch({ type: 'search', search }),
    [dispatch],
  );

  const toggleSort = useCallback(
    (field: string, order?: SortOrder) =>
      dispatch({ type: 'sort', field, order }),
    [dispatch],
  );

  const setFilter = useCallback(
    (key: string, value: string) =>
      dispatch({ type: 'filter', key, value }),
    [dispatch],
  );

  const resetFilters = useCallback(
    () => dispatch({ type: 'reset' }),
    [dispatch],
  );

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
