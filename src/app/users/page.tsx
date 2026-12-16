import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PageLayout } from '@/components/layout/page-layout';
import { TableSkeleton } from '@/components/ui/skeleton';
import { UsersWorkspace } from '@/components/users/users-workspace';

export const metadata: Metadata = {
  title: 'Quản lý người dùng',
  description: 'Tìm kiếm, phân quyền và quản lý trạng thái tài khoản.',
};

export default function UsersPage() {
  return (
    <PageLayout
      breadcrumbs={[
        { label: 'Tổng quan', href: '/' },
        { label: 'Quản lý người dùng' },
      ]}
      title="Quản lý người dùng"
      description="Tìm tài khoản, quản lý vai trò và thay đổi trạng thái truy cập."
    >
      <Suspense fallback={<TableSkeleton columns={6} rows={5} />}>
        <UsersWorkspace />
      </Suspense>
    </PageLayout>
  );
}
