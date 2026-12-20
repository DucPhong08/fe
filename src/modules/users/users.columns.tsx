import { useFormatter, useTranslations } from 'next-intl';
import type { DataTableColumn } from '@/components/ui/data-table';
import { STORAGE_KEYS } from '@/config/storage-keys';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { Identity, Status, RoleBadge } from './components/user-cells';
import { ColumnSettings } from './components/user-column-settings';
import type { AccountRow } from './users.types';
import {
  COLUMN_DEFAULTS,
  COLUMN_LABELS,
  WIDTHS,
  providerLabel,
  type ColumnId,
} from './users.constants';

export function useUserColumns(onOpen?: (row: AccountRow) => void) {
  const t = useTranslations();
  const format = useFormatter();
  const [view, setView] = useLocalStorage(
    STORAGE_KEYS.usersColumns,
    COLUMN_DEFAULTS,
  );
  const cells: Record<
    ColumnId,
    NonNullable<DataTableColumn<AccountRow>['cell']>
  > = {
    role: (row) => <RoleBadge row={row} />,
    isActive: (row) => <Status active={row.isActive} />,
    createdAt: (row) => format.dateTime(new Date(row.createdAt), 'shortDate'),
    provider: (row) => providerLabel(row.provider, t),
    updatedAt: (row) => format.dateTime(new Date(row.updatedAt), 'shortDate'),
  };

  const columns: DataTableColumn<AccountRow>[] = [
    {
      id: 'firstName',
      header: t('common.account'),
      sortable: true,
      hideable: false,
      widthClassName: 'min-w-[14rem]',
      cell: (row) => <Identity row={row} onOpen={onOpen} />,
    },
    ...view.order.map((id) => ({
      id,
      header: t(COLUMN_LABELS[id]),
      sortable: true,
      cell: cells[id],
      widthClassName: WIDTHS[view.width[id] ?? 'auto'],
    })),
  ];

  return {
    columns,
    visibility: view.visible,
    control: <ColumnSettings view={view} setView={setView} />,
  };
}
