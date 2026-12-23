'use client';

import { useEffect, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import type { useTableState } from '@/hooks/use-table-state';
import { errorMessage } from '@/lib/api-error';
import type { BaseQueryParams } from '@/types/api';
import { usersPageQuery } from '../users.api';
import { USER_FIELDS } from '../users.constants';
import type { AccountRow } from '../users.types';

// Khớp DEFAULT_MAX_LIMIT ở back/src/infra/repositories/common/repository.ts
const MAX_PAGE_LIMIT = 100;

const STATUS_TO_ACTIVE: Record<string, boolean> = {
  active: true,
  locked: false,
};

export function useUserList(table: ReturnType<typeof useTableState>) {
  const t = useTranslations();
  const { page, limit, search, filters, sortParam, setPage } = table;

  const params: BaseQueryParams = {
    page,
    limit: Math.min(limit, MAX_PAGE_LIMIT),
    sort: sortParam,
    q: search || undefined,
    fields: USER_FIELDS,
    filter: {
      role: filters.role || undefined,
      isActive: filters.status ? STATUS_TO_ACTIVE[filters.status] : undefined,
    },
  };

  const query = useQuery({
    ...usersPageQuery(params),
    placeholderData: table.keepPreviousData ? keepPreviousData : undefined,
  });

  const { isPlaceholderData } = query;
  const data = isPlaceholderData && query.isPaused ? undefined : query.data;
  const rows = data?.data ?? [];
  const loading =
    query.isLoading || (query.isFetching && isPlaceholderData && !rows.length);

  let tableError: string | null = null;
  if (query.error) tableError = errorMessage(query.error, t);
  else if (query.isPaused && !data) tableError = t('users.loadingError');

  const totalPages = data?.totalPages;
  useEffect(() => {
    if (
      !isPlaceholderData &&
      totalPages !== undefined &&
      page > Math.max(1, totalPages)
    ) {
      setPage(Math.max(1, totalPages));
    }
  }, [isPlaceholderData, totalPages, page, setPage]);

  return {
    params,
    query,
    data,
    rows,
    loading,
    tableError,
    isPlaceholderData,
  };
}

export function useProtectedSelection(
  rows: readonly AccountRow[],
  isPlaceholderData: boolean,
  selectedKeys: readonly string[],
  setSelectedKeys: (keys: string[]) => void,
) {
  const [protectedIds, setProtectedIds] = useState<Set<string>>(
    () => new Set(),
  );
  const eligible = selectedKeys.filter((key) => !protectedIds.has(key));

  function select(keys: string[]) {
    if (isPlaceholderData && keys.length) return;
    const selected = new Set(keys);
    const admins = new Set([...protectedIds].filter((id) => selected.has(id)));
    for (const row of rows) {
      if (row.role === 'admin' && selected.has(row.id)) admins.add(row.id);
    }
    setProtectedIds(admins);
    setSelectedKeys(keys);
  }

  return { protectedIds, eligible, select };
}

export function useHashFocus(hash: string, selector: string) {
  useEffect(() => {
    if (location.hash !== hash) return;
    document.querySelector<HTMLInputElement>(selector)?.focus();
    window.history.replaceState(
      window.history.state,
      '',
      location.pathname + location.search,
    );
  }, [hash, selector]);
}
