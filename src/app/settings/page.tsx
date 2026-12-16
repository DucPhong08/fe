import type { Metadata } from 'next';
import { PageLayout } from '@/components/layout/page-layout';
import { SettingsWorkspace } from '@/components/showcase/settings-workspace';

export const metadata: Metadata = {
  title: 'Cài đặt',
  description:
    'Điều chỉnh màu sắc, khoảng cách và kiểu bo góc.',
};

export default function SettingsPage() {
  return (
    <PageLayout
      breadcrumbs={[
        { label: 'Tổng quan', href: '/' },
        { label: 'Cài đặt' },
      ]}
      title="Cài đặt giao diện"
      description="Điều chỉnh giao diện và xem trước các thay đổi ngay trên trang."
    >
      <SettingsWorkspace />
    </PageLayout>
  );
}
