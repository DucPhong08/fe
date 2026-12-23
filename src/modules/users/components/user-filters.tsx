'use client';

import { useTranslations } from 'next-intl';
import type { DataTableFilterChip } from '@/components/ui/data-table';
import { Select } from '@/components/ui/select';
import type { AppTranslator } from '@/i18n/config';
import { ROLE_KEYS, USER_FILTER_KEYS } from '../users.constants';

const STATUS_KEYS = {
  active: 'users.active',
  locked: 'users.locked',
} as const;

type FilterLabelKey =
  | (typeof ROLE_KEYS)[keyof typeof ROLE_KEYS]
  | (typeof STATUS_KEYS)[keyof typeof STATUS_KEYS];

function toOptions(
  allLabel: string,
  entries: Record<string, FilterLabelKey>,
  t: AppTranslator,
) {
  return [
    { value: '', label: allLabel },
    ...Object.entries(entries).map(([value, key]) => ({
      value,
      label: t(key),
    })),
  ];
}

export function filterOptions(t: AppTranslator) {
  return {
    role: toOptions(t('common.role'), ROLE_KEYS, t),
    status: toOptions(t('common.status'), STATUS_KEYS, t),
  };
}

export function userFilterChips(
  filters: Record<string, string>,
  onRemove: (key: string) => void,
  t: AppTranslator,
): DataTableFilterChip[] {
  const optionsByKey = filterOptions(t);
  const chips: DataTableFilterChip[] = [];
  for (const key of USER_FILTER_KEYS) {
    const value = filters[key];
    if (!value) continue;
    const label =
      optionsByKey[key].find((item) => item.value === value)?.label ?? value;
    chips.push({
      id: key,
      label,
      onRemove: () => onRemove(key),
    });
  }
  return chips;
}

interface UserFiltersProps {
  filters: Record<string, string>;
  onChange: (key: string, value: string) => void;
}

export function UserFilters({ filters, onChange }: UserFiltersProps) {
  const t = useTranslations();
  const options = filterOptions(t);

  return (
    <div className="grid w-full grid-cols-2 gap-2 sm:w-auto">
      <Select
        aria-label={t('users.filterRole')}
        value={filters.role ?? ''}
        onChange={(e) => onChange('role', e.target.value)}
        options={options.role}
        wrapperClassName="min-w-0 sm:w-40"
      />
      <Select
        aria-label={t('users.filterStatus')}
        value={filters.status ?? ''}
        onChange={(e) => onChange('status', e.target.value)}
        options={options.status}
        wrapperClassName="min-w-0 sm:w-36"
      />
    </div>
  );
}
