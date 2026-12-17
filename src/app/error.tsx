'use client';
import { useTranslations } from 'next-intl';

import { useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StudioImage } from '@/components/ui/user-avatar';
import { NANO_BANANA_SCENES } from '@/lib/nano-banana';

export default function GlobalRouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main
      id="main-content"
      className="flex min-h-[75vh] items-center justify-center p-4 sm:p-6"
    >
      <title>{t('common.pageError')}</title>
      <section className="w-full max-w-lg rounded-[calc(var(--radius)+0.25rem)] border border-border bg-surface p-7 text-center shadow-card sm:p-9">
        <div className="mx-auto mb-5 flex max-w-xs items-center justify-center rounded-card bg-[color:var(--vibe-surface-tint)] px-6 py-4 ring-1 ring-border/70">
          <StudioImage
            src={NANO_BANANA_SCENES.notFound.src}
            fallbackSrc={NANO_BANANA_SCENES.notFound.fallbackSrc}
            alt={t('table.errorArtAlt')}
            width={280}
            height={210}
            className="h-36 w-auto rounded-[calc(var(--radius-control)-0.25rem)] select-none object-cover"
          />
        </div>
        <div role="alert">
          <h1 className="text-lg font-semibold tracking-tight text-balance text-[color:var(--error-text)]">
            {t('common.pageError')}
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-pretty text-muted">
            {t('common.retryHint')}
          </p>
        </div>
        {error.digest ? (
          <p className="mt-3 inline-flex rounded-full border border-border bg-background px-3 py-1 font-mono text-xs text-muted">
            {t('common.trace', { id: error.digest })}
          </p>
        ) : null}
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <Button variant="primary" icon={RotateCw} onClick={reset}>
            {t('common.retry')}
          </Button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-border-strong bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-button-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t('common.goOverview')}</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
