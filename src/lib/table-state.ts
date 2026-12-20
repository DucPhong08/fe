import type { useTranslations } from 'next-intl';
import type { SortOrder } from '@/types/api';

export interface TableQueryState {
  page: number;
  limit: number;
  search: string;
  sortField: string;
  sortOrder: SortOrder;
  filters: Record<string, string>;
}

export interface TableQueryDefaults {
  defaultLimit?: number;
  defaultSortField?: string;
  defaultSortOrder?: SortOrder;
  filterKeys?: readonly string[];
}

export type TableQueryAction =
  | { type: 'page'; page: number }
  | { type: 'limit'; limit: number }
  | { type: 'search'; search: string }
  | { type: 'sort'; field: string; order?: SortOrder }
  | { type: 'filter'; key: string; value: string }
  | { type: 'reset' };

export interface PageSelectionState {
  selectedOnPageCount: number;
  allOnPageSelected: boolean;
  someOnPageSelected: boolean;
}

export const TABLE_DEFAULTS = {
  limit: 10,
  sortField: 'createdAt',
  sortOrder: 'desc' as SortOrder,
} as const;

export function parsePositiveInt(
  raw: string | null | undefined,
  fallback: number,
): number {
  if (!raw) return fallback;
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : fallback;
}

export function formatSortParam(
  sortField: string,
  sortOrder: SortOrder,
): string {
  return sortOrder === 'desc' ? `-${sortField}` : sortField;
}

export function parseSortParam(
  rawSort: string | null | undefined,
  defaultField: string = TABLE_DEFAULTS.sortField,
  defaultOrder: SortOrder = TABLE_DEFAULTS.sortOrder,
): { sortField: string; sortOrder: SortOrder } {
  const trimmed = rawSort?.trim() ?? '';
  if (!trimmed) {
    return { sortField: defaultField, sortOrder: defaultOrder };
  }
  const firstToken = trimmed.split(',')[0]?.trim() ?? '';
  if (firstToken.startsWith('-') && firstToken.length > 1) {
    return { sortField: firstToken.slice(1), sortOrder: 'desc' };
  }
  if (firstToken.startsWith('+') && firstToken.length > 1) {
    return { sortField: firstToken.slice(1), sortOrder: 'asc' };
  }
  if (firstToken && firstToken !== '-') {
    return { sortField: firstToken, sortOrder: 'asc' };
  }
  return { sortField: defaultField, sortOrder: defaultOrder };
}

function readFilterParam(sp: URLSearchParams, key: string): string {
  return (
    sp.get(`filter[${key}]`) ??
    sp.get(`filter[${key}][eq]`) ??
    sp.get(key) ??
    ''
  );
}

function deleteFilterParam(sp: URLSearchParams, key: string): void {
  sp.delete(key);
  sp.delete(`filter[${key}]`);
  sp.delete(`filter[${key}][eq]`);
}

function setOrDelete(sp: URLSearchParams, key: string, value: string): void {
  if (value) sp.set(key, value);
  else sp.delete(key);
}

function cloneSearchParams(input: URLSearchParams | string): URLSearchParams {
  return typeof input === 'string'
    ? new URLSearchParams(input)
    : new URLSearchParams(input.toString());
}

function resolveDefaults(
  defaults: TableQueryDefaults,
): Required<TableQueryDefaults> {
  return {
    defaultLimit: defaults.defaultLimit ?? TABLE_DEFAULTS.limit,
    defaultSortField: defaults.defaultSortField ?? TABLE_DEFAULTS.sortField,
    defaultSortOrder: defaults.defaultSortOrder ?? TABLE_DEFAULTS.sortOrder,
    filterKeys: defaults.filterKeys ?? [],
  };
}

export function fromSearchParams(
  input: URLSearchParams | string,
  defaults: TableQueryDefaults = {},
): TableQueryState {
  const { defaultLimit, defaultSortField, defaultSortOrder, filterKeys } =
    resolveDefaults(defaults);

  const sp = typeof input === 'string' ? new URLSearchParams(input) : input;

  const page = parsePositiveInt(sp.get('page'), 1);
  const limit = parsePositiveInt(sp.get('limit'), defaultLimit);
  const search = sp.get('q') ?? '';
  const { sortField, sortOrder } = parseSortParam(
    sp.get('sort'),
    defaultSortField,
    defaultSortOrder,
  );

  const filters: Record<string, string> = {};
  for (const key of filterKeys) {
    const val = readFilterParam(sp, key);
    if (val) filters[key] = val;
  }

  return { page, limit, search, sortField, sortOrder, filters };
}

export function nextQuery(
  state: TableQueryState,
  action: TableQueryAction,
  defaults: TableQueryDefaults = {},
): TableQueryState {
  switch (action.type) {
    case 'page': {
      const safePage = Number.isFinite(action.page)
        ? Math.max(1, Math.trunc(action.page))
        : 1;
      return { ...state, page: safePage };
    }
    case 'limit': {
      const fallbackLimit = defaults.defaultLimit ?? state.limit;
      const safeLimit =
        Number.isFinite(action.limit) && action.limit >= 1
          ? Math.trunc(action.limit)
          : fallbackLimit;
      return { ...state, page: 1, limit: safeLimit };
    }
    case 'search':
      return { ...state, page: 1, search: action.search.trim() };
    case 'sort': {
      const sortOrder =
        action.order ??
        (state.sortField === action.field && state.sortOrder === 'asc'
          ? 'desc'
          : 'asc');
      return { ...state, page: 1, sortField: action.field, sortOrder };
    }
    case 'filter': {
      const nextFilters = { ...state.filters };
      if (!action.value) delete nextFilters[action.key];
      else nextFilters[action.key] = action.value;
      return { ...state, page: 1, filters: nextFilters };
    }
    case 'reset':
      return { ...state, page: 1, search: '', filters: {} };
  }
}

/**
 * Áp một thao tác lên query string. Giá trị mới lấy từ nextQuery, nhưng chỉ ghi
 * các param thao tác đó sở hữu; param khác (kể cả param lạ người dùng tự gõ) giữ
 * nguyên chuỗi gốc để URL chia sẻ không bị đổi ngoài ý muốn.
 */
export function nextSearchParams(
  current: URLSearchParams | string,
  action: TableQueryAction,
  defaults: TableQueryDefaults = {},
): URLSearchParams {
  const resolved = resolveDefaults(defaults);
  const state = nextQuery(
    fromSearchParams(current, resolved),
    action,
    resolved,
  );
  const next = cloneSearchParams(current);

  setOrDelete(next, 'page', state.page > 1 ? String(state.page) : '');
  switch (action.type) {
    case 'limit':
      setOrDelete(
        next,
        'limit',
        state.limit === resolved.defaultLimit ? '' : String(state.limit),
      );
      break;
    case 'search':
      setOrDelete(next, 'q', state.search);
      break;
    case 'sort':
      next.set('sort', formatSortParam(state.sortField, state.sortOrder));
      break;
    case 'filter':
      deleteFilterParam(next, action.key);
      setOrDelete(next, action.key, state.filters[action.key] ?? '');
      break;
    case 'reset':
      next.delete('q');
      for (const key of resolved.filterKeys) deleteFilterParam(next, key);
      break;
  }
  return next;
}

/**
 * Thao tác chọn/bỏ chọn tất cả bản ghi trên trang hiện tại mà không làm mất
 * các khóa đã chọn ở các trang khác.
 */
export function togglePageSelection(
  selectedKeys: readonly string[],
  pageKeys: readonly string[],
  checked: boolean,
): string[] {
  if (pageKeys.length === 0) return [...selectedKeys];
  if (checked) {
    const next = new Set(selectedKeys);
    for (const key of pageKeys) next.add(key);
    return Array.from(next);
  }
  const pageSet = new Set(pageKeys);
  return selectedKeys.filter((key) => !pageSet.has(key));
}

export function getPageSelectionState(
  selectedKeys: readonly string[],
  pageKeys: readonly string[],
): PageSelectionState {
  if (pageKeys.length === 0) {
    return {
      selectedOnPageCount: 0,
      allOnPageSelected: false,
      someOnPageSelected: false,
    };
  }
  const selectedSet = new Set(selectedKeys);
  let selectedOnPageCount = 0;
  for (const key of pageKeys) {
    if (selectedSet.has(key)) selectedOnPageCount += 1;
  }
  return {
    selectedOnPageCount,
    allOnPageSelected: selectedOnPageCount === pageKeys.length,
    someOnPageSelected:
      selectedOnPageCount > 0 && selectedOnPageCount < pageKeys.length,
  };
}

export function selectionText(
  total: number,
  onPage: number | undefined,
  t: ReturnType<typeof useTranslations<'table'>>,
): string {
  const safeTotal = Math.max(0, Math.trunc(total));
  if (onPage === undefined) return t('selected', { total: safeTotal });
  const safeOnPage = Math.min(Math.max(0, Math.trunc(onPage)), safeTotal);
  if (safeOnPage === safeTotal) return t('onPage', { total: safeTotal });
  return t('acrossPages', { total: safeTotal, current: safeOnPage });
}
