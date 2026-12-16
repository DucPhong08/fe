'use client';
import { useTranslations } from 'next-intl';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ConfirmDialog } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { errorMessage } from '@/lib/api-error';
import { changeAccounts, usersKey } from '../users.api';
import type { AccountChange } from '../users.types';

interface Props {
  change: AccountChange;
  onClose: () => void;
  onSuccess: () => void;
}

const messages = {
  activate: ['users.askActivate', 'users.activateHint', 'users.activated'],
  deactivate: [
    'users.askDeactivate',
    'users.deactivateHint',
    'users.deactivated',
  ],
  delete: ['users.askDelete', 'users.deleteHint', 'users.deleted'],
} as const;
export function AccountConfirmation({ change, onClose, onSuccess }: Props) {
  const t = useTranslations();

  const { notify } = useToast();
  const client = useQueryClient();
  const [title, description, success] = messages[change.action];
  const count = change.ids.length;
  const mutation = useMutation({
    mutationFn: changeAccounts,
    onSuccess: (result) => {
      void client.invalidateQueries({ queryKey: usersKey });
      notify({
        tone: result.count === count ? 'success' : 'warning',
        title: t(success, {
          quantity: result.count === count ? count : `${result.count}/${count}`,
          count,
        }),
      });
      onSuccess();
    },
  });
  return (
    <ConfirmDialog
      open
      title={t(title, { target: change.name ?? t('users.count', { count }) })}
      description={
        <>
          {t(description)}
          {mutation.error && (
            <p className="mt-2 text-[color:var(--error-text)]" role="alert">
              {errorMessage(mutation.error, t)}
            </p>
          )}
        </>
      }
      confirmLabel={t(`users.${change.action}`)}
      tone={change.action === 'activate' ? 'neutral' : 'danger'}
      isLoading={mutation.isPending}
      onClose={onClose}
      onConfirm={() => mutation.mutate(change)}
    />
  );
}
