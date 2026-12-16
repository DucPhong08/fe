import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { PageLayout } from '@/components/layout/page-layout';
import { OverviewTable } from '@/modules/dashboard/overview-table';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return {
    title: t('common.overview'),
    description: t('dashboard.meta'),
  };
}

export default function HomePage() {
  const t = useTranslations();
  return (
    <PageLayout
      breadcrumbs={[{ label: t('common.overview') }]}
      title={t('common.overview')}
      description={t('dashboard.description')}
      actions={
        <Link
          href="/users"
          className="inline-flex min-h-11 items-center gap-2 rounded-control bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          {t('common.usersTitle')}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      }
    >
      <OverviewTable />
    </PageLayout>
  );
}
