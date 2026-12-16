import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PageLayout } from '@/components/layout/page-layout';
import { ComponentsShowcase } from '@/components/showcase/components-showcase';
import { CardSkeleton } from '@/components/ui/skeleton';

export const metadata: Metadata = {
  title: 'Thư viện thành phần',
  description:
    'Tham khảo và dùng thử các thành phần giao diện.',
};

export default function ComponentsPage() {
  return (
    <PageLayout
      breadcrumbs={[
        { label: 'Tổng quan', href: '/' },
        { label: 'Thư viện thành phần' },
      ]}
      title="Thư viện thành phần"
      description="Dùng thử các mẫu hiển thị dữ liệu, nút thao tác và biểu mẫu."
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
