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
  clampAccountPage,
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

  const activeQueryParams: BaseQueryParams = useMemo(
    () => ({
      page: table.page,
      limit: table.limit,
      sort: table.sortParam,
      q: table.search || undefined,
      filter: {
        ...(table.filters.role && { role: table.filters.role }),
        ...(table.filters.status && {
          isActive: table.filters.status === 'active',
        }),
      },
    }),
    [
      table.filters.role,
      table.filters.status,
      table.limit,
      table.page,
      table.search,
      table.sortParam,
    ],
  );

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

  const syncValidPage = (nextAccounts: readonly AccountRow[]) => {
    if (table.page <= 1) return;
    const nextPage = clampAccountPage(nextAccounts, {
      page: table.page,
      limit: table.limit,
      search: table.search,
      sortField: table.sortField,
      sortOrder: table.sortOrder,
      filters: table.filters,
    });
    if (nextPage !== table.page) {
      table.setPage(nextPage);
    }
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

  const requestDelete = (ids: string[]) => {
    setPendingDeleteIds(ids);
    deleteDialog.open();
  };

  const confirmDelete = () => {
    if (pendingDeleteIds.length === 0) return;
    const deleteSet = new Set(pendingDeleteIds);
    const removedCount = accounts.reduce(
      (sum, item) => sum + (deleteSet.has(item.id) ? 1 : 0),
      0,
    );
    const nextAccounts = accounts.filter((item) => !deleteSet.has(item.id));
    setAccounts(nextAccounts);
    syncValidPage(nextAccounts);
    table.setSelectedKeys(
      table.selectedKeys.filter((key) => !deleteSet.has(key)),
    );
    if (inspectingId && deleteSet.has(inspectingId)) {
      closeDetailDrawer();
    }
    if (editingId && deleteSet.has(editingId)) {
      closeFormModal();
    }
    const toastCopy = deletedToastCopy(removedCount || deleteSet.size);
    notify({
      tone: 'info',
      title: toastCopy.title,
      description: toastCopy.description,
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
    syncValidPage(nextAccounts);
    notify({
      tone: 'success',
      title:
        nextStatus === 'locked'
          ? 'Đã khóa tài khoản'
          : 'Đã mở khóa tài khoản',
      description: `${row.fullName} (${row.email})`,
    });
  };

  const handleBulkStatus = (nextStatus: AccountStatus) => {
    const selectedSet = new Set(table.selectedKeys);
    const nextAccounts = accounts.map((item) =>
      selectedSet.has(item.id) ? { ...item, status: nextStatus } : item,
    );
    setAccounts(nextAccounts);
    syncValidPage(nextAccounts);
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
      errors.email = 'EMAIL_TAKEN: Email đã được sử dụng trong hệ thống';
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
      !Number.isFinite(parsedQuota) ||
      parsedQuota < 0
    ) {
      errors.quota = 'Hạn mức phải là số không âm';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      requestAnimationFrame(() => {
        document
          .querySelector<HTMLElement>('[role="dialog"] [aria-invalid="true"]')
          ?.focus();
      });
      return;
    }

    if (editingId && editingRow) {
      const nextAccounts = accounts.map((item) =>
        item.id === editingId
          ? {
              ...item,
              email: normalizedEmail,
              fullName: trimmedName,
              department: trimmedDept,
              role: form.role,
              status: form.status,
              quota: parsedQuota,
            }
          : item,
      );
      setAccounts(nextAccounts);
      syncValidPage(nextAccounts);
      notify({
        tone: 'success',
        title: 'Đã cập nhật tài khoản',
        description: `Bản ghi ${normalizedEmail} đã được lưu.`,
      });
    } else {
      const created: AccountRow = {
        id: `usr-${Date.now().toString(36)}`,
        email: normalizedEmail,
        fullName: trimmedName,
        department: trimmedDept,
        role: form.role,
        status: form.status,
        quota: parsedQuota,
        lastLoginIp: '10.14.0.1',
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
      header: 'Người dùng & Đơn vị',
      sortable: true,
      sticky: true,
      hideable: false,
      headerClassName: 'min-w-[230px]',
      cellClassName: 'min-w-[230px]',
      cell: (row) => (
        <div className="max-w-xs space-y-0.5">
          <button
            type="button"
            onClick={() => openDetailDrawer(row)}
            className="cursor-pointer text-left font-medium text-foreground underline-offset-4 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            {row.fullName}
          </button>
          <p className="truncate text-xs text-muted" title={row.department}>
            {row.department}
          </p>
        </div>
      ),
    },
    {
      id: 'email',
      header: 'Email',
      sortable: true,
      cellClassName: 'whitespace-nowrap',
      cell: (row) => (
        <span className="font-mono text-xs text-foreground">{row.email}</span>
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
      hideBelow: 'lg',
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
      const roleMeta = ROLE_BADGE_META[table.filters.role as keyof typeof ROLE_BADGE_META];
      chips.push({
        id: 'role',
        label: `Vai trò: ${roleMeta?.label ?? table.filters.role}`,
        onRemove: () => table.setFilter('role', ''),
      });
    }
    if (table.filters.status) {
      const statusMeta =
        STATUS_BADGE_META[table.filters.status as keyof typeof STATUS_BADGE_META];
      chips.push({
        id: 'status',
        label: `Trạng thái: ${statusMeta?.label ?? table.filters.status}`,
        onRemove: () => table.setFilter('status', ''),
      });
    }
    return chips;
  }, [table]);

  const hasActiveFilter =
    Boolean(table.search.trim()) || filterChips.length > 0;
  const confirmCopy = deleteConfirmCopy(
    pendingDeleteRows,
    pendingDeleteIds.length,
  );
  const compiledQueryUrl = `/users${queryString(activeQueryParams)}`;

  return (
    <div className="space-y-6">
      <DataTable
        caption="Danh sách tài khoản hệ thống"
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
        searchValue={table.searchDraft}
        onSearchChange={table.setSearchDraft}
        searchPlaceholder="Tìm email, họ tên, đơn vị…"
        filterSlot={
          <>
            <Select
              aria-label="Lọc theo vai trò"
              value={table.filters.role ?? ''}
              onChange={(e) => table.setFilter('role', e.target.value)}
              options={ROLE_FILTER_OPTIONS}
              wrapperClassName="w-full sm:w-44"
            />
            <Select
              aria-label="Lọc theo trạng thái"
              value={table.filters.status ?? ''}
              onChange={(e) => table.setFilter('status', e.target.value)}
              options={STATUS_FILTER_OPTIONS}
              wrapperClassName="w-full sm:w-44"
            />
          </>
        }
        toolbarActions={
          <Button
            variant="primary"
            icon={Plus}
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
        emptyMessage="Danh sách mẫu hiện đang trống. Hãy thêm tài khoản mới để kiểm thử các thao tác trên bảng."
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
            <div className="grid grid-cols-1 gap-x-6 gap-y-1.5 text-xs sm:grid-cols-3">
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
        stickyFirstColumn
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
                Xóa khỏi danh sách mẫu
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
                  className="inline-flex min-h-10 cursor-pointer items-center truncate text-left text-sm font-medium text-foreground underline-offset-4 hover:underline"
                >
                  {row.fullName}
                </button>
                <p className="truncate font-mono text-xs text-muted">
                  {row.email}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Badge tone={statusMeta.tone} dot>
                    {statusMeta.label}
                  </Badge>
                  <Badge tone={roleMeta.tone}>{roleMeta.label}</Badge>
                </div>
                <span className="font-mono text-xs font-medium tabular-nums text-foreground">
                  {formatNumberVi(row.quota)}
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
        filters={table.filters}
        search={table.search}
        sortField={table.sortField}
        sortOrder={table.sortOrder}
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
            prev ? null : 'Mất kết nối tạm thời tới cụm PostgreSQL chính',
          );
        }}
      />

      <UserFormModal
        open={formModal.isOpen}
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
