import type { AppTranslator } from '@/i18n/config';
import { ApiClientError } from './api-client';

export function isUnauthorized(error: unknown): boolean {
  return error instanceof ApiClientError && error.status === 401;
}

export function errorMessage(error: unknown, t: AppTranslator) {
  if (!(error instanceof ApiClientError)) return t('common.unexpected');
  switch (error.code) {
    case 'REQUEST_TIMEOUT':
      return t('common.timeout');
    case 'REQUEST_ABORTED':
      return t('common.aborted');
    case 'NETWORK_ERROR':
      return t('common.network');
    case 'API_UNAVAILABLE':
      return t('common.apiUnavailable');
    case 'error-invalid-credentials':
      return t('auth.incorrect');
    case 'QUERY_OPERATOR_NOT_ALLOWED':
      return t('validation.invalidFilter');
    case 'QUERY_SORT_NOT_ALLOWED':
      return t('validation.invalidSort');
  }
  if (error.status === 429) return t('common.rateLimit');
  if (error.status === 403) return t('common.forbidden');
  if (error.status === 404) return t('common.unavailable');
  return error.details?.[0]?.message || error.message;
}
