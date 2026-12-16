import { createApiClient } from './api-client';

export const sessionApi = createApiClient({ baseUrl: '/api' });
sessionApi.setAuthHooks({
  onRefreshToken: () =>
    sessionApi.post<true>('/auth/refresh', undefined, { skipAuth: true }),
  onUnauthorized: () => window.dispatchEvent(new Event('session-expired')),
});
