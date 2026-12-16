import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  LockKeyhole,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { PageLayout } from '@/components/layout/page-layout';
import { OverviewTable } from '@/components/showcase/overview-table';
import { StatCard } from '@/components/ui/card';
import { INITIAL_ACCOUNTS } from '@/components/users/users-data';

export const metadata: Metadata = {
  title: 'Tổng quan',
  description: 'Theo dõi tài khoản và các hoạt động gần đây.',
};

const total = INITIAL_ACCOUNTS.length;
const active = INITIAL_ACCOUNTS.filter((row) => row.status === 'active').length;
const admins = INITIAL_ACCOUNTS.filter((row) => row.role === 'admin').length;
const metrics = [
  {
    href: '/users',
    label: 'Tổng tài khoản',
    value: total,
    icon: Users,
    tone: 'bg-primary-light text-primary',
  },
  {
    href: '/users?status=active',
    label: 'Đang hoạt động',
    value: active,
    icon: UserCheck,
    tone: 'bg-[color:var(--success-bg)] text-[color:var(--success)]',
  },
  {
    href: '/users?status=locked',
    label: 'Tạm khóa',
    value: total - active,
    icon: LockKeyhole,
    tone: 'bg-[color:var(--warning-bg)] text-[color:var(--warning)]',
  },
  {
    href: '/users?role=admin',
    label: 'Quản trị viên',
    value: admins,
    icon: ShieldCheck,
    tone: 'bg-violet-100 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300',
  },
];

export default function HomePage() {
  return (
    <PageLayout
      breadcrumbs={[{ label: 'Tổng quan' }]}
      title="Tổng quan"
      description="Theo dõi tình trạng tài khoản và hoạt động gần đây."
      actions={
        <Link
          href="/users"
          className="inline-flex min-h-11 items-center gap-2 rounded-control bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          Quản lý người dùng
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      }
    >
      <section
        aria-label="Thống kê tài khoản"
        className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4"
      >
        {metrics.map(({ href, label, value, icon: Icon, tone }) => (
          <Link key={href} href={href} className="group rounded-card">
            <StatCard
              label={label}
              value={value}
              variant="interactive"
              className="relative h-full shadow-sm group-hover:border-primary/50"
              icon={
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-control ${tone}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
              }
            />
          </Link>
        ))}
      </section>
      <OverviewTable />
    </PageLayout>
  );
}
