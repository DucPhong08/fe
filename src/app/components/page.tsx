import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PageLayout } from '@/components/layout/page-layout';
import { CardSkeleton } from '@/components/ui/skeleton';
import { ShowcasePageContent } from '@/modules/showcase/showcase-page';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return {
    title: t('common.library'),
    description: t('showcase.meta'),
  };
}

export default function ComponentsPage() {
  const t = useTranslations();
  if (process.env.NODE_ENV === 'production') notFound();
  return (
    <PageLayout
      breadcrumbs={[
        { label: t('common.overview'), href: '/' },
        { label: t('common.library') },
      ]}
      title={t('common.library')}
      description={t('showcase.description')}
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
        <ShowcasePageContent />
      </Suspense>
    </PageLayout>
  );
}
