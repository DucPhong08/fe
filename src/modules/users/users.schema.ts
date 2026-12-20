import type { AppTranslator } from '@/i18n/config';
import { z } from 'zod';
import { USER_LIMITS } from './users.constants';

export function isValidAvatar(value: string) {
  if (!value) return true;
  if (value.startsWith('/images/')) {
    return (
      !value.startsWith('/images//') &&
      !value.includes('..') &&
      !value.includes('\\') &&
      /^\/images\/\S+$/.test(value)
    );
  }
  if (!/^https?:\/\//i.test(value)) return false;
  try {
    const parsed = new URL(value);
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      Boolean(parsed.hostname)
    );
  } catch {
    return false;
  }
}

export function userSchema(t: AppTranslator, editing: boolean) {
  const name = z
    .string()
    .trim()
    .min(1, t('validation.required'))
    .max(USER_LIMITS.nameMax, t('validation.maxLength', { max: USER_LIMITS.nameMax }));
  const password = z
    .string()
    .min(
      USER_LIMITS.passwordMin,
      t('validation.minPassword', { min: USER_LIMITS.passwordMin }),
    )
    .max(
      USER_LIMITS.passwordMax,
      t('validation.maxLength', { max: USER_LIMITS.passwordMax }),
    );
  return z.object({
    firstName: name,
    lastName: name,
    email: z
      .string()
      .trim()
      .min(1, t('validation.required'))
      .max(
        USER_LIMITS.emailMax,
        t('validation.maxLength', { max: USER_LIMITS.emailMax }),
      )
      .pipe(z.email(t('validation.email'))),
    password: editing ? password.or(z.literal('')) : password,
    avatar: z
      .string()
      .trim()
      .max(
        USER_LIMITS.avatarMax,
        t('validation.maxLength', { max: USER_LIMITS.avatarMax }),
      )
      .refine(isValidAvatar, t('users.avatarInvalid'))
      .nullable()
      .optional(),
  });
}

export type UserFormValues = z.infer<ReturnType<typeof userSchema>>;
