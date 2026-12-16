'use client';
import { useTranslations } from 'next-intl';

import { useEffect, useId, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { FormField, Input } from '@/components/ui/input';
import { BaseModal, ConfirmDialog } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { ApiClientError } from '@/lib/api-client';
import { errorMessage } from '@/lib/api-error';
import { sessionKey } from '@/modules/auth/auth.api';
import { ROLE_KEYS } from '../users.constants';
import type { AccountRow } from '../users.types';
import { usersApi, usersKey } from '../users.api';
import { userSchema, type UserFormValues } from '../users.schema';
export function UserFormModal({
  row,
  onClose,
}: {
  row?: AccountRow;
  onClose: () => void;
}) {
  const t = useTranslations();

  const client = useQueryClient();
  const { notify } = useToast();
  const formId = useId();
  const [discard, setDiscard] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors, isDirty },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userSchema(t, !!row)),
    defaultValues: {
      email: row?.email ?? '',
      firstName: row?.firstName ?? '',
      lastName: row?.lastName ?? '',
      password: '',
    },
  });
  const save = useMutation({
    gcTime: 0,
    mutationFn: (values: UserFormValues) => {
      if (!row) return usersApi.create(values);
      const { password, ...profile } = values;
      return usersApi.updateById(row.id, {
        ...profile,
        ...(password && { password }),
      });
    },
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: usersKey });
      if (row?.role === 'admin')
        void client.invalidateQueries({ queryKey: sessionKey });
      notify({
        tone: 'success',
        title: row ? t('users.updated') : t('users.created'),
      });
      onClose();
    },
    onError: (error) => {
      const message = errorMessage(error, t);
      if (error instanceof ApiClientError && error.code === 'EMAIL_TAKEN') {
        setError('email', { type: 'server', message });
        return;
      }
      setError('root', { message });
    },
  });
  useEffect(() => {
    if (!save.isPending && errors.email?.type === 'server') setFocus('email');
  }, [errors.email, save.isPending, setFocus]);
  useEffect(() => {
    if (!isDirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty]);
  function close() {
    if (save.isPending) return;
    if (isDirty) setDiscard(true);
    else onClose();
  }
  return (
    <>
      <BaseModal
        open
        onClose={close}
        title={row ? t('users.edit') : t('users.add')}
        description={t('users.roleHint', {
          role: t(ROLE_KEYS[row?.role ?? 'user']),
        })}
        footer={
          <>
            <Button
              variant="secondary"
              disabled={save.isPending}
              onClick={close}
            >
              {t('common.cancel')}
            </Button>
            <Button
              variant="primary"
              type="submit"
              form={formId}
              isLoading={save.isPending}
              disabled={!!row && !isDirty}
            >
              {row ? t('users.save') : t('users.create')}
            </Button>
          </>
        }
      >
        <form
          id={formId}
          noValidate
          onSubmit={handleSubmit((values) => {
            if (!save.isPending) save.mutate(values);
          })}
        >
          <fieldset disabled={save.isPending} className="space-y-4">
            {errors.root?.message && (
              <Alert tone="error" title={errors.root.message} />
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label={t('users.lastName')}
                required
                error={errors.lastName?.message}
              >
                {(props) => (
                  <Input
                    {...props}
                    {...register('lastName')}
                    required
                    autoComplete="off"
                    maxLength={150}
                  />
                )}
              </FormField>
              <FormField
                label={t('users.firstName')}
                required
                error={errors.firstName?.message}
              >
                {(props) => (
                  <Input
                    {...props}
                    {...register('firstName')}
                    required
                    autoComplete="off"
                    maxLength={150}
                  />
                )}
              </FormField>
            </div>
            <FormField
              label={t('common.email')}
              required
              error={errors.email?.message}
            >
              {(props) => (
                <Input
                  {...props}
                  {...register('email')}
                  required
                  type="email"
                  autoComplete="off"
                  maxLength={150}
                />
              )}
            </FormField>
            <FormField
              label={row ? t('users.newPassword') : t('common.password')}
              required={!row}
              hint={row ? t('users.passwordHint') : t('users.passwordLength')}
              error={errors.password?.message}
            >
              {(props) => (
                <Input
                  {...props}
                  {...register('password')}
                  required={!row}
                  type="password"
                  autoComplete="new-password"
                  maxLength={100}
                />
              )}
            </FormField>
          </fieldset>
        </form>
      </BaseModal>
      <ConfirmDialog
        open={discard}
        onClose={() => setDiscard(false)}
        onConfirm={onClose}
        title={t('users.discardTitle')}
        description={t('users.discardHint')}
        confirmLabel={t('users.discard')}
        cancelLabel={t('users.keepEditing')}
      />
    </>
  );
}
