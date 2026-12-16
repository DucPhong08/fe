import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  Database,
  Layers,
  Palette,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/layout/page-header';
import { OverviewTable } from '@/components/showcase/overview-table';
import { Badge } from '@/components/ui/badge';
import { Card, StatCard } from '@/components/ui/card';

export const metadata: Metadata = {
  title: 'Tổng quan',
  description:
    'Bảng điều khiển tổng quan nền tảng Base FE: Server Components, Card/StatCard, DataTable và hợp đồng API Backend.',
};

const QUICK_ROUTES = [
  {
    href: '/users',
    title: 'Quản lý người dùng (DataTable)',
    description:
      'Đầy đủ sắp xếp, lọc nhiều tiêu chí, chọn hàng loạt, mở rộng dòng, Drawer & Modal.',
    badge: 'Flagship',
    tone: 'info' as const,
  },
  {
    href: '/components',
    title: 'Thư viện UI & Form Controls',
    description:
      'Button, Alert, Tabs, Tooltip, DropdownMenu, Combobox, DatePicker, Switch & Validation.',
    badge: '22 thành phần',
    tone: 'success' as const,
  },
  {
    href: '/settings',
    title: 'Tùy biến giao diện & Token',
    description:
      'Đổi sáng/tối, 5 màu nhấn WCAG AA, 3 mật độ hiển thị và bo góc trực tiếp.',
    badge: 'Runtime',
    tone: 'neutral' as const,
  },
] as const;

const CONTRACT_ITEMS = [
  { label: 'Pagination & QueryParser', value: '?page=1&limit=10&sort=-createdAt' },
  { label: 'Envelope Thành công', value: 'TransformInterceptor { success: true, data }' },
  { label: 'Envelope Lỗi', value: 'AppExceptionFilter { error: { code, details } }' },
  { label: 'Raw SQL Persistence', value: 'RawRepository + AsyncLocalStorage Tx' },
] as const;

export default function HomePage() {
  return (
    <AppShell
      hasOwnPageHeader
      breadcrumbs={[{ label: 'Tổng quan' }]}
      headerActions={
        <Link
          href="/users"
          className="hidden h-10 items-center gap-1.5 rounded-control bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:inline-flex"
        >
          <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Quản lý người dùng</span>
        </Link>
      }
    >
      <div className="mx-auto max-w-6xl space-y-6">
        <PageHeader
          title="Tổng quan nền tảng Base FE"
          description="Kiến trúc Next.js 15 Server Components phân tách leaf tương tác, tối ưu Lighthouse và đồng bộ hợp đồng Raw SQL Backend."
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/components"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-control border border-border-strong bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-button-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
              >
                <Layers className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Xem thư viện UI</span>
              </Link>
              <Link
                href="/settings"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-control border border-border-strong bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-button-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
              >
                <Palette className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Tùy biến theme</span>
              </Link>
            </div>
          }
        />

        <section
          aria-label="Chỉ số tổng quan"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <StatCard
            label="Tổng tài khoản đồng bộ"
            value="1.248"
            delta="+12,4%"
            trend="up"
            icon={<Users className="h-4 w-4" aria-hidden="true" />}
            hint="Chuẩn PageResult<T> & QueryParser"
          />
          <StatCard
            label="Độ trễ Raw SQL trung bình"
            value="24 ms"
            delta="-18%"
            trend="up"
            icon={<Activity className="h-4 w-4" aria-hidden="true" />}
            hint="pg.Pool + row mapper thuần không ORM"
          />
          <StatCard
            label="Thành phần UI & Form"
            value="22"
            delta="Tailwind v3"
            trend="neutral"
            icon={<Layers className="h-4 w-4" aria-hidden="true" />}
            hint="Card, DataTable, Drawer, Modal, Controls"
          />
          <StatCard
            label="Độ tương phản & A11y"
            value="WCAG AA"
            delta="5 màu nhấn"
            trend="up"
            icon={<ShieldCheck className="h-4 w-4" aria-hidden="true" />}
            hint="Zero FOUC script + focus ring chuẩn"
          />
        </section>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="min-w-0 lg:col-span-2">
            <OverviewTable />
          </div>

          <div className="min-w-0 space-y-6">
            <Card
              title="Lối tắt phân hệ"
              description="Điều hướng trực tiếp tới các trang chức năng chính."
              isFlushList
            >
              <div className="divide-y divide-border">
                {QUICK_ROUTES.map((route) => (
                  <Link
                    key={route.href}
                    href={route.href}
                    className="group flex items-start justify-between gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-surface-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-foreground">
                          {route.title}
                        </span>
                        <Badge tone={route.tone}>{route.badge}</Badge>
                      </div>
                      <p className="text-xs text-muted">{route.description}</p>
                    </div>
                    <ArrowRight
                      className="mt-1 h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            </Card>

            <Card
              title="Hợp đồng Backend R1"
              description="Các điểm neo kết nối giữa FE và tầng Raw SQL BE."
              icon={<Database className="h-4 w-4" aria-hidden="true" />}
            >
              <dl className="divide-y divide-border text-xs">
                {CONTRACT_ITEMS.map((item) => (
                  <div key={item.label} className="py-2.5 first:pt-0 last:pb-0">
                    <dt className="font-medium text-muted">{item.label}</dt>
                    <dd className="mt-0.5 font-mono text-foreground">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
