import type { AppTranslator } from '@/i18n/config';
import type { AuthProvider, UserRecord } from './users.types';
export const USER_FIELDS = [
  'id',
  'email',
  'firstName',
  'lastName',
  'avatar',
  'role',
  'isActive',
  'provider',
  'createdAt',
  'updatedAt',
] as const satisfies readonly (keyof UserRecord)[];
export const USER_FILTER_KEYS = ['role', 'status'] as const;

// Khớp giới hạn độ dài trong back/src/modules/users/entities/user.entity.ts và dto/user.dto.ts
export const USER_LIMITS = {
  emailMax: 150,
  nameMax: 150,
  passwordMin: 8,
  passwordMax: 100,
  avatarMax: 500,
} as const;
export const ROLE_KEYS = {
  admin: 'users.rolesAdmin',
  user: 'users.rolesUser',
} as const;
export const PROVIDERS = {
  github: 'GitHub',
  google: 'Google',
  facebook: 'Facebook',
} as const;

export const COLUMN_LABELS = {
  role: 'common.role',
  isActive: 'common.status',
  createdAt: 'users.createdAt',
  provider: 'users.provider',
  updatedAt: 'users.updatedAt',
} as const;
export const WIDTHS = {
  auto: '',
  medium: 'min-w-[11rem]',
  wide: 'min-w-[15rem]',
};
export type ColumnId = keyof typeof COLUMN_LABELS;
export type Width = keyof typeof WIDTHS;
export const COLUMN_DEFAULTS = {
  order: Object.keys(COLUMN_LABELS) as ColumnId[],
  visible: { provider: false, updatedAt: false } as Partial<
    Record<ColumnId, boolean>
  >,
  width: {} as Partial<Record<ColumnId, Width>>,
};

export function fullName(row: Pick<UserRecord, 'firstName' | 'lastName'>) {
  return `${row.lastName} ${row.firstName}`.trim();
}

export function providerLabel(provider: AuthProvider, t: AppTranslator) {
  return provider === 'local' ? t('common.password') : PROVIDERS[provider];
}
