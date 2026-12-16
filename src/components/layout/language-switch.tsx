'use client';

import { useTransition } from 'react';
import { Globe2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { LOCALE_COOKIE } from '@/i18n/config';
import { Button } from '@/components/ui/button';

export function LanguageSwitch() {
  const t = useTranslations('common');
  const next = useLocale() === 'vi' ? 'en' : 'vi';
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <Button
      icon={Globe2}
      variant="ghost"
      className="px-2"
      aria-label={`${next.toUpperCase()} · ${t('language')}`}
      title={t('language')}
      disabled={pending}
      onClick={() => {
        document.cookie = `${LOCALE_COOKIE}=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
        startTransition(() => router.refresh());
      }}
    >
      <span lang={next}>{next.toUpperCase()}</span>
    </Button>
  );
}
