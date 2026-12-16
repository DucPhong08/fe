'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Eye,
  Lock,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
  Unlock,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DataTable,
  type DataTableColumn,
  type DataTableFilterChip,
} from '@/components/ui/data-table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ConfirmDialog } from '@/components/ui/modal';
import { Select } from '@/components/ui/select';
import { useToast } from '@/components/ui/toast';
import { useDelayedLoading } from '@/hooks/use-delayed-loading';
import { useDisclosure } from '@/hooks/use-disclosure';
import { useTableState } from '@/hooks/use-table-state';
import { queryString } from '@/lib/api-client';
import type { BaseQueryParams } from '@/types/api';
import { UserDetailDrawer } from './user-detail-drawer';
import { UserFormModal, type AccountFormErrors } from './user-form-modal';
import {
  deleteConfirmCopy,
  deletedToastCopy,
  EMPTY_ACCOUNT_FORM,
  filterSortPaginateAccounts,
  formatDateVi,
  formatNumberVi,
  INITIAL_ACCOUNTS,
  ROLE_BADGE_META,
  ROLE_FILTER_OPTIONS,
  STATUS_BADGE_META,
  STATUS_FILTER_OPTIONS,
  USER_DEFAULT_HIDDEN_COLUMNS,
  USER_FILTER_KEYS,
  type AccountFormValues,
  type AccountRow,
  type AccountStatus,
} from './users-data';
import { UsersInspector } from './users-inspector';

export function UsersWorkspace() {
  const { notify } = useToast();
  const table = useTableState({
    defaultLimit: 5,
    defaultSortField: 'createdAt',
    defaultSortOrder: 'desc',
    filterKeys: USER_FILTER_KEYS,
    syncUrl: true,
    defaultHiddenColumns: USER_DEFAULT_HIDDEN_COLUMNS,
    searchDebounceMs: 250,
  });
  const { setPage, setFilter } = table;

  const [accounts, setAccounts] = useState<AccountRow[]>(() => [
    ...INITIAL_ACCOUNTS,
  ]);
  const [simLoading, setSimLoading] = useState(false);
  const [simFetching, setSimFetching] = useState(false);
  const [simError, setSimError] = useState<string | null>(null);
  const fetchTimerRef = useRef<number | null>(null);
  const showSkeleton = useDelayedLoading(simLoading, 180, 500);

  const formModal = useDisclosure(false);
  const detailDrawer = useDisclosure(false);
  const deleteDialog = useDisclosure(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [inspectingId, setInspectingId] = useState<string | null>(null);
  const [pendingDeleteIds, setPendingDeleteIds] = useState<string[]>([]);

  const editingRow = useMemo(
    () =>
      editingId
        ? (accounts.find((item) => item.id === editingId) ?? null)
        : null,
    [accounts, editingId],
  );

  const inspectingRow = useMemo(
    () =>
      inspectingId
        ? (accounts.find((item) => item.id === inspectingId) ?? null)
        : null,
    [accounts, inspectingId],
  );

  const pendingDeleteRows = useMemo(() => {
    if (pendingDeleteIds.length === 0) return [];
    const idSet = new Set(pendingDeleteIds);
    return accounts.filter((item) => idSet.has(item.id));
  }, [accounts, pendingDeleteIds]);

  const [form, setForm] = useState<AccountFormValues>(EMPTY_ACCOUNT_FORM);
  const [formErrors, setFormErrors] = useState<AccountFormErrors>({});

  useEffect(() => {
    return () => {
      if (fetchTimerRef.current !== null) {
        window.clearTimeout(fetchTimerRef.current);
      }
    };
  }, []);

  const triggerSecondaryRefresh = () => {
    if (fetchTimerRef.current !== null) {
      window.clearTimeout(fetchTimerRef.current);
    }
    setSimFetching(true);
    fetchTimerRef.current = window.setTimeout(() => {
      fetchTimerRef.current = null;
      setSimFetching(false);
    }, 850);
  };

  const { pageResult } = useMemo(
    () =>
      filterSortPaginateAccounts(accounts, {
        page: table.page,
        limit: table.limit,
        search: table.search,
        sortField: table.sortField,
        sortOrder: table.sortOrder,
        filters: table.filters,
      }),
    [
      accounts,
      table.filters,
      table.limit,
      table.page,
      table.search,
      table.sortField,
      table.sortOrder,
    ],
  );

  useEffect(() => {
    if (table.page !== pageResult.page) setPage(pageResult.page);
  }, [pageResult.page, setPage, table.page]);

  const activeQueryParams: BaseQueryParams = {
    page: pageResult.page,
    limit: pageResult.limit,
    sort: ['email', 'createdAt'].includes(table.sortField)
      ? table.sortParam
      : undefined,
    q: table.search,
    filter: {
      ...(table.filters.role && { role: table.filters.role }),
      ...(table.filters.status && {
        isActive: table.filters.status === 'active',
      }),
    },
  };

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_ACCOUNT_FORM);
    setFormErrors({});
    formModal.open();
  };

  const openEditModal = (row: AccountRow) => {
    setEditingId(row.id);
    setForm({
      email: row.email,
      fullName: row.fullName,
      department: row.department,
      role: row.role,
      status: row.status,
      quota: String(row.quota),
    });
    setFormErrors({});
    formModal.open();
  };

  const closeFormModal = () => {
    formModal.close();
    setEditingId(null);
  };

  const openDetailDrawer = (row: AccountRow) => {
    setInspectingId(row.id);
    detailDrawer.open();
  };

  const closeDetailDrawer = () => {
    detailDrawer.close();
    setInspectingId(null);
  };

  const requestDelete = (ids: readonly string[]) => {
    const idSet = new Set(ids);
    const validIds = accounts
      .filter((item) => idSet.has(item.id))
      .map((item) => item.id);
    if (validIds.length === 0) return;
    setPendingDeleteIds(validIds);
    deleteDialog.open();
  };

  const confirmDelete = () => {
    if (pendingDeleteIds.length === 0) return;
    const deleteSet = new Set(pendingDeleteIds);
    const nextAccounts = accounts.filter((item) => !deleteSet.has(item.id));
    setAccounts(nextAccounts);
    table.setSelectedKeys(
      table.selectedKeys.filter((key) => !deleteSet.has(key)),
    );
    if (inspectingId && deleteSet.has(inspectingId)) {
      closeDetailDrawer();
    }
    if (editingId && deleteSet.has(editingId)) {
      closeFormModal();
    }
    notify({
      tone: 'info',
      ...deletedToastCopy(accounts.length - nextAccounts.length),
    });
    deleteDialog.close();
    setPendingDeleteIds([]);
  };

  const toggleStatus = (row: AccountRow) => {
    const nextStatus: AccountStatus =
      row.status === 'active' ? 'locked' : 'active';
    const nextAccounts = accounts.map((item) =>
      item.id === row.id ? { ...item, status: nextStatus } : item,
    );
    setAccounts(nextAccounts);
    notify({
      tone: 'success',
      title:
        nextStatus === 'locked' ? 'Đã khóa tài khoản' : 'Đã mở khóa tài khoản',
      description: `${row.fullName} (${row.email})`,
    });
  };

  const handleBulkStatus = (nextStatus: AccountStatus) => {
    const selectedSet = new Set(table.selectedKeys);
    const nextAccounts = accounts.map((item) =>
      selectedSet.has(item.id) ? { ...item, status: nextStatus } : item,
    );
    setAccounts(nextAccounts);
    notify({
      tone: 'success',
      title: `Đã cập nhật ${table.selectedKeys.length} tài khoản`,
      description:
        nextStatus === 'active'
          ? 'Chuyển trạng thái sang Hoạt động.'
          : 'Chuyển trạng thái sang Tạm khóa.',
    });
    table.setSelectedKeys([]);
  };

  const handleSaveAccount = () => {
    const errors: AccountFormErrors = {};
    const normalizedEmail = form.email.trim().toLowerCase();
    const trimmedName = form.fullName.trim();
    const trimmedDept = form.department.trim();
    const parsedQuota = Number(form.quota.trim());

    if (!normalizedEmail) {
      errors.email = 'Email là bắt buộc';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      errors.email = 'Định dạng email không hợp lệ';
    } else if (
      accounts.some(
        (item) => item.email === normalizedEmail && item.id !== editingId,
      )
    ) {
      errors.email = 'Email này đã được sử dụng.';
    }

    if (!trimmedName) {
      errors.fullName = 'Họ và tên không được để trống';
    } else if (trimmedName.length > 150) {
      errors.fullName = 'Họ và tên tối đa 150 ký tự';
    }

    if (!trimmedDept) {
      errors.department = 'Đơn vị công tác không được để trống';
    }

    if (
      form.quota.trim() === '' ||
      !Number.isSafeInteger(parsedQuota) ||
      parsedQuota < 0
    ) {
      errors.quota = 'Hạn mức phải là số nguyên không âm';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const values = {
      email: normalizedEmail,
      fullName: trimmedName,
      department: trimmedDept,
      role: form.role,
      status: form.status,
      quota: parsedQuota,
    };

    if (editingId && editingRow) {
      setAccounts(
        accounts.map((item) =>
          item.id === editingId ? { ...item, ...values } : item,
        ),
      );
      notify({
        tone: 'success',
        title: 'Đã cập nhật tài khoản',
        description: normalizedEmail,
      });
    } else {
      const created: AccountRow = {
        id: `usr-${Date.now().toString(36)}`,
        ...values,
        lastLoginIp: 'Chưa đăng nhập',
        createdAt: new Date().toISOString(),
      };
      setAccounts((prev) => [created, ...prev]);
      notify({
        tone: 'success',
        title: 'Đã tạo tài khoản mới',
        description: `Đã thêm ${trimmedName} (${normalizedEmail}).`,
      });
    }

    closeFormModal();
  };

  const columns: DataTableColumn<AccountRow>[] = [
    {
      id: 'fullName',
      header: 'Người dùng',
      sortable: true,
      hideable: false,
      widthClassName: 'min-w-[11rem]',
      cell: (row) => (
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-light text-xs font-semibold text-primary xl:inline-flex"
          >
            {row.fullName
              .split(/\s+/)
              .slice(-2)
              .map((word) => word[0])
              .join('')
              .toUpperCase()}
          </span>
          <div className="min-w-0 max-w-[10rem] md:max-w-[12rem] xl:max-w-[14rem]">
            <button
              type="button"
              onClick={() => openDetailDrawer(row)}
              className="block min-h-6 max-w-full cursor-pointer truncate rounded text-left font-semibold text-foreground hover:text-primary hover:underline"
              title={row.fullName}
            >
              {row.fullName}
            </button>
            <span
              className="mt-0.5 block truncate text-xs text-muted"
              title={row.department}
            >
              {row.department}
            </span>
          </div>
        </div>
      ),
    },
    {
      id: 'email',
      header: 'Email',
      sortable: true,
      widthClassName: 'hidden xl:table-cell',
      cellClassName: 'whitespace-nowrap',
      cell: (row) => (
        <span
          className="block max-w-[12rem] truncate text-[13px] text-muted xl:max-w-[14rem]"
          title={row.email}
        >
          {row.email}
        </span>
      ),
    },
    {
      id: 'role',
      header: 'Vai trò',
      cellClassName: 'whitespace-nowrap',
      cell: (row) => {
        const meta = ROLE_BADGE_META[row.role];
        return <Badge tone={meta.tone}>{meta.label}</Badge>;
      },
    },
    {
      id: 'status',
      header: 'Trạng thái',
      cellClassName: 'whitespace-nowrap',
      cell: (row) => {
        const meta = STATUS_BADGE_META[row.status];
        return (
          <Badge tone={meta.tone} dot>
            {meta.label}
          </Badge>
        );
      },
    },
    {
      id: 'quota',
      header: 'Hạn mức',
      defaultHidden: true,
      sortable: true,
      align: 'right',
      cellClassName: 'whitespace-nowrap',
      cell: (row) => (
        <span className="font-mono text-xs font-medium tabular-nums">
          {formatNumberVi(row.quota)}
        </span>
      ),
    },
    {
      id: 'lastLoginIp',
      header: 'IP gần nhất',
      defaultHidden: true,
      cellClassName: 'whitespace-nowrap',
      cell: (row) => (
        <span className="font-mono text-xs text-muted">{row.lastLoginIp}</span>
      ),
    },
    {
      id: 'createdAt',
      header: 'Ngày tạo',
      sortable: true,
      hideBelow: 'md',
      cellClassName: 'whitespace-nowrap',
      cell: (row) => (
        <span className="text-xs tabular-nums text-muted">
          {formatDateVi(row.createdAt)}
        </span>
      ),
    },
  ];

  const filterChips: DataTableFilterChip[] = useMemo(() => {
    const chips: DataTableFilterChip[] = [];
    if (table.filters.role) {
      const roleMeta =
        ROLE_BADGE_META[table.filters.role as keyof typeof ROLE_BADGE_META];
      chips.push({
        id: 'role',
        label: `Vai trò: ${roleMeta?.label ?? table.filters.role}`,
        onRemove: () => setFilter('role', ''),
      });
    }
    if (table.filters.status) {
      const statusMeta =
        STATUS_BADGE_META[
          table.filters.status as keyof typeof STATUS_BADGE_META
        ];
      chips.push({
        id: 'status',
        label: `Trạng thái: ${statusMeta?.label ?? table.filters.status}`,
        onRemove: () => setFilter('status', ''),
      });
    }
    return chips;
  }, [setFilter, table.filters.role, table.filters.status]);

  const hasActiveFilter =
    Boolean(table.search.trim()) || filterChips.length > 0;
  const confirmCopy = deleteConfirmCopy(
    pendingDeleteRows,
    pendingDeleteIds.length,
  );
  const compiledQueryUrl = `/users${queryString(activeQueryParams)}`;

  return (
    <div className="space-y-6">
      <p role="status" className="sr-only">
        {pageResult.total} tài khoản. Trang {pageResult.page}.
      </p>
      <DataTable
        caption="Danh sách tài khoản hệ thống"
        tableClassName="min-w-[36rem]"
        columns={columns}
        rows={pageResult.data}
        getRowKey={(row) => row.id}
        isLoading={
          showSkeleton || simLoading || (!table.keepPreviousData && simFetching)
        }
        isFetching={table.keepPreviousData && simFetching}
        error={simError}
        onRetry={() => setSimError(null)}
        sortField={table.sortField}
        sortOrder={table.sortOrder}
        onSortChange={table.toggleSort}
        onSortSelect={table.toggleSort}
        searchValue={table.searchDraft}
        appliedSearch={table.search}
        onSearchChange={table.setSearchDraft}
        searchPlaceholder="Tìm email, họ tên, đơn vị…"
        filterSlot={
          <div className="grid w-full grid-cols-2 gap-2 sm:w-auto">
            <Select
              aria-label="Lọc theo vai trò"
              value={table.filters.role ?? ''}
              onChange={(e) => table.setFilter('role', e.target.value)}
              options={ROLE_FILTER_OPTIONS}
              wrapperClassName="min-w-0 sm:w-40"
              className="text-sm"
            />
            <Select
              aria-label="Lọc theo trạng thái"
              value={table.filters.status ?? ''}
              onChange={(e) => table.setFilter('status', e.target.value)}
              options={STATUS_FILTER_OPTIONS}
              wrapperClassName="min-w-0 sm:w-40"
              className="text-sm"
            />
          </div>
        }
        toolbarActions={
          <Button
            variant="primary"
            icon={Plus}
            className="px-3 sm:px-4"
            onClick={openCreateModal}
            size="md"
          >
            Thêm tài khoản
          </Button>
        }
        filterChips={filterChips}
        hasActiveFilter={hasActiveFilter}
        onClearFilters={table.resetFilters}
        emptyTitle="Chưa có tài khoản nào"
        emptyMessage="Thêm tài khoản để bắt đầu quản lý người dùng."
        emptyAction={
          <Button variant="primary" onClick={openCreateModal}>
            + Thêm tài khoản
          </Button>
        }
        selectable
        selectedKeys={table.selectedKeys}
        onSelectionChange={table.setSelectedKeys}
        bulkActions={
          <>
            <Button
              variant="outline"
              size="sm"
              icon={Unlock}
              onClick={() => handleBulkStatus('active')}
            >
              Mở khóa
            </Button>
            <Button
              variant="outline"
              size="sm"
              icon={Lock}
              onClick={() => handleBulkStatus('locked')}
            >
              Khóa
            </Button>
            <span
              aria-hidden="true"
              className="mx-0.5 h-5 w-px shrink-0 bg-border"
            />
            <Button
              variant="danger"
              size="sm"
              icon={Trash2}
              onClick={() => requestDelete(table.selectedKeys)}
            >
              Xóa {table.selectedKeys.length} dòng
            </Button>
          </>
        }
        enableColumnVisibility
        columnVisibility={table.columnVisibility}
        onColumnVisibilityChange={(colId) =>
          table.toggleColumnVisibility(colId)
        }
        enableDensityToggle
        density={table.density}
        onDensityChange={table.setDensity}
        expandedKeys={table.expandedKeys}
        onToggleExpand={table.toggleExpand}
        renderExpandedRow={(row) => (
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="grid min-w-0 grid-cols-1 gap-x-5 gap-y-2 text-sm [overflow-wrap:anywhere] sm:grid-cols-2">
              <div>
                <span className="text-muted">Email </span>
                <span className="font-medium">{row.email}</span>
              </div>
              <div>
                <span className="text-muted">Hạn mức </span>
                <span className="font-medium">{formatNumberVi(row.quota)}</span>
              </div>
              <div>
                <span className="text-muted">Đơn vị: </span>
                <span className="font-medium text-foreground">
                  {row.department}
                </span>
              </div>
              <div>
                <span className="text-muted">IP gần nhất: </span>
                <span className="font-mono text-foreground">
                  {row.lastLoginIp}
                </span>
              </div>
              <div>
                <span className="text-muted">Ngày tạo (UTC): </span>
                <span className="tabular-nums text-foreground">
                  {formatDateVi(row.createdAt)}
                </span>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                icon={Eye}
                onClick={() => openDetailDrawer(row)}
              >
                Chi tiết
              </Button>
              <Button
                variant="outline"
                size="sm"
                icon={Pencil}
                onClick={() => openEditModal(row)}
              >
                Sửa
              </Button>
            </div>
          </div>
        )}
        stickyHeader
        rowActions={(row) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={`Thao tác cho ${row.fullName}`}
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-foreground/5 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:h-8 sm:w-8"
              >
                <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                icon={Eye}
                onSelect={() => openDetailDrawer(row)}
              >
                Xem chi tiết
              </DropdownMenuItem>
              <DropdownMenuItem
                icon={Pencil}
                onSelect={() => openEditModal(row)}
              >
                Chỉnh sửa
              </DropdownMenuItem>
              <DropdownMenuItem
                icon={row.status === 'active' ? Lock : Unlock}
                onSelect={() => toggleStatus(row)}
              >
                {row.status === 'active'
                  ? 'Tạm khóa tài khoản'
                  : 'Mở khóa tài khoản'}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                icon={Trash2}
                danger
                onSelect={() => requestDelete([row.id])}
              >
                Xóa tài khoản
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        renderMobileRow={(row) => {
          const roleMeta = ROLE_BADGE_META[row.role];
          const statusMeta = STATUS_BADGE_META[row.status];
          return (
            <div className="space-y-2">
              <div className="min-w-0">
                <button
                  type="button"
                  onClick={() => openDetailDrawer(row)}
                  className="inline-flex min-h-10 cursor-pointer items-center break-words text-left text-sm font-semibold [overflow-wrap:anywhere] text-foreground underline-offset-4 hover:underline"
                >
                  {row.fullName}
                </button>
                <p className="break-all text-[13px] text-muted">{row.email}</p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge tone={statusMeta.tone} dot>
                    {statusMeta.label}
                  </Badge>
                  <Badge tone={roleMeta.tone}>{roleMeta.label}</Badge>
                </div>
                <span className="text-xs tabular-nums text-muted">
                  Hạn mức {formatNumberVi(row.quota)}
                </span>
              </div>
            </div>
          );
        }}
        pagination={{
          page: pageResult.page,
          limit: pageResult.limit,
          total: pageResult.total,
          totalPages: pageResult.totalPages,
          onPageChange: table.setPage,
          onLimitChange: table.setLimit,
          limitOptions: [5, 10, 20],
          itemLabel: 'tài khoản',
        }}
      />

      <UsersInspector
        compiledQueryUrl={compiledQueryUrl}
        syncUrl={table.syncUrl}
        pageResult={pageResult}
        simLoading={simLoading}
        simFetching={simFetching}
        simError={simError}
        onToggleSkeleton={() => {
          setSimError(null);
          setSimLoading((v) => !v);
        }}
        onTriggerFetching={triggerSecondaryRefresh}
        onToggleError={() => {
          setSimLoading(false);
          setSimError((prev) =>
            prev
              ? null
              : 'Chưa tải được danh sách tài khoản. Vui lòng thử lại.',
          );
        }}
      />

      <UserFormModal
        open={formModal.isOpen && (!editingId || Boolean(editingRow))}
        onClose={closeFormModal}
        editingRow={editingRow}
        form={form}
        errors={formErrors}
        onChange={setForm}
        onSubmit={handleSaveAccount}
      />

      <UserDetailDrawer
        open={detailDrawer.isOpen}
        onClose={closeDetailDrawer}
        row={inspectingRow}
        onEdit={openEditModal}
        onDelete={(id) => requestDelete([id])}
      />

      <ConfirmDialog
        open={deleteDialog.isOpen}
        onClose={() => {
          deleteDialog.close();
          setPendingDeleteIds([]);
        }}
        onConfirm={confirmDelete}
        tone="danger"
        title={confirmCopy.title}
        description={confirmCopy.description}
        confirmLabel={confirmCopy.confirmLabel}
      />
    </div>
  );
}
