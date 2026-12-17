'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { FormField, Input } from '@/components/ui/input';
import { ApiClientError } from '@/lib/api-client';
import { errorMessage } from '@/lib/api-error';
import {
  authApi,
  loginSchema,
  sessionKey,
  type LoginValues,
} from '../auth.api';

export function LoginForm() {
  const t = useTranslations();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema(t)) });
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
            login.error instanceof ApiClientError && login.error.status === 401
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
            maxLength={150}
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
