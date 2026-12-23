import { WINDOW_EVENTS } from '@/config/storage-keys';
import { createApiClient } from './api-client';

export const sessionApi = createApiClient({ baseUrl: '/api' });
sessionApi.setAuthHooks({
  onRefreshToken: () =>
    sessionApi.post<true>('/auth/refresh', undefined, { skipAuth: true }),
  onUnauthorized: () =>
    window.dispatchEvent(new Event(WINDOW_EVENTS.sessionExpired)),
});
