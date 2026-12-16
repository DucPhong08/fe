import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PageLayout } from '@/components/layout/page-layout';
import { TableSkeleton } from '@/components/ui/skeleton';
import { UsersWorkspace } from '@/components/users/users-workspace';

export const metadata: Metadata = {
  title: 'Quản lý người dùng',
  description:
    'Quản lý danh sách tài khoản với Flagship DataTable: tìm kiếm debounce, lọc nhiều tiêu chí, chọn đa trang, mở rộng dòng, Drawer và Modal.',
};

export default function UsersPage() {
  return (
    <PageLayout
      breadcrumbs={[
        { label: 'Tổng quan', href: '/' },
        { label: 'Quản lý người dùng' },
      ]}
      title="Quản lý người dùng"
      description="Bảng dữ liệu chuẩn đồng bộ URL QueryParser, hỗ trợ chọn nhiều dòng qua nhiều trang, ẩn/hiện cột, đổi mật độ và xem chi tiết bằng Drawer."
    >
      <Suspense fallback={<TableSkeleton columns={6} rows={5} />}>
        <UsersWorkspace />
      </Suspense>
    </PageLayout>
  );
}
