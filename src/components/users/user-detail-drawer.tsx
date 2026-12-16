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
  const roleMeta = row ? ROLE_BADGE_META[row.role] : null;
  const statusMeta = row ? STATUS_BADGE_META[row.status] : null;

  return (
    <Drawer
      open={open && Boolean(row)}
      onClose={onClose}
      title={row?.fullName ?? 'Chi tiết tài khoản'}
      description={row?.email}
      footer={
        row ? (
          <>
            <Button
              variant="danger"
              icon={Trash2}
              onClick={() => onDelete(row.id)}
            >
              Xóa khỏi danh sách mẫu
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
        ) : null
      }
    >
      {row && roleMeta && statusMeta ? (
        <dl className="divide-y divide-border text-sm">
          <div className="py-3 first:pt-0">
            <dt className="text-xs font-medium text-muted">Mã bản ghi</dt>
            <dd className="mt-1 font-mono text-xs text-foreground">{row.id}</dd>
          </div>
          <div className="py-3">
            <dt className="text-xs font-medium text-muted">Đơn vị công tác</dt>
            <dd className="mt-1 text-foreground">{row.department}</dd>
          </div>
          <div className="grid grid-cols-2 gap-4 py-3">
            <div>
              <dt className="text-xs font-medium text-muted">Vai trò</dt>
              <dd className="mt-1">
                <Badge tone={roleMeta.tone}>{roleMeta.label}</Badge>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted">Trạng thái</dt>
              <dd className="mt-1">
                <Badge tone={statusMeta.tone} dot>
                  {statusMeta.label}
                </Badge>
              </dd>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 py-3">
            <div>
              <dt className="text-xs font-medium text-muted">Hạn mức</dt>
              <dd className="mt-1 font-mono font-medium tabular-nums text-foreground">
                {formatNumberVi(row.quota)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted">IP gần nhất</dt>
              <dd className="mt-1 font-mono text-xs text-foreground">
                {row.lastLoginIp}
              </dd>
            </div>
          </div>
          <div className="py-3 last:pb-0">
            <dt className="text-xs font-medium text-muted">Ngày tạo (UTC)</dt>
            <dd className="mt-1 tabular-nums text-foreground">
              {formatDateVi(row.createdAt)}
            </dd>
          </div>
        </dl>
      ) : null}
    </Drawer>
  );
}
