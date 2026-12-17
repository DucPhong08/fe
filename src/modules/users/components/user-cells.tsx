'use client';

import { useTranslations } from 'next-intl';

import { Badge } from '@/components/ui/badge';
import {
  UserAvatar,
  type UserAvatarProps,
  type UserAvatarSize,
} from '@/components/ui/user-avatar';
import { ROLE_KEYS, fullName } from '../users.constants';
import type { AccountRow } from '../users.types';

export { UserAvatar, type UserAvatarProps, type UserAvatarSize };

export function Status({ active }: { active: boolean }) {
  const t = useTranslations();

  return (
    <Badge tone={active ? 'success' : 'neutral'} dot>
      {active ? t('users.active') : t('users.locked')}
    </Badge>
  );
}

export function Identity({
  row,
  onOpen,
}: {
  row: AccountRow;
  onOpen?: (row: AccountRow) => void;
}) {
  const name = fullName(row);
  return (
    <div className="flex min-w-0 items-center gap-3 text-left">
      <UserAvatar
        src={row.avatar}
        firstName={row.firstName}
        lastName={row.lastName}
        size="md"
        className="shadow-sm transition-transform duration-150 group-hover:scale-[1.03] motion-reduce:transition-none"
      />
      <div className="min-w-0 [overflow-wrap:anywhere]">
        {onOpen ? (
          <button
            type="button"
            onClick={() => onOpen(row)}
            className="cursor-pointer rounded text-left text-sm font-semibold text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-focus"
          >
            {name}
          </button>
        ) : (
          <p className="text-sm font-semibold text-foreground">{name}</p>
        )}
        <p className="mt-0.5 text-[13px] text-muted">{row.email}</p>
      </div>
    </div>
  );
}

export function RoleBadge({ row }: { row: AccountRow }) {
  const t = useTranslations();

  return (
    <Badge tone={row.role === 'admin' ? 'info' : 'neutral'}>
      {t(ROLE_KEYS[row.role])}
    </Badge>
  );
}
