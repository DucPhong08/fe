'use client';
import { useEffect, useRef } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useLocale, useTranslations } from 'next-intl';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { FormField, Input } from '@/components/ui/input';
import { errorMessage, isUnauthorized } from '@/lib/api-error';
import { USER_LIMITS } from '@/modules/users/users.constants';
import {
  authApi,
  loginSchema,
  sessionKey,
  type LoginValues,
} from '../auth.api';

export function LoginForm() {
  const t = useTranslations();
  const locale = useLocale();
  const previousLocale = useRef(locale);

  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema(t)) });

  useEffect(() => {
    if (locale === previousLocale.current) return;
    previousLocale.current = locale;
    if (errors.email || errors.password) void trigger();
  }, [locale, errors, trigger]);

  const client = useQueryClient();
  const login = useMutation({
    gcTime: 0,
    mutationFn: authApi.login,
    onSuccess: (user) => client.setQueryData(sessionKey, user),
  });
  return (
    <form
      className="space-y-5"
      noValidate
      onSubmit={handleSubmit((values) => {
        if (!login.isPending) login.mutate(values);
      })}
    >
      <div className="space-y-1.5">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {t('auth.signInTitle')}
        </h1>
        <p className="text-sm text-pretty text-muted">
          {t('auth.signInSubtitle')}
        </p>
      </div>
      {login.isError && (
        <Alert
          tone="error"
          title={
            isUnauthorized(login.error)
              ? t('auth.incorrect')
              : errorMessage(login.error, t)
          }
        />
      )}
      <FormField label={t('common.email')} error={errors.email?.message}>
        {(props) => (
          <Input
            {...props}
            {...register('email')}
            type="email"
            required
            maxLength={USER_LIMITS.emailMax}
            autoComplete="username"
            placeholder={t('auth.emailExample')}
          />
        )}
      </FormField>
      <FormField label={t('common.password')} error={errors.password?.message}>
        {(props) => (
          <Input
            {...props}
            {...register('password')}
            required
            type="password"
            autoComplete="current-password"
          />
        )}
      </FormField>
      <Button
        type="submit"
        variant="primary"
        isLoading={login.isPending}
        className="w-full"
      >
        {t('auth.signIn')}
      </Button>
    </form>
  );
}
