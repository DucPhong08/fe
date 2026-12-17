'use client';
import { useTranslations } from 'next-intl';
import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, LogOut, Sparkles } from 'lucide-react';
import { LanguageSwitch } from '@/components/layout/language-switch';
import { ThemeControls } from '@/components/layout/theme-controls';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { StudioImage } from '@/components/ui/user-avatar';
import { brand } from '@/config/brand';
import { ApiClientError } from '@/lib/api-client';
import { errorMessage } from '@/lib/api-error';
import { NANO_BANANA_SCENES } from '@/lib/nano-banana';
import { authApi, sessionKey, type Profile } from '@/modules/auth/auth.api';
import { LoginForm } from '@/modules/auth/components/login-form';
import { usersKey } from '@/modules/users/users.api';

const SessionContext = createContext<{
  user: Profile;
  logout: () => void;
  signingOut: boolean;
} | null>(null);

export function useSession() {
  const session = useContext(SessionContext);
  if (!session)
    throw new Error('useSession must be used within <SessionProvider>.');
  return session;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const t = useTranslations();

  const client = useQueryClient();
  const { notify } = useToast();
  const profile = useQuery({
    queryKey: sessionKey,
    queryFn: authApi.profile,
    staleTime: 60_000,
  });
  const user = profile.data;
  const signOut = useMutation({
    mutationFn: authApi.logout,
    onError: () =>
      notify({
        tone: 'warning',
        title: t('auth.logoutFailure'),
      }),
    onSettled: () => {
      client.removeQueries({ queryKey: usersKey });
      client.getMutationCache().clear();
      client.setQueryData(sessionKey, null);
    },
  });
  useEffect(() => {
    const expire = () => {
      client.removeQueries({ queryKey: usersKey });
      client.setQueryData(sessionKey, null);
    };
    window.addEventListener('session-expired', expire);
    return () => window.removeEventListener('session-expired', expire);
  }, [client]);

  if (user?.role === 'admin' && user.isActive) {
    return (
      <SessionContext.Provider
        value={{
          user,
          logout: () => signOut.mutate(),
          signingOut: signOut.isPending,
        }}
      >
        {children}
      </SessionContext.Provider>
    );
  }

  return (
    <main
      id="main-content"
      className="grid min-h-dvh place-items-center bg-[radial-gradient(ellipse_at_top_left,var(--vibe-glow),transparent_55%),radial-gradient(ellipse_at_bottom_right,var(--vibe-glow-secondary),transparent_55%)] px-4 py-8 sm:px-6 lg:py-12"
    >
      <title>{`${t(user ? 'auth.noAccess' : 'auth.signInTitle')} | ${brand.name}`}</title>
      <div className="w-full max-w-5xl overflow-hidden rounded-[calc(var(--radius)+0.5rem)] border border-border bg-surface shadow-modal lg:grid lg:grid-cols-[1.08fr_0.92fr]">
        {/* Editorial Studio Split-Hero Panel (Desktop) */}
        <div className="hidden flex-col justify-between gap-6 border-r border-border bg-[color:var(--vibe-surface-tint)] p-9 lg:flex">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[color:var(--vibe-badge-bg)] px-3 py-1 text-xs font-medium text-[color:var(--vibe-badge-text)]">
              <Sparkles className="size-3.5" aria-hidden="true" />
              {t('auth.heroBadge')}
            </span>
          </div>

          <div className="overflow-hidden rounded-card border border-border/70 bg-surface/65 p-3 shadow-card">
            <StudioImage
              src={NANO_BANANA_SCENES.authHero.src}
              fallbackSrc={NANO_BANANA_SCENES.authHero.fallbackSrc}
              alt={t('auth.heroAlt')}
              width={960}
              height={720}
              className="aspect-[4/3] w-full rounded-control object-cover"
            />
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

        {/* Auth Form & Session Gate Panel */}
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

            {/* Compact Artwork Banner (Mobile) */}
            <div className="flex items-center gap-3.5 rounded-card border border-border/70 bg-[color:var(--vibe-surface-tint)] p-3 lg:hidden">
              <StudioImage
                src={NANO_BANANA_SCENES.authHero.src}
                fallbackSrc={NANO_BANANA_SCENES.authHero.fallbackSrc}
                alt={t('auth.heroAlt')}
                width={160}
                height={120}
                className="h-16 w-20 shrink-0 rounded-control object-cover"
              />
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-medium text-[color:var(--vibe-badge-text)]">
                  {t('auth.heroBadge')}
                </p>
                <p className="line-clamp-2 text-xs leading-snug text-muted">
                  {t('auth.heroTitle')}
                </p>
              </div>
            </div>

            {profile.isPaused ? (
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
            ) : profile.isPending ? (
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
            ) : user ? (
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
            ) : profile.error &&
              !(
                profile.error instanceof ApiClientError &&
                profile.error.status === 401
              ) ? (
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
            ) : (
              <LoginForm />
            )}
          </div>

          <p className="mt-8 border-t border-border/70 pt-4 text-xs text-muted">
            {t('auth.workspaceNote')}
          </p>
        </div>
      </div>
    </main>
  );
}
