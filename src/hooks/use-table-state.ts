'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { STORAGE_KEYS } from '@/config/storage-keys';
import {
  TABLE_DEFAULTS,
  formatSortParam,
  getPageSelectionState,
  nextQuery,
  togglePageSelection,
  type TableQueryAction,
  type TableQueryState,
} from '@/lib/table-state';
import type { SortOrder } from '@/types/api';
import { useLocalStorage } from './use-local-storage';
import { useQueryState } from './use-query-state';
import { useTheme, type DensityMode } from './use-theme';

export interface UseTableStateOptions {
  defaultLimit?: number;
  defaultSortField?: string;
  defaultSortOrder?: SortOrder;
  filterKeys?: readonly string[];
  syncUrl?: boolean;
  defaultHiddenColumns?: readonly string[];
  defaultDensity?: DensityMode;
  searchDebounceMs?: number;
}

const EMPTY_FILTER_KEYS: readonly string[] = [];
const EMPTY_HIDDEN_COLUMNS: readonly string[] = [];

export function useTableState(options: UseTableStateOptions = {}) {
  const {
    defaultLimit = TABLE_DEFAULTS.limit,
    defaultSortField = TABLE_DEFAULTS.sortField,
    defaultSortOrder = TABLE_DEFAULTS.sortOrder,
    filterKeys = EMPTY_FILTER_KEYS,
    syncUrl: syncUrlOpt,
    defaultHiddenColumns = EMPTY_HIDDEN_COLUMNS,
    defaultDensity,
    searchDebounceMs = 250,
  } = options;

  const { density: globalDensity } = useTheme();
  const [syncUrlPref] = useLocalStorage(STORAGE_KEYS.syncUrlPref, true);
  const [keepPreviousData] = useLocalStorage(STORAGE_KEYS.keepPrevPref, true);

  const effectiveSyncUrl =
    syncUrlOpt === false ? false : Boolean(syncUrlOpt ?? true) && syncUrlPref;

  const urlQuery = useQueryState({
    defaultLimit,
    defaultSortField,
    defaultSortOrder,
    filterKeys,
  });

  const [localQuery, setLocalQuery] = useState<TableQueryState>(() => ({
    page: urlQuery.state.page,
    limit: urlQuery.state.limit,
    search: urlQuery.state.search,
    sortField: urlQuery.state.sortField,
    sortOrder: urlQuery.state.sortOrder,
    filters: { ...urlQuery.state.filters },
  }));

  const prevSyncRef = useRef(effectiveSyncUrl);
  useEffect(() => {
    if (prevSyncRef.current && !effectiveSyncUrl) {
      setLocalQuery({
        ...urlQuery.state,
        filters: { ...urlQuery.state.filters },
      });
    }
    prevSyncRef.current = effectiveSyncUrl;
  }, [effectiveSyncUrl, urlQuery.state]);

  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [expandedKeys, setExpandedKeys] = useState<string[]>([]);
  const [densityOverride, setDensityOverride] = useState<
    DensityMode | undefined
  >(defaultDensity);
  const density: DensityMode = densityOverride ?? globalDensity;

  const setDensity = useCallback((next: DensityMode) => {
    setDensityOverride(next);
  }, []);

  const [columnVisibility, setColumnVisibility] = useState<
    Record<string, boolean>
  >(() => {
    const map: Record<string, boolean> = {};
    for (const id of defaultHiddenColumns) {
      map[id] = false;
    }
    return map;
  });

  const dispatchLocal = useCallback((action: TableQueryAction) => {
    setLocalQuery((prev) => nextQuery(prev, action));
  }, []);

  const setLocalPage = useCallback(
    (page: number) => dispatchLocal({ type: 'page', page }),
    [dispatchLocal],
  );

  const setLocalLimit = useCallback(
    (limit: number) => dispatchLocal({ type: 'limit', limit }),
    [dispatchLocal],
  );

  const setLocalSearch = useCallback(
    (search: string) => dispatchLocal({ type: 'search', search }),
    [dispatchLocal],
  );

  const toggleLocalSort = useCallback(
    (field: string, order?: SortOrder) =>
      dispatchLocal({ type: 'sort', field, order }),
    [dispatchLocal],
  );

  const setLocalFilter = useCallback(
    (key: string, value: string) =>
      dispatchLocal({ type: 'filter', key, value }),
    [dispatchLocal],
  );

  const resetLocalFilters = useCallback(
    () => dispatchLocal({ type: 'reset' }),
    [dispatchLocal],
  );

  const toggleRowSelection = useCallback((key: string) => {
    setSelectedKeys((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key],
    );
  }, []);

  const toggleAllSelection = useCallback(
    (keys: readonly string[], checked?: boolean) => {
      setSelectedKeys((prev) => {
        const nextChecked =
          checked ?? !getPageSelectionState(prev, keys).allOnPageSelected;
        return togglePageSelection(prev, keys, nextChecked);
      });
    },
    [],
  );

  const toggleColumnVisibility = useCallback((columnId: string) => {
    setColumnVisibility((prev) => ({
      ...prev,
      [columnId]: prev[columnId] === false,
    }));
  }, []);

  const toggleExpand = useCallback((key: string) => {
    setExpandedKeys((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key],
    );
  }, []);

  const activeQuery = effectiveSyncUrl ? urlQuery.state : localQuery;
  const sortParam = useMemo(
    () => formatSortParam(activeQuery.sortField, activeQuery.sortOrder),
    [activeQuery.sortField, activeQuery.sortOrder],
  );

  const rawSetSearch = effectiveSyncUrl ? urlQuery.setSearch : setLocalSearch;
  const rawResetFilters = effectiveSyncUrl
    ? urlQuery.resetFilters
    : resetLocalFilters;

  const [searchDraft, setSearchDraftState] = useState(activeQuery.search);
  const searchTimerRef = useRef<number | null>(null);
  const lastPushedSearchRef = useRef<string | null>(null);
  const activeSearchRef = useRef(activeQuery.search);
  activeSearchRef.current = activeQuery.search;
  const rawSetSearchRef = useRef(rawSetSearch);
  rawSetSearchRef.current = rawSetSearch;

  const clearPendingSearch = useCallback(() => {
    if (searchTimerRef.current !== null) {
      window.clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (lastPushedSearchRef.current === activeQuery.search) {
      lastPushedSearchRef.current = null;
      return;
    }
    clearPendingSearch();
    lastPushedSearchRef.current = null;
    setSearchDraftState(activeQuery.search);
  }, [activeQuery.search, clearPendingSearch]);

  useEffect(() => clearPendingSearch, [clearPendingSearch]);

  const setSearchDraft = useCallback(
    (next: string) => {
      setSearchDraftState(next);
      clearPendingSearch();

      const commitSearch = () => {
        const normalized = next.trim();
        if (normalized === activeSearchRef.current) return;
        lastPushedSearchRef.current = normalized;
        rawSetSearchRef.current(normalized);
      };

      if (searchDebounceMs <= 0) {
        commitSearch();
        return;
      }

      searchTimerRef.current = window.setTimeout(() => {
        searchTimerRef.current = null;
        commitSearch();
      }, searchDebounceMs);
    },
    [clearPendingSearch, searchDebounceMs],
  );

  const setSearch = useCallback(
    (search: string) => {
      clearPendingSearch();
      const normalized = search.trim();
      lastPushedSearchRef.current = normalized;
      setSearchDraftState(normalized);
      rawSetSearch(normalized);
    },
    [clearPendingSearch, rawSetSearch],
  );

  const resetFilters = useCallback(() => {
    clearPendingSearch();
    lastPushedSearchRef.current = null;
    setSearchDraftState('');
    rawResetFilters();
  }, [clearPendingSearch, rawResetFilters]);

  const setPage = effectiveSyncUrl ? urlQuery.setPage : setLocalPage;
  const setLimit = effectiveSyncUrl ? urlQuery.setLimit : setLocalLimit;
  const toggleSort = effectiveSyncUrl ? urlQuery.toggleSort : toggleLocalSort;
  const setFilter = effectiveSyncUrl ? urlQuery.setFilter : setLocalFilter;

  return useMemo(
    () => ({
      page: activeQuery.page,
      limit: activeQuery.limit,
      search: activeQuery.search,
      searchDraft,
      sortField: activeQuery.sortField,
      sortOrder: activeQuery.sortOrder,
      filters: activeQuery.filters,
      selectedKeys,
      columnVisibility,
      density,
      expandedKeys,
      sortParam,
      syncUrl: effectiveSyncUrl,
      keepPreviousData,
      setPage,
      setLimit,
      setSearch,
      setSearchDraft,
      toggleSort,
      setFilter,
      resetFilters,
      setSelectedKeys,
      toggleRowSelection,
      toggleAllSelection,
      toggleColumnVisibility,
      setDensity,
      toggleExpand,
    }),
    [
      activeQuery.page,
      activeQuery.limit,
      activeQuery.search,
      searchDraft,
      activeQuery.sortField,
      activeQuery.sortOrder,
      activeQuery.filters,
      selectedKeys,
      columnVisibility,
      density,
      expandedKeys,
      sortParam,
      effectiveSyncUrl,
      keepPreviousData,
      setPage,
      setLimit,
      setSearch,
      setSearchDraft,
      toggleSort,
      setFilter,
      resetFilters,
      setDensity,
      toggleRowSelection,
      toggleAllSelection,
      toggleColumnVisibility,
      toggleExpand,
    ],
  );
}
