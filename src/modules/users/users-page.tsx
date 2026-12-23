'use client';

import { useState } from 'react';
import { useFormatter, useTranslations } from 'next-intl';
import { Plus } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import { useTableState } from '@/hooks/use-table-state';
import { AccountConfirmation } from './components/account-confirmation';
import { DevQueryInfo } from './components/dev-query-info';
import { RowActions } from './components/user-actions';
import { UserBulkActions } from './components/user-bulk-actions';
import { Identity, RoleBadge, Status } from './components/user-cells';
import { UserDetailDrawer } from './components/user-detail';
import { UserFilters, userFilterChips } from './components/user-filters';
import { UserFormModal } from './components/user-form';
import {
  useHashFocus,
  useProtectedSelection,
  useUserList,
} from './hooks/use-user-list';
import { useUserColumns } from './users.columns';
import { USER_FILTER_KEYS, fullName, providerLabel } from './users.constants';
import type { AccountChange, AccountRow } from './users.types';

type Panel =
  | { type: 'detail'; row: AccountRow }
  | { type: 'form'; row?: AccountRow }
  | { type: 'confirm'; change: AccountChange };

export function UsersPageContent() {
  const t = useTranslations();
  const format = useFormatter();

  const table = useTableState({
    defaultLimit: 5,
    filterKeys: USER_FILTER_KEYS,
  });
  const [panel, setPanel] = useState<Panel | null>(null);
  const close = () => setPanel(null);
  const actions = {
    detail: (row: AccountRow) => setPanel({ type: 'detail', row }),
    edit: (row?: AccountRow) => setPanel({ type: 'form', row }),
    confirm: (change: AccountChange) => setPanel({ type: 'confirm', change }),
  };

  const { params, query, data, rows, loading, tableError, isPlaceholderData } =
    useUserList(table);
  const { protectedIds, eligible, select } = useProtectedSelection(
    rows,
    isPlaceholderData,
    table.selectedKeys,
    table.setSelectedKeys,
  );
  useHashFocus('#search', '#user-list input[type=search]');

  const view = useUserColumns(isPlaceholderData ? undefined : actions.detail);
  const detailRow =
    panel?.type === 'detail'
      ? (rows.find((r) => r.id === panel.row.id) ?? panel.row)
      : undefined;
  const chips = userFilterChips(
    table.filters,
    (key) => table.setFilter(key, ''),
    t,
  );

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
        sorting={{
          field: table.sortField,
          order: table.sortOrder,
          onChange: table.toggleSort,
          onSelect: table.toggleSort,
        }}
        search={{
          value: table.searchDraft,
          applied: table.search,
          onChange: table.setSearchDraft,
          placeholder: t('users.search'),
        }}
        filterSlot={
          <UserFilters filters={table.filters} onChange={table.setFilter} />
        }
        filterChips={chips}
        hasActiveFilter={!!table.search || chips.length > 0}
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
        empty={{
          title: t('users.empty'),
          message: t('users.emptyHint'),
          action: (
            <Button variant="primary" onClick={() => actions.edit()}>
              {t('users.add')}
            </Button>
          ),
        }}
        selection={{
          keys: table.selectedKeys,
          onChange: select,
          bulkActions: (
            <UserBulkActions
              eligible={eligible}
              protectedCount={protectedIds.size}
              disabled={isPlaceholderData}
              onConfirm={actions.confirm}
            />
          ),
        }}
        columnVisibility={view.visibility}
        density={{
          toggle: true,
          value: table.density,
          onChange: table.setDensity,
        }}
        expansion={{
          keys: table.expandedKeys,
          onToggle: table.toggleExpand,
          render: (row) => (
            <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-muted">
              <span>
                {t('users.provider')} · {providerLabel(row.provider, t)}
              </span>
              <span>
                {t('users.updatedAt')} ·{' '}
                {format.dateTime(new Date(row.updatedAt), 'shortDate')}
              </span>
            </div>
          ),
        }}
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
                onPageChange: table.setPage,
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
      <DevQueryInfo status={query.status} total={data?.total} params={params} />
    </div>
  );
}
