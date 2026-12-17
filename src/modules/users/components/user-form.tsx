'use client';
import { useTranslations } from 'next-intl';

import { useEffect, useId, useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Check, Link2, Sparkles, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { FormField, Input } from '@/components/ui/input';
import { BaseModal, ConfirmDialog } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { StudioImage, UserAvatar } from '@/components/ui/user-avatar';
import { ApiClientError } from '@/lib/api-client';
import { errorMessage } from '@/lib/api-error';
import { cn } from '@/lib/cn';
import {
  NANO_BANANA_AVATARS,
  isPresetAvatarMatch,
  type NanoBananaMood,
} from '@/lib/nano-banana';
import { sessionKey } from '@/modules/auth/auth.api';
import { useSession } from '@/providers/session-provider';
import { ROLE_KEYS } from '../users.constants';
import type { AccountRow } from '../users.types';
import { usersApi, usersKey } from '../users.api';
import {
  isValidAvatar,
  userSchema,
  type UserFormValues,
} from '../users.schema';

type MoodFilter = 'all' | NanoBananaMood;

const AVATAR_LABEL_KEYS = {
  'avatar-1': 'common.nanoBanana.avatars.sage',
  'avatar-2': 'common.nanoBanana.avatars.mist',
  'avatar-3': 'common.nanoBanana.avatars.lavender',
  'avatar-4': 'common.nanoBanana.avatars.coral',
  'avatar-5': 'common.nanoBanana.avatars.amber',
  'avatar-6': 'common.nanoBanana.avatars.indigo',
} as const;

export function UserFormModal({
  row,
  onClose,
}: {
  row?: AccountRow;
  onClose: () => void;
}) {
  const t = useTranslations();

  const { user: currentUser } = useSession();
  const client = useQueryClient();
  const { notify } = useToast();
  const formId = useId();
  const lastNameRef = useRef<HTMLInputElement | null>(null);
  const [discard, setDiscard] = useState(false);
  const [moodFilter, setMoodFilter] = useState<MoodFilter>('all');
  const isCustomRowAvatar = (avatar?: string | null) =>
    Boolean(
      avatar &&
        !NANO_BANANA_AVATARS.some((preset) =>
          isPresetAvatarMatch(preset, avatar),
        ),
    );
  const [showCustomUrl, setShowCustomUrl] = useState(() =>
    isCustomRowAvatar(row?.avatar),
  );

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
    defaultValues: {
      email: row?.email ?? '',
      firstName: row?.firstName ?? '',
      lastName: row?.lastName ?? '',
      password: '',
      avatar: row?.avatar ?? '',
    },
  });

  useEffect(() => {
    setShowCustomUrl(isCustomRowAvatar(row?.avatar));
    reset({
      email: row?.email ?? '',
      firstName: row?.firstName ?? '',
      lastName: row?.lastName ?? '',
      password: '',
      avatar: row?.avatar ?? '',
    });
  }, [row, reset]);

  const avatarValue = (watch('avatar') ?? '').trim();
  const previewAvatarSrc =
    avatarValue && isValidAvatar(avatarValue) ? avatarValue : null;
  const firstNameValue = watch('firstName') ?? '';
  const lastNameValue = watch('lastName') ?? '';
  const lastNameReg = register('lastName');

  const matchedPreset = NANO_BANANA_AVATARS.find((preset) =>
    isPresetAvatarMatch(preset, avatarValue),
  );
  const presetLabel = (id: string) =>
    t(
      id in AVATAR_LABEL_KEYS
        ? AVATAR_LABEL_KEYS[id as keyof typeof AVATAR_LABEL_KEYS]
        : 'users.avatar',
    );
  const visiblePresets =
    moodFilter === 'all'
      ? NANO_BANANA_AVATARS
      : NANO_BANANA_AVATARS.filter((preset) => preset.mood === moodFilter);

  function selectAvatar(nextAvatar: string) {
    setValue('avatar', nextAvatar, {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  const save = useMutation({
    gcTime: 0,
    mutationFn: (values: UserFormValues) => {
      const cleanAvatar = values.avatar?.trim() ?? '';
      if (!row) {
        const { avatar: _ignored, ...rest } = values;
        void _ignored;
        return usersApi.create({
          ...rest,
          ...(cleanAvatar ? { avatar: cleanAvatar } : {}),
        });
      }
      const { password, avatar: _ignored, ...profile } = values;
      void _ignored;
      return usersApi.updateById(row.id, {
        ...profile,
        ...(cleanAvatar
          ? { avatar: cleanAvatar }
          : row.avatar
            ? { avatar: null }
            : {}),
        ...(password && { password }),
      });
    },
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: usersKey });
      if (row?.id === currentUser.id)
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

            {/* Nano Banana Avatar Studio Picker */}
            <section
              aria-label={t('users.avatar')}
              className="space-y-3 rounded-card border border-border bg-[color:var(--vibe-surface-tint)] p-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex min-w-0 items-center gap-3">
                  <UserAvatar
                    src={previewAvatarSrc}
                    firstName={firstNameValue}
                    lastName={lastNameValue}
                    size="lg"
                    className="shadow-sm ring-2 ring-surface"
                  />
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                      <Sparkles
                        className="size-3.5 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <span className="truncate">
                        {t('common.nanoBanana.studio')}
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {matchedPreset
                        ? presetLabel(matchedPreset.id)
                        : avatarValue
                          ? t('users.avatarCustomActive')
                          : t('users.avatarDefaultInitials')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant={showCustomUrl ? 'secondary' : 'outline'}
                    icon={Link2}
                    onClick={() => setShowCustomUrl((prev) => !prev)}
                  >
                    {t('users.avatarCustomUrl')}
                  </Button>
                  {avatarValue && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      icon={X}
                      onClick={() => selectAvatar('')}
                    >
                      {t('users.avatarClear')}
                    </Button>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-muted">
                    {t('users.avatarStudioHint')}
                  </span>
                  <div
                    role="group"
                    aria-label={t('users.avatar')}
                    className="inline-flex rounded-control border border-border bg-surface p-0.5"
                  >
                    {(
                      [
                        ['all', t('users.avatarMoodAll')],
                        ['introvert', t('common.nanoBanana.introvert')],
                        ['extrovert', t('common.nanoBanana.extrovert')],
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={moodFilter === key}
                        onClick={() => setMoodFilter(key)}
                        className={cn(
                          'cursor-pointer rounded-[calc(var(--radius-control)-0.2rem)] px-2.5 py-1 text-[11px] font-medium transition-colors',
                          moodFilter === key
                            ? 'bg-primary text-primary-foreground'
                            : 'text-muted hover:text-foreground',
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {visiblePresets.map((preset) => {
                    const selected = isPresetAvatarMatch(preset, avatarValue);
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => selectAvatar(preset.src)}
                        className={cn(
                          'group relative flex cursor-pointer flex-col items-center gap-1 rounded-control border p-1.5 text-center transition-colors focus-visible:ring-2 focus-visible:ring-focus',
                          selected
                            ? 'border-primary bg-[color:var(--surface-selected)] shadow-sm'
                            : 'border-border bg-surface hover:border-border-strong hover:bg-surface-hover',
                        )}
                      >
                        <span className="relative size-10 overflow-hidden rounded-full ring-1 ring-inset ring-black/10 dark:ring-white/15">
                          <StudioImage
                            src={preset.src}
                            fallbackSrc={preset.fallbackSrc}
                            alt={presetLabel(preset.id)}
                            width={40}
                            height={40}
                            className="h-full w-full object-cover transition-transform duration-150 group-hover:scale-105 motion-reduce:transition-none"
                          />
                        </span>
                        <span className="line-clamp-1 text-[10px] font-medium text-foreground">
                          {presetLabel(preset.id)}
                        </span>
                        {selected && (
                          <span
                            aria-hidden="true"
                            className="absolute right-1 top-1 grid size-3.5 place-items-center rounded-full bg-primary text-primary-foreground"
                          >
                            <Check className="size-2.5" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {(showCustomUrl || Boolean(errors.avatar?.message)) && (
                <FormField
                  label={t('users.avatarCustomUrl')}
                  hint={t('users.avatarUrlHint')}
                  error={errors.avatar?.message}
                >
                  {(props) => (
                    <Input
                      {...props}
                      {...register('avatar')}
                      type="text"
                      autoComplete="off"
                      placeholder={t('users.avatarUrlPlaceholder')}
                      maxLength={500}
                    />
                  )}
                </FormField>
              )}
            </section>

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
