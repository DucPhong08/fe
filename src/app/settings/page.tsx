import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import { PageLayout } from '@/components/layout/page-layout';
import { SettingsPageContent } from '@/modules/settings/settings-page';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return {
    title: t('settings.title'),
    description: t('settings.meta'),
  };
}

export default function SettingsPage() {
  const t = useTranslations();
  return (
    <PageLayout
      breadcrumbs={[
        { label: t('common.overview'), href: '/' },
        { label: t('common.settings') },
      ]}
      title={t('settings.title')}
      description={t('settings.description')}
    >
      <SettingsPageContent />
    </PageLayout>
  );
}
