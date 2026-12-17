'use client';
import { useFormatter, useTranslations } from 'next-intl';

import { useEffect, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Lock, Plus, Trash2, Unlock } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  DataTable,
  type DataTableFilterChip,
} from '@/components/ui/data-table';
import { Select } from '@/components/ui/select';
import { useTableState } from '@/hooks/use-table-state';
import { errorMessage } from '@/lib/api-error';
import { queryString } from '@/lib/api-client';
import type { BaseQueryParams } from '@/types/api';
import { UserDetailDrawer } from './components/user-detail';
import { UserFormModal } from './components/user-form';
import { AccountConfirmation } from './components/account-confirmation';
import { Identity, RoleBadge, Status } from './components/user-cells';
import { RowActions } from './components/user-actions';
import {
  ROLE_KEYS,
  USER_FIELDS,
  USER_FILTER_KEYS,
  fullName,
  providerLabel,
} from './users.constants';
import type { AccountRow, AccountChange } from './users.types';
import { usersPageQuery } from './users.api';
import { useUserColumns } from './users.columns';

type Panel =
  | { type: 'detail'; row: AccountRow }
  | { type: 'form'; row?: AccountRow }
  | { type: 'confirm'; change: AccountChange };

export function UsersPageContent() {
  const t = useTranslations();
  const format = useFormatter();

  const roleOptions = [
    { value: '', label: t('common.role') },
    ...Object.entries(ROLE_KEYS).map(([value, key]) => ({
      value,
      label: t(key),
    })),
  ];
  const statusOptions = [
    { value: '', label: t('common.status') },
    { value: 'active', label: t('users.active') },
    { value: 'locked', label: t('users.locked') },
  ];
  const table = useTableState({
    defaultLimit: 5,
    filterKeys: USER_FILTER_KEYS,
  });
  const {
    page,
    limit,
    search,
    filters,
    sortParam,
    setPage,
    selectedKeys,
    setSelectedKeys,
  } = table;
  const [panel, setPanel] = useState<Panel | null>(null);
  const close = () => setPanel(null);
  const actions = {
    detail: (row: AccountRow) => setPanel({ type: 'detail', row }),
    edit: (row?: AccountRow) => setPanel({ type: 'form', row }),
    confirm: (change: AccountChange) => setPanel({ type: 'confirm', change }),
  };
  const [protectedIds, setProtectedIds] = useState<Set<string>>(
    () => new Set(),
  );
  let isActiveFilter: boolean | undefined;
  if (filters.status === 'active') isActiveFilter = true;
  else if (filters.status === 'locked') isActiveFilter = false;

  const params: BaseQueryParams = {
    page,
    limit: Math.min(limit, 100),
    sort: sortParam,
    q: search || undefined,
    fields: USER_FIELDS,
    filter: {
      role: filters.role || undefined,
      isActive: isActiveFilter,
    },
  };
  const query = useQuery({
    ...usersPageQuery(params),
    placeholderData: table.keepPreviousData ? keepPreviousData : undefined,
  });
  const { isPlaceholderData } = query;
  const data = isPlaceholderData && query.isPaused ? undefined : query.data;
  const rows = data?.data ?? [];
  const detailRow =
    panel?.type === 'detail'
      ? (rows.find((r) => r.id === panel.row.id) ?? panel.row)
      : undefined;
  const loading =
    query.isLoading || (query.isFetching && isPlaceholderData && !rows.length);
  let tableError: string | null = null;
  if (query.error) tableError = errorMessage(query.error, t);
  else if (query.isPaused && !data) tableError = t('users.loadingError');
  const view = useUserColumns(isPlaceholderData ? undefined : actions.detail);
  const eligible = selectedKeys.filter((key) => !protectedIds.has(key));
  const totalPages = data?.totalPages;
  useEffect(() => {
    if (
      !isPlaceholderData &&
      totalPages !== undefined &&
      page > Math.max(1, totalPages)
    )
      setPage(Math.max(1, totalPages));
  }, [isPlaceholderData, totalPages, page, setPage]);
  useEffect(() => {
    if (location.hash === '#search') {
      document
        .querySelector<HTMLInputElement>('#user-list input[type=search]')
        ?.focus();
      window.history.replaceState(
        window.history.state,
        '',
        location.pathname + location.search,
      );
    }
  }, []);
  const chips: DataTableFilterChip[] = [];
  for (const key of USER_FILTER_KEYS) {
    const value = filters[key];
    if (!value) continue;
    const options = key === 'status' ? statusOptions : roleOptions;
    chips.push({
      id: key,
      label: options.find((item) => item.value === value)?.label ?? value,
      onRemove: () => table.setFilter(key, ''),
    });
  }
  const filtered = !!search || chips.length > 0;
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

  return (
    <div id="user-list" className="space-y-4">
      <p role="status" className="sr-only">
        {query.isFetching
          ? t('common.loading')
          : data && t('users.page', { count: data.total, page: data.page })}
      </p>
      {query.isPaused && (
        <Alert
          tone="warning"
          title={t('common.offline')}
          description={t('users.offline')}
        />
      )}
      <DataTable
        caption={t('users.list')}
        columns={view.columns}
        rows={rows}
        getRowKey={(row) => row.id}
        isLoading={loading}
        isFetching={query.isFetching && !loading}
        error={tableError}
        onRetry={() => void query.refetch()}
        sortField={table.sortField}
        sortOrder={table.sortOrder}
        onSortChange={table.toggleSort}
        onSortSelect={table.toggleSort}
        searchValue={table.searchDraft}
        appliedSearch={search}
        onSearchChange={table.setSearchDraft}
        searchPlaceholder={t('users.search')}
        filterSlot={
          <div className="grid w-full grid-cols-2 gap-2 sm:w-auto">
            <Select
              aria-label={t('users.filterRole')}
              value={filters.role ?? ''}
              onChange={(e) => table.setFilter('role', e.target.value)}
              options={roleOptions}
              wrapperClassName="min-w-0 sm:w-40"
            />
            <Select
              aria-label={t('users.filterStatus')}
              value={filters.status ?? ''}
              onChange={(e) => table.setFilter('status', e.target.value)}
              options={statusOptions}
              wrapperClassName="min-w-0 sm:w-36"
            />
          </div>
        }
        filterChips={chips}
        hasActiveFilter={filtered}
        onClearFilters={table.resetFilters}
        toolbarActions={
          <>
            {view.control}
            <Button
              variant="primary"
              icon={Plus}
              onClick={() => actions.edit()}
              className="px-3"
            >
              {t('users.add')}
            </Button>
          </>
        }
        emptyTitle={t('users.empty')}
        emptyMessage={t('users.emptyHint')}
        emptyAction={
          <Button variant="primary" onClick={() => actions.edit()}>
            {t('users.add')}
          </Button>
        }
        selectable
        selectedKeys={selectedKeys}
        onSelectionChange={select}
        bulkActions={
          <>
            {protectedIds.size > 0 && (
              <span className="text-sm text-muted">
                {t('users.protect', { count: protectedIds.size })}
              </span>
            )}
            <Button
              size="sm"
              icon={Unlock}
              disabled={isPlaceholderData || !eligible.length}
              onClick={() =>
                actions.confirm({ ids: eligible, action: 'activate' })
              }
            >
              {t('users.activate')}
            </Button>
            <Button
              size="sm"
              icon={Lock}
              disabled={isPlaceholderData || !eligible.length}
              onClick={() =>
                actions.confirm({ ids: eligible, action: 'deactivate' })
              }
            >
              {t('users.deactivate')}
            </Button>
            <span
              aria-hidden="true"
              className="mx-0.5 hidden h-5 w-px bg-border sm:inline-block"
            />
            <Button
              size="sm"
              icon={Trash2}
              disabled={isPlaceholderData || !eligible.length}
              variant="danger"
              onClick={() =>
                actions.confirm({ ids: eligible, action: 'delete' })
              }
            >
              {t('users.delete')}
            </Button>
          </>
        }
        columnVisibility={view.visibility}
        enableDensityToggle
        density={table.density}
        onDensityChange={table.setDensity}
        expandedKeys={table.expandedKeys}
        onToggleExpand={table.toggleExpand}
        renderExpandedRow={(row) => (
          <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-muted">
            <span>
              {t('users.provider')} · {providerLabel(row.provider, t)}
            </span>
            <span>
              {t('users.updatedAt')} ·{' '}
              {format.dateTime(new Date(row.updatedAt), 'shortDate')}
            </span>
          </div>
        )}
        stickyHeader
        rowActions={(row) =>
          !isPlaceholderData && <RowActions row={row} actions={actions} />
        }
        renderMobileRow={(row) => (
          <div className="space-y-3">
            <Identity
              row={row}
              onOpen={isPlaceholderData ? undefined : actions.detail}
            />
            <div className="flex flex-wrap items-center gap-2">
              <RoleBadge row={row} />
              <Status active={row.isActive} />
            </div>
          </div>
        )}
        pagination={
          data
            ? {
                page: data.page,
                limit: data.limit,
                total: data.total,
                totalPages: data.totalPages,
                onPageChange: setPage,
                onLimitChange: table.setLimit,
                limitOptions: [5, 10, 20, 50, 100],
                itemLabel: t('users.unit', { count: data.total }),
              }
            : undefined
        }
      />
      {detailRow && (
        <UserDetailDrawer
          row={detailRow}
          onClose={close}
          onEdit={() => actions.edit(detailRow)}
          onDelete={() =>
            actions.confirm({
              action: 'delete',
              ids: [detailRow.id],
              name: fullName(detailRow),
            })
          }
        />
      )}
      {panel?.type === 'form' && (
        <UserFormModal row={panel.row} onClose={close} />
      )}
      {panel?.type === 'confirm' && (
        <AccountConfirmation
          change={panel.change}
          onClose={close}
          onSuccess={() => {
            select([]);
            close();
          }}
        />
      )}
      {process.env.NODE_ENV === 'development' && (
        <details className="rounded-card border border-border p-4 text-sm text-muted">
          <summary className="-my-3 cursor-pointer rounded py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring md:my-0 md:py-0">
            {t('users.queryInfo')}
          </summary>
          <p className="mt-3">
            {query.status} ·{' '}
            {data?.total === undefined
              ? '—'
              : t('users.count', { count: data.total })}
          </p>
          <code className="break-all">GET /users{queryString(params)}</code>
        </details>
      )}
    </div>
  );
}
