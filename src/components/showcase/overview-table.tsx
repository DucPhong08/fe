'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { useTableState } from '@/hooks/use-table-state';

interface ActivityRecord {
  id: string;
  actor: string;
  action: string;
  target: string;
  status: 'ok' | 'warn' | 'fail';
  durationMs: number;
  occurredAt: string;
}

const RECENT_ACTIVITY: readonly ActivityRecord[] = [
  {
    id: 'act-01',
    actor: 'Nguyễn Thị Phương Thảo',
    action: 'GET /users?page=1&limit=10',
    target: 'RawRepository.getPage',
    status: 'ok',
    durationMs: 18,
    occurredAt: '10:42',
  },
  {
    id: 'act-02',
    actor: 'Trần Quang Minh',
    action: 'POST /auth/refresh',
    target: 'SessionRepository.rotate',
    status: 'ok',
    durationMs: 24,
    occurredAt: '10:38',
  },
  {
    id: 'act-03',
    actor: 'Phạm Hoàng Khánh Linh',
    action: 'PUT /users/usr-03',
    target: 'AppExceptionFilter (409)',
    status: 'warn',
    durationMs: 31,
    occurredAt: '10:25',
  },
  {
    id: 'act-04',
    actor: 'Lê Việt Hùng',
    action: 'PUT /settings/theme',
    target: 'SettingService.set (BaseRepository)',
    status: 'ok',
    durationMs: 15,
    occurredAt: '10:12',
  },
  {
    id: 'act-05',
    actor: 'Vũ Ngọc Diệp Anh',
    action: 'POST /users/import',
    target: 'commitImport (upsertMany)',
    status: 'ok',
    durationMs: 142,
    occurredAt: '09:54',
  },
  {
    id: 'act-06',
    actor: 'Hệ thống kiểm tra',
    action: 'GET /monitoring/ready',
    target: 'PG_POOLS + RedisCacheService',
    status: 'fail',
    durationMs: 88,
    occurredAt: '09:40',
  },
];

const STATUS_META: Record<
  ActivityRecord['status'],
  { label: string; tone: BadgeTone }
> = {
  ok: { label: '200 OK', tone: 'success' },
  warn: { label: '409 Xung đột', tone: 'warning' },
  fail: { label: '503 Chờ DB', tone: 'error' },
};

export function OverviewTable() {
  const table = useTableState({
    syncUrl: false,
    defaultSortField: 'occurredAt',
    defaultSortOrder: 'desc',
    searchDebounceMs: 0,
  });
  const { search, searchDraft, sortField, sortOrder } = table;

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? RECENT_ACTIVITY.filter(
          (row) =>
            row.actor.toLowerCase().includes(q) ||
            row.action.toLowerCase().includes(q) ||
            row.target.toLowerCase().includes(q),
        )
      : [...RECENT_ACTIVITY];

    return list.sort((a, b) => {
      const dir = sortOrder === 'asc' ? 1 : -1;
      if (sortField === 'durationMs') return (a.durationMs - b.durationMs) * dir;
      if (sortField === 'actor') return a.actor.localeCompare(b.actor, 'vi') * dir;
      return a.occurredAt.localeCompare(b.occurredAt) * dir;
    });
  }, [search, sortField, sortOrder]);

  const columns: DataTableColumn<ActivityRecord>[] = [
    {
      id: 'actor',
      header: 'Người thực hiện',
      sortable: true,
      cell: (row) => (
        <div className="min-w-0">
          <p className="truncate font-medium text-foreground">{row.actor}</p>
          <p className="truncate font-mono text-xs text-muted">{row.action}</p>
        </div>
      ),
    },
    {
      id: 'target',
      header: 'Tầng xử lý',
      hideBelow: 'md',
      cell: (row) => (
        <code className="font-mono text-xs text-foreground">{row.target}</code>
      ),
    },
    {
      id: 'status',
      header: 'Trạng thái',
      cell: (row) => {
        const meta = STATUS_META[row.status];
        return (
          <Badge tone={meta.tone} dot>
            {meta.label}
          </Badge>
        );
      },
    },
    {
      id: 'durationMs',
      header: 'Độ trễ',
      sortable: true,
      align: 'right',
      cell: (row) => (
        <span className="font-mono text-xs tabular-nums text-foreground">
          {row.durationMs} ms
        </span>
      ),
    },
    {
      id: 'occurredAt',
      header: 'Thời điểm',
      sortable: true,
      align: 'right',
      hideBelow: 'sm',
      cell: (row) => (
        <span className="text-xs tabular-nums text-muted">{row.occurredAt}</span>
      ),
    },
  ];

  return (
    <Card
      title="Nhật ký hợp đồng API gần đây"
      description="Client island gọn nhẹ dùng DataTable trên trang tổng quan Server Component."
      action={
        <Link
          href="/users"
          className="inline-flex h-8 items-center gap-1 text-xs font-medium text-foreground/80 underline-offset-4 hover:text-foreground hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          <span>Mở quản lý người dùng</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      }
    >
      <DataTable
        caption="Nhật ký xử lý API gần đây"
        columns={columns}
        rows={filteredRows}
        getRowKey={(row) => row.id}
        sortField={sortField}
        sortOrder={sortOrder}
        onSortChange={table.toggleSort}
        searchValue={searchDraft}
        onSearchChange={table.setSearchDraft}
        searchPlaceholder="Lọc theo người dùng, endpoint…"
        onClearFilters={table.resetFilters}
        enableDensityToggle
        density={table.density}
        onDensityChange={table.setDensity}
        tableClassName="min-w-[540px]"
        renderMobileRow={(row) => {
          const meta = STATUS_META[row.status];
          return (
            <div className="space-y-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">
                  {row.actor}
                </p>
                <p className="truncate font-mono text-xs text-muted">
                  {row.action}
                </p>
              </div>
              <div className="flex items-center justify-between gap-2">
                <Badge tone={meta.tone} dot>
                  {meta.label}
                </Badge>
                <span className="font-mono text-xs tabular-nums text-muted">
                  {row.durationMs} ms · {row.occurredAt}
                </span>
              </div>
            </div>
          );
        }}
      />
    </Card>
  );
}
