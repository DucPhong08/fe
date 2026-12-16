import type { Metadata } from 'next';
import { PageLayout } from '@/components/layout/page-layout';
import { SettingsWorkspace } from '@/components/showcase/settings-workspace';

export const metadata: Metadata = {
  title: 'Tùy biến & Cài đặt',
  description:
    'Tùy chỉnh giao diện sáng/tối, màu nhấn WCAG AA, mật độ hiển thị và độ bo góc trên runtime.',
};

export default function SettingsPage() {
  return (
    <PageLayout
      breadcrumbs={[
        { label: 'Tổng quan', href: '/' },
        { label: 'Tùy biến & Cài đặt' },
      ]}
      title="Tùy biến giao diện & Hệ thống token"
      description="Điều chỉnh chế độ sáng/tối, bảng màu nhấn, mật độ và độ bo góc kèm xem trước trực tiếp."
    >
      <SettingsWorkspace />
    </PageLayout>
  );
}
