import { z } from 'zod';
import type { AppTranslator } from '@/i18n/config';
import { sessionApi } from '@/lib/session';
import type { UserRecord } from '@/modules/users/users.types';

export type Profile = Pick<
  UserRecord,
  'id' | 'email' | 'firstName' | 'lastName' | 'avatar' | 'role' | 'isActive'
>;

export function loginSchema(t: AppTranslator) {
  return z.object({
    email: z
      .string()
      .trim()
      .min(1, t('validation.required'))
      .max(150, t('validation.maxLength', { max: 150 }))
      .pipe(
        z.email({
          pattern: z.regexes.html5Email,
          error: t('validation.email'),
        }),
      ),
    password: z.string().min(1, t('validation.required')),
  });
}

export type LoginValues = z.infer<ReturnType<typeof loginSchema>>;

export const sessionKey = ['session'] as const;

export const authApi = {
  login: (credentials: LoginValues) =>
    sessionApi.post<Profile>('/auth/login', credentials, { skipAuth: true }),
  profile: ({ signal }: { signal: AbortSignal }) =>
    sessionApi.get<Profile | null>('/auth/me', { signal }),
  logout: () => sessionApi.post('/auth/logout', undefined, { skipAuth: true }),
};
