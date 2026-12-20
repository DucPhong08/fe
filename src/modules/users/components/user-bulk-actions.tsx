'use client';

import { useTranslations } from 'next-intl';
import { Lock, Trash2, Unlock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { AccountChange } from '../users.types';

interface UserBulkActionsProps {
  eligible: string[];
  protectedCount: number;
  disabled: boolean;
  onConfirm: (change: AccountChange) => void;
}

export function UserBulkActions({
  eligible,
  protectedCount,
  disabled,
  onConfirm,
}: UserBulkActionsProps) {
  const t = useTranslations();
  const isDisabled = disabled || !eligible.length;

  return (
    <>
      {protectedCount > 0 && (
        <span className="text-sm text-muted">
          {t('users.protect', { count: protectedCount })}
        </span>
      )}
      <Button
        size="sm"
        icon={Unlock}
        disabled={isDisabled}
        onClick={() => onConfirm({ ids: eligible, action: 'activate' })}
      >
        {t('users.activate')}
      </Button>
      <Button
        size="sm"
        icon={Lock}
        disabled={isDisabled}
        onClick={() => onConfirm({ ids: eligible, action: 'deactivate' })}
      >
        {t('users.deactivate')}
      </Button>
      <span
        aria-hidden="true"
        className="mx-0.5 hidden h-5 w-px bg-border sm:inline-block"
      />
      <Button
        size="sm"
        icon={Trash2}
        disabled={isDisabled}
        variant="danger"
        onClick={() => onConfirm({ ids: eligible, action: 'delete' })}
      >
        {t('users.delete')}
      </Button>
    </>
  );
}
