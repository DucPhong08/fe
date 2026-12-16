'use client';
import { useTranslations } from 'next-intl';
import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, LogOut } from 'lucide-react';
import { LanguageSwitch } from '@/components/layout/language-switch';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { brand } from '@/config/brand';
import { ApiClientError } from '@/lib/api-client';
import { errorMessage } from '@/lib/api-error';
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
      className="grid min-h-dvh place-items-center bg-[radial-gradient(ellipse_at_top,var(--primary-light),transparent_65%)] px-4 py-10"
    >
      <title>{`${t(user ? 'auth.noAccess' : 'auth.signInTitle')} | ${brand.name}`}</title>
      <div className="w-full max-w-[26rem] space-y-7 rounded-card border border-border bg-surface p-6 shadow-popover sm:p-9">
        <div className="flex items-center gap-3 text-lg font-semibold">
          <span className="grid size-10 place-items-center rounded-control bg-primary text-primary-foreground">
            <brand.Logo aria-hidden />
          </span>
          <span className="min-w-0 flex-1 truncate">{brand.name}</span>
          <LanguageSwitch />
        </div>
        {profile.isPaused ? (
          <Alert
            tone="warning"
            title={t('common.offline')}
            description={t('auth.offline')}
          />
        ) : profile.isPending ? (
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
        ) : user ? (
          <>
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
          </>
        ) : profile.error &&
          !(
            profile.error instanceof ApiClientError &&
            profile.error.status === 401
          ) ? (
          <Alert
            tone="error"
            title={errorMessage(profile.error, t)}
            action={
              <Button onClick={() => void profile.refetch()}>
                {t('common.retry')}
              </Button>
            }
          />
        ) : (
          <LoginForm />
        )}
      </div>
    </main>
  );
}
