'use client';
import { useFormatter, useTranslations } from 'next-intl';

import { Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';
import { ROLE_KEYS, fullName, providerLabel } from '../users.constants';
import type { AccountRow } from '../users.types';
import { Status } from './user-cells';
interface UserDetailProps {
  row: AccountRow;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function UserDetailDrawer({
  row,
  onClose,
  onEdit,
  onDelete,
}: UserDetailProps) {
  const t = useTranslations();
  const format = useFormatter();

  const details = [
    [t('common.email'), row.email],
    [t('common.role'), t(ROLE_KEYS[row.role])],
    [t('users.provider'), providerLabel(row.provider, t)],
    [
      t('users.createdAt'),
      format.dateTime(new Date(row.createdAt), 'shortDate'),
    ],
    [
      t('users.updatedAt'),
      format.dateTime(new Date(row.updatedAt), 'shortDate'),
    ],
  ];
  return (
    <Drawer
      open
      title={t('users.detail')}
      onClose={onClose}
      footer={
        <>
          {row.role === 'user' && (
            <Button variant="ghost" icon={Trash2} onClick={onDelete}>
              {t('users.delete')}
            </Button>
          )}
          <Button variant="primary" icon={Pencil} onClick={onEdit}>
            {t('common.edit')}
          </Button>
        </>
      }
    >
      <div className="mb-6 space-y-2">
        <h3 className="break-words text-xl font-semibold">{fullName(row)}</h3>
        <Status active={row.isActive} />
      </div>
      <dl className="divide-y divide-border text-sm">
        {details.map(([label, value]) => (
          <div key={label} className="space-y-1 py-4">
            <dt className="text-muted">{label}</dt>
            <dd className="font-medium [overflow-wrap:anywhere]">{value}</dd>
          </div>
        ))}
      </dl>
    </Drawer>
  );
}
