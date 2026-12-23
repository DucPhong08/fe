'use client';
import { useTranslations } from 'next-intl';
import { createContext, useContext, useEffect, type ReactNode } from 'react';
import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { useToast } from '@/components/ui/toast';
import { WINDOW_EVENTS } from '@/config/storage-keys';
import { authApi, sessionKey, type Profile } from '@/modules/auth/auth.api';
import { AuthScreen } from '@/modules/auth/components/auth-screen';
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

function clearSession(
  client: QueryClient,
  { clearMutations = false }: { clearMutations?: boolean } = {},
) {
  client.removeQueries({ queryKey: usersKey });
  if (clearMutations) client.getMutationCache().clear();
  client.setQueryData(sessionKey, null);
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

  const signOut = useMutation({
    mutationFn: authApi.logout,
    onError: () =>
      notify({
        tone: 'warning',
        title: t('auth.logoutFailure'),
      }),
    onSettled: () => clearSession(client, { clearMutations: true }),
  });

  useEffect(() => {
    const expire = () => clearSession(client, { clearMutations: false });
    window.addEventListener(WINDOW_EVENTS.sessionExpired, expire);
    return () =>
      window.removeEventListener(WINDOW_EVENTS.sessionExpired, expire);
  }, [client]);

  const user = profile.data;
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

  return <AuthScreen profile={profile} signOut={signOut} />;
}
