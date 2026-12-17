import type { BaseRecord } from '@/types/api';
import type { USER_FIELDS } from './users.constants';

export const USER_ROLES = ['admin', 'user'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const AUTH_PROVIDERS = [
  'local',
  'google',
  'facebook',
  'github',
] as const;
export type AuthProvider = (typeof AUTH_PROVIDERS)[number];

export interface UserRecord extends BaseRecord {
  email: string;
  firstName: string;
  lastName: string;
  avatar?: string | null;
  role: UserRole;
  provider: AuthProvider;
  isActive: boolean;
  failedLoginAttempts: number;
  lockedUntil?: string | null;
}

export interface CreateUserDto {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  avatar?: string;
}

export type UpdateUserDto = Partial<Omit<CreateUserDto, 'avatar'>> & {
  avatar?: string | null;
  isActive?: boolean;
};

export interface UpdateProfileDto {
  firstName?: string;
  lastName?: string;
  avatar?: string | null;
}

export interface UsersSummary {
  total: number;
  active: number;
  admins: number;
}

export type AccountRow = Required<
  Omit<Pick<UserRecord, (typeof USER_FIELDS)[number]>, 'avatar'>
> & { avatar?: string | null };
export type AccountChange = {
  ids: string[];
  action: 'activate' | 'deactivate' | 'delete';
  name?: string;
};
