import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { StudioImage } from '@/components/ui/user-avatar';
import { NANO_BANANA_SCENES } from '@/lib/nano-banana';

export default function NotFoundPage() {
  const t = useTranslations();

  return (
    <main
      id="main-content"
      className="flex min-h-[75vh] items-center justify-center p-4 sm:p-6"
    >
      <title>{t('common.notFound')}</title>
      <section className="w-full max-w-lg rounded-[calc(var(--radius)+0.25rem)] border border-border bg-surface p-7 text-center shadow-card sm:p-9">
        <div className="mx-auto mb-5 flex max-w-xs items-center justify-center rounded-card bg-[color:var(--vibe-surface-tint)] px-6 py-4 ring-1 ring-border/70">
          <StudioImage
            src={NANO_BANANA_SCENES.notFound.src}
            fallbackSrc={NANO_BANANA_SCENES.notFound.fallbackSrc}
            alt={t('table.notFoundArtAlt')}
            width={280}
            height={210}
            className="h-36 w-auto rounded-[calc(var(--radius-control)-0.25rem)] select-none object-cover"
          />
        </div>
        <span className="inline-flex items-center rounded-full bg-[color:var(--vibe-badge-bg)] px-3 py-0.5 font-mono text-xs font-medium text-[color:var(--vibe-badge-text)]">
          404
        </span>
        <h1 className="mt-3 text-xl font-semibold tracking-tight text-balance text-foreground">
          {t('common.notFound')}
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-pretty text-muted">
          {t('common.notFoundHint')}
        </p>
        <div className="mt-6 flex justify-center">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-primary px-5 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            {t('common.home')}
          </Link>
        </div>
      </section>
    </main>
  );
}
