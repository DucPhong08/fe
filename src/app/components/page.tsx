import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PageLayout } from '@/components/layout/page-layout';
import { ComponentsShowcase } from '@/components/showcase/components-showcase';
import { CardSkeleton } from '@/components/ui/skeleton';

export const metadata: Metadata = {
  title: 'Thư viện thành phần',
  description:
    'Bộ UI Primitives, Flagship Card, DataTable, Form Controls và cơ chế xác thực trên Tailwind CSS v3.',
};

export default function ComponentsPage() {
  return (
    <PageLayout
      breadcrumbs={[
        { label: 'Tổng quan', href: '/' },
        { label: 'Thư viện thành phần' },
      ]}
      title="Thư viện thành phần & Điều khiển nhập liệu"
      description="Trình diễn đầy đủ các thành phần giao diện, trạng thái tải/lỗi, điều khiển nhập liệu và xác thực trực tiếp."
    >
      <Suspense
        fallback={
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <CardSkeleton lines={3} />
            <CardSkeleton lines={3} />
            <CardSkeleton lines={3} />
          </div>
        }
      >
        <ComponentsShowcase />
      </Suspense>
    </PageLayout>
  );
}
