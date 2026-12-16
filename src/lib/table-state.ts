import { createTranslator } from 'next-intl';
import table from '@/i18n/messages/vi/table.json';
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

export interface PageSelectionState {
  selectedOnPageCount: number;
  allOnPageSelected: boolean;
  someOnPageSelected: boolean;
}

const DEFAULT_LIMIT = 10;
const DEFAULT_SORT_FIELD = 'createdAt';
const DEFAULT_SORT_ORDER: SortOrder = 'desc';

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
  defaultField = DEFAULT_SORT_FIELD,
  defaultOrder: SortOrder = DEFAULT_SORT_ORDER,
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

export function readFilterParam(sp: URLSearchParams, key: string): string {
  return (
    sp.get(`filter[${key}]`) ??
    sp.get(`filter[${key}][eq]`) ??
    sp.get(key) ??
    ''
  );
}

export function deleteFilterParam(sp: URLSearchParams, key: string): void {
  sp.delete(key);
  sp.delete(`filter[${key}]`);
  sp.delete(`filter[${key}][eq]`);
}

function toSearchParams(input: URLSearchParams | string): URLSearchParams {
  return typeof input === 'string'
    ? new URLSearchParams(input)
    : new URLSearchParams(input.toString());
}

export function parseTableQueryParams(
  input: URLSearchParams | string,
  defaults: TableQueryDefaults = {},
): TableQueryState {
  const {
    defaultLimit = DEFAULT_LIMIT,
    defaultSortField = DEFAULT_SORT_FIELD,
    defaultSortOrder = DEFAULT_SORT_ORDER,
    filterKeys = [],
  } = defaults;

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

export function withUrlPage(
  current: URLSearchParams | string,
  page: number,
): URLSearchParams {
  const next = toSearchParams(current);
  const safePage = Number.isFinite(page) ? Math.trunc(page) : 1;
  if (safePage <= 1) next.delete('page');
  else next.set('page', String(safePage));
  return next;
}

export function withUrlLimit(
  current: URLSearchParams | string,
  limit: number,
  defaultLimit = DEFAULT_LIMIT,
): URLSearchParams {
  const next = toSearchParams(current);
  next.delete('page');
  const safeLimit = Number.isFinite(limit) ? Math.trunc(limit) : defaultLimit;
  if (safeLimit <= 0 || safeLimit === defaultLimit) next.delete('limit');
  else next.set('limit', String(safeLimit));
  return next;
}

export function withUrlSearch(
  current: URLSearchParams | string,
  search: string,
): URLSearchParams {
  const next = toSearchParams(current);
  next.delete('page');
  const trimmed = search.trim();
  if (!trimmed) next.delete('q');
  else next.set('q', trimmed);
  return next;
}

export function withUrlSort(
  current: URLSearchParams | string,
  currentSort: Pick<TableQueryState, 'sortField' | 'sortOrder'>,
  field: string,
  order?: SortOrder,
): URLSearchParams {
  const next = toSearchParams(current);
  next.delete('page');
  const { sortOrder } = applyLocalSort(currentSort, field, order);
  next.set('sort', formatSortParam(field, sortOrder));
  return next;
}

export function withUrlFilter(
  current: URLSearchParams | string,
  key: string,
  value: string,
): URLSearchParams {
  const next = toSearchParams(current);
  next.delete('page');
  deleteFilterParam(next, key);
  if (value) next.set(key, value);
  return next;
}

export function withoutUrlFilters(
  current: URLSearchParams | string,
  filterKeys: readonly string[],
): URLSearchParams {
  const next = toSearchParams(current);
  next.delete('page');
  next.delete('q');
  for (const key of filterKeys) {
    deleteFilterParam(next, key);
  }
  return next;
}

export function applyLocalPage(
  state: TableQueryState,
  page: number,
): TableQueryState {
  const safePage = Number.isFinite(page) ? Math.max(1, Math.trunc(page)) : 1;
  return { ...state, page: safePage };
}

export function applyLocalLimit(
  state: TableQueryState,
  limit: number,
): TableQueryState {
  const safeLimit =
    Number.isFinite(limit) && limit >= 1 ? Math.trunc(limit) : state.limit;
  return { ...state, page: 1, limit: safeLimit };
}

export function applyLocalSearch(
  state: TableQueryState,
  search: string,
): TableQueryState {
  return { ...state, page: 1, search: search.trim() };
}

export function applyLocalSort<
  T extends Pick<TableQueryState, 'sortField' | 'sortOrder'>,
>(state: T, field: string, order?: SortOrder) {
  const sortOrder =
    order ??
    (state.sortField === field && state.sortOrder === 'asc' ? 'desc' : 'asc');
  return { ...state, page: 1, sortField: field, sortOrder };
}

export function applyLocalFilter(
  state: TableQueryState,
  key: string,
  value: string,
): TableQueryState {
  const nextFilters = { ...state.filters };
  if (!value) delete nextFilters[key];
  else nextFilters[key] = value;
  return { ...state, page: 1, filters: nextFilters };
}

export function resetLocalQuery(state: TableQueryState): TableQueryState {
  return { ...state, page: 1, search: '', filters: {} };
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
  onPage?: number,
  t = createTranslator({
    locale: 'vi',
    messages: { table },
    namespace: 'table',
  }),
): string {
  const safeTotal = Math.max(0, Math.trunc(total));
  if (onPage === undefined) return t('selected', { total: safeTotal });
  const safeOnPage = Math.min(Math.max(0, Math.trunc(onPage)), safeTotal);
  if (safeOnPage === safeTotal) return t('onPage', { total: safeTotal });
  return t('acrossPages', { total: safeTotal, current: safeOnPage });
}
