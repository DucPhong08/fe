import { queryOptions } from '@tanstack/react-query';
import { createResourceApi } from '@/lib/api-client';
import { sessionApi } from '@/lib/session';
import type { BaseQueryParams } from '@/types/api';
import { USER_FIELDS } from './users.constants';
import type {
  AccountChange,
  AccountRow,
  CreateUserDto,
  UpdateUserDto,
  UsersSummary,
} from './users.types';

export const usersKey = ['users'] as const;

export const usersApi = {
  ...createResourceApi<AccountRow, CreateUserDto, UpdateUserDto>(
    'users',
    sessionApi,
  ),
  summary: (signal: AbortSignal) =>
    sessionApi.get<UsersSummary>('/users/summary', { signal }),
};

export const usersPageQuery = (params: BaseQueryParams) =>
  queryOptions({
    queryKey: [...usersKey, 'page', params],
    queryFn: ({ signal }) => usersApi.getPage(params, signal),
  });

export const summaryQuery = queryOptions({
  queryKey: [...usersKey, 'summary'],
  queryFn: ({ signal }) => usersApi.summary(signal),
});

export const recentUsersQuery = queryOptions({
  queryKey: [...usersKey, 'recent'],
  queryFn: ({ signal }) =>
    usersApi.getMany(
      { fields: USER_FIELDS, limit: 5, sort: '-createdAt' },
      signal,
    ),
});

export async function changeAccounts({ ids, action }: AccountChange) {
  const [id] = ids;
  if (action === 'delete') {
    if (ids.length > 1) return usersApi.deleteMany(ids);
    await usersApi.deleteById(id);
    return { count: 1 };
  }

  const data = { isActive: action === 'activate' };
  if (ids.length > 1) return usersApi.updateMany(ids, data);
  await usersApi.updateById(id, data);
  return { count: 1 };
}
