'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { ChevronRight, Layers, Palette } from 'lucide-react';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { useTableState } from '@/hooks/use-table-state';

interface ActivityRecord {
  id: string;
  actor: string;
  action: string;
  request: string;
  status: 'ok' | 'warn' | 'fail';
  durationMs: number;
  occurredAt: string;
}

const RECENT_ACTIVITY: readonly ActivityRecord[] = [
  {
    id: 'act-01',
    actor: 'Nguyễn Thị Phương Thảo',
    action: 'Xem danh sách người dùng',
    request: 'GET /users?page=1&limit=10',
    status: 'ok',
    durationMs: 18,
    occurredAt: '10:42',
  },
  {
    id: 'act-02',
    actor: 'Trần Quang Minh',
    action: 'Gia hạn phiên đăng nhập',
    request: 'POST /auth/refresh',
    status: 'ok',
    durationMs: 24,
    occurredAt: '10:38',
  },
  {
    id: 'act-03',
    actor: 'Phạm Hoàng Khánh Linh',
    action: 'Cập nhật tài khoản',
    request: 'PUT /users/usr-03',
    status: 'warn',
    durationMs: 31,
    occurredAt: '10:25',
  },
  {
    id: 'act-04',
    actor: 'Lê Việt Hùng',
    action: 'Đổi giao diện',
    request: 'PUT /settings/theme',
    status: 'ok',
    durationMs: 15,
    occurredAt: '10:12',
  },
  {
    id: 'act-05',
    actor: 'Vũ Ngọc Diệp Anh',
    action: 'Nhập danh sách tài khoản',
    request: 'POST /users/import',
    status: 'ok',
    durationMs: 142,
    occurredAt: '09:54',
  },
  {
    id: 'act-06',
    actor: 'Hệ thống kiểm tra',
    action: 'Kiểm tra kết nối',
    request: 'GET /monitoring/ready',
    status: 'fail',
    durationMs: 88,
    occurredAt: '09:40',
  },
];

const STATUS_META: Record<
  ActivityRecord['status'],
  { label: string; tone: BadgeTone; color: string }
> = {
  ok: { label: 'Thành công', tone: 'success', color: 'var(--success)' },
  warn: { label: 'Xung đột', tone: 'warning', color: 'var(--warning)' },
  fail: { label: 'Thất bại', tone: 'error', color: 'var(--error-strong)' },
};

const shortcuts = [
  { href: '/settings', title: 'Cài đặt giao diện', icon: Palette },
  { href: '/components', title: 'Thư viện thành phần', icon: Layers },
];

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
            row.request.toLowerCase().includes(q),
        )
      : [...RECENT_ACTIVITY];

    return list.sort((a, b) => {
      const dir = sortOrder === 'asc' ? 1 : -1;
      if (sortField === 'durationMs')
        return (a.durationMs - b.durationMs) * dir;
      if (sortField === 'actor')
        return a.actor.localeCompare(b.actor, 'vi') * dir;
      return a.occurredAt.localeCompare(b.occurredAt) * dir;
    });
  }, [search, sortField, sortOrder]);

  const total = filteredRows.length;
  const counts = { ok: 0, warn: 0, fail: 0 };
  for (const row of filteredRows) counts[row.status]++;
  const results = [
    { ...STATUS_META.ok, count: counts.ok, offset: 0 },
    { ...STATUS_META.warn, count: counts.warn, offset: counts.ok },
    {
      ...STATUS_META.fail,
      count: counts.fail,
      offset: counts.ok + counts.warn,
    },
  ];

  const columns: DataTableColumn<ActivityRecord>[] = [
    {
      id: 'actor',
      header: 'Người thực hiện',
      sortable: true,
      cell: (row) => (
        <div className="min-w-0">
          <p className="truncate font-medium text-foreground">{row.actor}</p>
          <p title={row.request} className="mt-0.5 truncate text-xs text-muted">
            {row.action}
          </p>
        </div>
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
        <span className="text-xs tabular-nums text-foreground">
          {row.durationMs} ms
        </span>
      ),
    },
    {
      id: 'occurredAt',
      header: 'Thời gian',
      sortable: true,
      align: 'right',
      hideBelow: 'sm',
      cell: (row) => (
        <span className="text-xs tabular-nums text-muted">
          {row.occurredAt}
        </span>
      ),
    },
  ];

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_17.5rem]">
      <Card title="Hoạt động gần đây" className="min-w-0 shadow-sm">
        <DataTable
          caption="Hoạt động gần đây"
          columns={columns}
          rows={filteredRows}
          getRowKey={(row) => row.id}
          sortField={sortField}
          sortOrder={sortOrder}
          onSortChange={table.toggleSort}
          onSortSelect={table.toggleSort}
          searchValue={searchDraft}
          appliedSearch={search}
          onSearchChange={table.setSearchDraft}
          searchPlaceholder="Tìm người dùng, hoạt động…"
          onClearFilters={table.resetFilters}
          enableDensityToggle
          density={table.density}
          onDensityChange={table.setDensity}
          tableClassName="min-w-[520px]"
          renderMobileRow={(row) => {
            const meta = STATUS_META[row.status];
            return (
              <div className="space-y-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">
                    {row.actor}
                  </p>
                  <p
                    title={row.request}
                    className="mt-0.5 truncate text-xs text-muted"
                  >
                    {row.action}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={meta.tone} dot>
                    {meta.label}
                  </Badge>
                  <span className="text-xs tabular-nums text-muted">
                    {row.durationMs} ms · {row.occurredAt}
                  </span>
                </div>
              </div>
            );
          }}
        />
      </Card>

      <aside
        className="grid min-w-0 gap-5 sm:grid-cols-2 xl:grid-cols-1"
        aria-label="Tổng hợp hoạt động"
      >
        <Card title="Kết quả xử lý" className="shadow-sm">
          <div
            className="relative mx-auto my-3 grid h-36 w-36 place-items-center"
            aria-hidden="true"
          >
            <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90">
              <circle
                cx="20"
                cy="20"
                r="17"
                fill="none"
                stroke="var(--border)"
                strokeWidth="4"
              />
              {results.map(
                ({ label, count, color, offset }) =>
                  count > 0 && (
                    <circle
                      key={label}
                      cx="20"
                      cy="20"
                      r="17"
                      fill="none"
                      stroke={color}
                      strokeWidth="4"
                      pathLength={total}
                      strokeDasharray={`${Math.max(0, count - 0.05)} ${total}`}
                      strokeDashoffset={-offset}
                    />
                  ),
              )}
            </svg>
            <div className="text-center">
              <p className="text-2xl font-bold tracking-tight">
                {total ? `${counts.ok}/${total}` : '—'}
              </p>
              <p className="text-xs text-muted">Thành công</p>
            </div>
          </div>
          <ul
            aria-live="polite"
            aria-label="Kết quả theo bộ lọc"
            className="mt-5 space-y-3 text-sm"
          >
            {results.map(({ label, count, color }) => (
              <li key={label} className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: color }}
                />
                <span className="flex-1 text-muted">{label}</span>
                <span className="font-semibold tabular-nums">{count}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Truy cập nhanh" className="shadow-sm">
          {shortcuts.map(({ href, title, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex min-h-12 items-center gap-3 rounded-control text-sm font-medium hover:text-primary"
            >
              <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
              {title}
              <ChevronRight
                className="ml-auto h-4 w-4 text-muted"
                aria-hidden="true"
              />
            </Link>
          ))}
        </Card>
      </aside>
    </div>
  );
}
