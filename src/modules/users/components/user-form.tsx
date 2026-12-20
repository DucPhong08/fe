'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useForm, type UseFormSetError } from 'react-hook-form';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { FormField, Input } from '@/components/ui/input';
import { BaseModal, ConfirmDialog } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import type { AppTranslator } from '@/i18n/config';
import { ApiClientError } from '@/lib/api-client';
import { errorMessage } from '@/lib/api-error';
import { sessionKey } from '@/modules/auth/auth.api';
import { useSession } from '@/providers/session-provider';
import { usersApi, usersKey } from '../users.api';
import { ROLE_KEYS, USER_LIMITS } from '../users.constants';
import { userSchema, type UserFormValues } from '../users.schema';
import type { AccountRow, CreateUserDto, UpdateUserDto } from '../users.types';
import { AvatarPicker } from './avatar-picker';

const FORM_FIELDS = new Set<keyof UserFormValues>([
  'firstName',
  'lastName',
  'email',
  'password',
  'avatar',
]);

export function userDefaults(row?: AccountRow): UserFormValues {
  return {
    email: row?.email ?? '',
    firstName: row?.firstName ?? '',
    lastName: row?.lastName ?? '',
    password: '',
    avatar: row?.avatar ?? '',
  };
}

export function toUserPayload(values: UserFormValues): CreateUserDto;
export function toUserPayload(
  values: UserFormValues,
  row: Pick<AccountRow, 'avatar'>,
): UpdateUserDto;
export function toUserPayload(
  values: UserFormValues,
  row?: Pick<AccountRow, 'avatar'>,
): CreateUserDto | UpdateUserDto;
export function toUserPayload(
  values: UserFormValues,
  row?: Pick<AccountRow, 'avatar'>,
): CreateUserDto | UpdateUserDto {
  const avatar = values.avatar?.trim() ?? '';
  if (!row) {
    const { avatar: _avatar, ...rest } = values;
    return {
      ...rest,
      ...(avatar && { avatar }),
    };
  }

  const { password, avatar: _avatar, ...profile } = values;
  let avatarPatch: { avatar: string | null } | undefined;
  if (avatar) avatarPatch = { avatar };
  else if (row.avatar) avatarPatch = { avatar: null };

  return {
    ...profile,
    ...avatarPatch,
    ...(password && { password }),
  };
}

function applyServerErrors(
  error: unknown,
  setError: UseFormSetError<UserFormValues>,
  t: AppTranslator,
) {
  const message = errorMessage(error, t);
  if (error instanceof ApiClientError) {
    if (error.code === 'EMAIL_TAKEN') {
      setError('email', { type: 'server', message });
      return;
    }

    let mapped = false;
    for (const detail of error.details ?? []) {
      const field = detail.field as keyof UserFormValues | undefined;
      if (!field || !FORM_FIELDS.has(field)) continue;
      setError(field, { type: 'server', message: detail.message || message });
      mapped = true;
    }
    if (mapped) return;
  }

  setError('root', { message });
}

function useSaveUser(
  row: AccountRow | undefined,
  setError: UseFormSetError<UserFormValues>,
  onSuccess: () => void,
) {
  const t = useTranslations();
  const { user: currentUser } = useSession();
  const client = useQueryClient();
  const { notify } = useToast();

  return useMutation({
    gcTime: 0,
    mutationFn: (values: UserFormValues) =>
      row
        ? usersApi.updateById(row.id, toUserPayload(values, row))
        : usersApi.create(toUserPayload(values)),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: usersKey });
      if (row?.id === currentUser.id) {
        void client.invalidateQueries({ queryKey: sessionKey });
      }
      notify({
        tone: 'success',
        title: row ? t('users.updated') : t('users.created'),
      });
      onSuccess();
    },
    onError: (error) => applyServerErrors(error, setError, t),
  });
}

export function UserFormModal({
  row,
  onClose,
}: {
  row?: AccountRow;
  onClose: () => void;
}) {
  const t = useTranslations();
  const formId = useId();
  const lastNameRef = useRef<HTMLInputElement | null>(null);
  const [discard, setDiscard] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    setValue,
    reset,
    watch,
    formState: { errors, isDirty },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userSchema(t, !!row)),
    defaultValues: userDefaults(row),
  });

  useEffect(() => {
    reset(userDefaults(row));
  }, [row, reset]);

  const save = useSaveUser(row, setError, onClose);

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

  const avatarValue = (watch('avatar') ?? '').trim();
  const lastNameReg = register('lastName');

  return (
    <>
      <BaseModal
        open
        onClose={close}
        initialFocusRef={lastNameRef}
        maxWidthClassName="max-w-xl"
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

            <AvatarPicker
              value={avatarValue}
              rowAvatar={row?.avatar}
              firstName={watch('firstName') ?? ''}
              lastName={watch('lastName') ?? ''}
              error={errors.avatar?.message}
              inputProps={register('avatar')}
              onSelect={(nextAvatar) =>
                setValue('avatar', nextAvatar, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label={t('users.lastName')}
                required
                error={errors.lastName?.message}
              >
                {(props) => (
                  <Input
                    {...props}
                    {...lastNameReg}
                    ref={(el) => {
                      lastNameReg.ref(el);
                      lastNameRef.current = el;
                    }}
                    required
                    autoComplete="off"
                    maxLength={USER_LIMITS.nameMax}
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
                    maxLength={USER_LIMITS.nameMax}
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
                  maxLength={USER_LIMITS.emailMax}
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
                  maxLength={USER_LIMITS.passwordMax}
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
