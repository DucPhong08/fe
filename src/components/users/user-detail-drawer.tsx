'use client';

import { Pencil, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';
import {
  formatDateVi,
  formatNumberVi,
  ROLE_BADGE_META,
  STATUS_BADGE_META,
  type AccountRow,
} from './users-data';

export interface UserDetailDrawerProps {
  open: boolean;
  onClose: () => void;
  row: AccountRow | null;
  onEdit: (row: AccountRow) => void;
  onDelete: (id: string) => void;
}

export function UserDetailDrawer({
  open,
  onClose,
  row,
  onEdit,
  onDelete,
}: UserDetailDrawerProps) {
  if (!row) return null;

  const role = ROLE_BADGE_META[row.role];
  const status = STATUS_BADGE_META[row.status];
  const details = [
    { label: 'Đơn vị công tác', value: row.department, wide: true },
    { label: 'Vai trò', value: <Badge tone={role.tone}>{role.label}</Badge> },
    {
      label: 'Trạng thái',
      value: (
        <Badge tone={status.tone} dot>
          {status.label}
        </Badge>
      ),
    },
    { label: 'Hạn mức', value: formatNumberVi(row.quota) },
    { label: 'IP gần nhất', value: row.lastLoginIp },
    { label: 'Ngày tạo (UTC)', value: formatDateVi(row.createdAt) },
    { label: 'Mã tài khoản', value: row.id },
  ];

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={row.fullName}
      description={row.email}
      footer={
        <>
          <Button
            variant="danger"
            icon={Trash2}
            onClick={() => onDelete(row.id)}
          >
            Xóa tài khoản
          </Button>
          <Button
            variant="outline"
            icon={Pencil}
            onClick={() => {
              onClose();
              onEdit(row);
            }}
          >
            Chỉnh sửa
          </Button>
        </>
      }
    >
      <dl className="grid grid-cols-2 gap-x-4 text-sm [overflow-wrap:anywhere]">
        {details.map(({ label, value, wide }) => (
          <div
            key={label}
            className={wide ? 'col-span-2 pb-4' : 'border-t border-border py-4'}
          >
            <dt className="text-xs font-medium text-muted">{label}</dt>
            <dd className="mt-1.5 tabular-nums text-foreground">{value}</dd>
          </div>
        ))}
      </dl>
    </Drawer>
  );
}
