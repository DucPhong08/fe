'use client';
import { useTranslations } from 'next-intl';
import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import { Loader2, LogOut, Sparkles } from 'lucide-react';
import { LanguageSwitch } from '@/components/layout/language-switch';
import { ThemeControls } from '@/components/layout/theme-controls';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { StudioImage } from '@/components/ui/user-avatar';
import { brand } from '@/config/brand';
import { errorMessage, isUnauthorized } from '@/lib/api-error';
import { NANO_BANANA_SCENES } from '@/lib/nano-banana';
import type { Profile } from '@/modules/auth/auth.api';
import { LoginForm } from '@/modules/auth/components/login-form';

interface AuthScreenProps {
  profile: UseQueryResult<Profile | null>;
  signOut: UseMutationResult<unknown, Error, void>;
}

function AuthHero({ compact = false }: { compact?: boolean }) {
  const t = useTranslations();
  const hero = NANO_BANANA_SCENES.authHero;
  const image = (
    <StudioImage
      src={hero.src}
      fallbackSrc={hero.fallbackSrc}
      alt={t('auth.heroAlt')}
      width={compact ? 160 : 960}
      height={compact ? 120 : 720}
      className={
        compact
          ? 'h-16 w-20 shrink-0 rounded-control object-cover'
          : 'aspect-[4/3] w-full rounded-control object-cover'
      }
    />
  );

  if (compact) {
    return (
      <div className="flex items-center gap-3.5 rounded-card border border-border/70 bg-[color:var(--vibe-surface-tint)] p-3 lg:hidden">
        {image}
        <div className="min-w-0 space-y-0.5">
          <p className="text-xs font-medium text-[color:var(--vibe-badge-text)]">
            {t('auth.heroBadge')}
          </p>
          <p className="line-clamp-2 text-xs leading-snug text-muted">
            {t('auth.heroTitle')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="hidden flex-col justify-between gap-6 border-r border-border bg-[color:var(--vibe-surface-tint)] p-9 lg:flex">
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[color:var(--vibe-badge-bg)] px-3 py-1 text-xs font-medium text-[color:var(--vibe-badge-text)]">
          <Sparkles className="size-3.5" aria-hidden="true" />
          {t('auth.heroBadge')}
        </span>
      </div>

      <div className="overflow-hidden rounded-card border border-border/70 bg-surface/65 p-3 shadow-card">
        {image}
      </div>

      <div className="space-y-3">
        <p className="text-xl font-semibold tracking-tight text-balance text-foreground">
          {t('auth.heroTitle')}
        </p>
        <p className="text-sm leading-relaxed text-pretty text-muted">
          {t('auth.heroSubtitle')}
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <span className="rounded-full border border-border bg-surface/80 px-3 py-1 text-xs font-medium text-foreground">
            {t('auth.heroPointCalm')}
          </span>
          <span className="rounded-full border border-border bg-surface/80 px-3 py-1 text-xs font-medium text-foreground">
            {t('auth.heroPointPersonal')}
          </span>
        </div>
      </div>
    </div>
  );
}

function AuthStatus({ profile, signOut }: AuthScreenProps) {
  const t = useTranslations();

  if (profile.isPaused) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {t('common.offline')}
        </h1>
        <Alert
          tone="warning"
          title={t('common.offline')}
          description={t('auth.offline')}
        />
      </div>
    );
  }

  if (profile.isPending) {
    return (
      <>
        <h1 className="sr-only">{t('auth.checking')}</h1>
        <p
          role="status"
          className="flex items-center gap-2 text-sm text-muted"
        >
          <Loader2
            className="size-4 animate-spin motion-reduce:animate-none"
            aria-hidden
          />
          {t('auth.checking')}
        </p>
      </>
    );
  }

  if (profile.data) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {t('auth.noAccess')}
        </h1>
        <Alert
          tone="warning"
          title={t('auth.noAccess')}
          description={t('auth.adminRequired')}
        />
        <Button
          icon={LogOut}
          onClick={() => signOut.mutate()}
          isLoading={signOut.isPending}
        >
          {t('auth.signOut')}
        </Button>
      </div>
    );
  }

  if (profile.error && !isUnauthorized(profile.error)) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {t('common.pageError')}
        </h1>
        <Alert
          tone="error"
          title={errorMessage(profile.error, t)}
          action={
            <Button onClick={() => void profile.refetch()}>
              {t('common.retry')}
            </Button>
          }
        />
      </div>
    );
  }

  return <LoginForm />;
}

export function AuthScreen({ profile, signOut }: AuthScreenProps) {
  const t = useTranslations();
  const user = profile.data;

  return (
    <main
      id="main-content"
      className="grid min-h-dvh place-items-center bg-[radial-gradient(ellipse_at_top_left,var(--vibe-glow),transparent_55%),radial-gradient(ellipse_at_bottom_right,var(--vibe-glow-secondary),transparent_55%)] px-4 py-8 sm:px-6 lg:py-12"
    >
      <title>{`${t(user ? 'auth.noAccess' : 'auth.signInTitle')} | ${brand.name}`}</title>
      <div className="w-full max-w-5xl overflow-hidden rounded-[calc(var(--radius)+0.5rem)] border border-border bg-surface shadow-modal lg:grid lg:grid-cols-[1.08fr_0.92fr]">
        <AuthHero />

        <div className="flex flex-col justify-between p-6 sm:p-9 lg:p-10">
          <div className="space-y-7">
            <div className="flex items-center gap-3 text-lg font-semibold">
              <span className="grid size-10 shrink-0 place-items-center rounded-control bg-primary text-primary-foreground">
                <brand.Logo aria-hidden />
              </span>
              <span className="min-w-0 flex-1 truncate">{brand.name}</span>
              <div className="flex items-center gap-1.5">
                <ThemeControls />
                <LanguageSwitch />
              </div>
            </div>

            <AuthHero compact />

            <AuthStatus profile={profile} signOut={signOut} />
          </div>

          <p className="mt-8 border-t border-border/70 pt-4 text-xs text-muted">
            {t('auth.workspaceNote')}
          </p>
        </div>
      </div>
    </main>
  );
}
