import { useTranslations } from 'next-intl';
import {
  Eye,
  Lock,
  MoreHorizontal,
  Pencil,
  Trash2,
  Unlock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import type { AccountRow, AccountChange } from '../users.types';
import { fullName } from '../users.constants';
interface Actions {
  detail: (row: AccountRow) => void;
  edit: (row: AccountRow) => void;
  confirm: (change: AccountChange) => void;
}

export function RowActions({
  row,
  actions,
}: {
  row: AccountRow;
  actions: Actions;
}) {
  const t = useTranslations();

  const name = fullName(row);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          aria-label={t('users.actions', { name })}
          icon={MoreHorizontal}
          variant="ghost"
          size="sm"
          className="size-11 px-0"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem icon={Eye} onSelect={() => actions.detail(row)}>
          {t('users.view')}
        </DropdownMenuItem>
        <DropdownMenuItem icon={Pencil} onSelect={() => actions.edit(row)}>
          {t('common.edit')}
        </DropdownMenuItem>
        {row.role === 'user' && (
          <>
            <DropdownMenuItem
              icon={row.isActive ? Lock : Unlock}
              onSelect={() =>
                actions.confirm({
                  action: row.isActive ? 'deactivate' : 'activate',
                  ids: [row.id],
                  name,
                })
              }
            >
              {row.isActive ? t('users.lockAction') : t('users.unlockAction')}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              danger
              icon={Trash2}
              onSelect={() =>
                actions.confirm({ action: 'delete', ids: [row.id], name })
              }
            >
              {t('users.deleteAction')}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
