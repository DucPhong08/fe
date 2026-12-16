import type { AppTranslator } from '@/i18n/config';
import { z } from 'zod';

export function userSchema(t: AppTranslator, editing: boolean) {
  const name = z
    .string()
    .trim()
    .min(1, t('validation.required'))
    .max(150, t('validation.maxLength', { max: 150 }));
  const password = z
    .string()
    .min(8, t('validation.minPassword', { min: 8 }))
    .max(100, t('validation.maxLength', { max: 100 }));
  return z.object({
    firstName: name,
    lastName: name,
    email: z
      .string()
      .trim()
      .min(1, t('validation.required'))
      .max(150, t('validation.maxLength', { max: 150 }))
      .pipe(z.email(t('validation.email'))),
    password: editing ? password.or(z.literal('')) : password,
  });
}

export type UserFormValues = z.infer<ReturnType<typeof userSchema>>;
