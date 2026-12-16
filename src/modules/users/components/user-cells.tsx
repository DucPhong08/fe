import { useTranslations } from 'next-intl';

import { Badge } from '@/components/ui/badge';
import { ROLE_KEYS, fullName } from '../users.constants';
import type { AccountRow } from '../users.types';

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
  const initials = (
    row.lastName.charAt(0) + row.firstName.charAt(0)
  ).toUpperCase();
  const name = fullName(row);
  return (
    <div className="flex min-w-0 items-center gap-3 text-left">
      <span
        aria-hidden
        className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-light text-xs font-semibold text-primary"
      >
        {initials}
      </span>
      <div className="min-w-0 [overflow-wrap:anywhere]">
        {onOpen ? (
          <button
            type="button"
            onClick={() => onOpen(row)}
            className="cursor-pointer rounded text-left text-sm font-semibold text-foreground underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-focus"
          >
            {name}
          </button>
        ) : (
          <p className="text-sm font-semibold">{name}</p>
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
