import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PageLayout } from '@/components/layout/page-layout';
import { TableSkeleton } from '@/components/ui/skeleton';
import { UsersPageContent } from '@/modules/users/users-page';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return {
    title: t('common.usersTitle'),
    description: t('users.meta'),
  };
}

export default function UsersPage() {
  const t = useTranslations();
  return (
    <PageLayout
      breadcrumbs={[
        { label: t('common.overview'), href: '/' },
        { label: t('common.usersTitle') },
      ]}
      title={t('common.usersTitle')}
      description={t('users.description')}
    >
      <Suspense fallback={<TableSkeleton columns={6} rows={5} />}>
        <UsersPageContent />
      </Suspense>
    </PageLayout>
  );
}
