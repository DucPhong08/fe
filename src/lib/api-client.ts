import { frontendEnv } from '@/config/env';
import {
  FILTER_OPS,
  type ApiEnvelope,
  type ApiErrorDetail,
  type BaseQueryParams,
  type BulkResult,
  type FieldFilterInput,
  type PageResult,
  type ScalarValue,
} from '@/types/api';

const FILTER_OP_SET = new Set<string>(FILTER_OPS);

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: ApiErrorDetail[];
  readonly requestId?: string;

  constructor(params: {
    status: number;
    code: string;
    message: string;
    details?: ApiErrorDetail[];
    requestId?: string;
  }) {
    super(params.message);
    this.name = 'ApiClientError';
    this.status = params.status;
    this.code = params.code;
    this.details = params.details;
    this.requestId = params.requestId;
  }
}

function serializeFilterVal(val: ScalarValue | readonly ScalarValue[]): string {
  if (Array.isArray(val)) {
    return val
      .filter((item) => item !== undefined)
      .map((item) => (item === null ? 'null' : String(item)))
      .join(',');
  }
  return val === null ? 'null' : String(val);
}

function appendFieldFilter(
  sp: URLSearchParams,
  field: string,
  input: FieldFilterInput | undefined,
): void {
  if (input === undefined) return;
  if (input === null) {
    sp.set(`filter[${field}][null]`, 'true');
    return;
  }
  if (
    typeof input === 'string' ||
    typeof input === 'number' ||
    typeof input === 'boolean'
  ) {
    const text = String(input).trim();
    if (text) sp.set(`filter[${field}]`, text);
    return;
  }
  if (Array.isArray(input)) {
    if (input.length > 0) {
      sp.set(`filter[${field}][in]`, serializeFilterVal(input));
    }
    return;
  }
  for (const [name, opVal] of Object.entries(input)) {
    if (opVal === undefined) continue;
    if (!FILTER_OP_SET.has(name)) {
      throw new ApiClientError({
        status: 400,
        code: 'QUERY_OPERATOR_NOT_ALLOWED',
        message: `Invalid filter operator "${name}" for field "${field}".`,
      });
    }
    if (Array.isArray(opVal) && opVal.length === 0) continue;
    const op = name === 'isNull' ? 'null' : name;
    const key = op === 'eq' ? `filter[${field}]` : `filter[${field}][${op}]`;
    sp.set(key, serializeFilterVal(opVal));
  }
}

export function serializeSortParam(
  sort: BaseQueryParams['sort'],
): string | undefined {
  if (!sort) return undefined;
  if (typeof sort === 'string') return sort.trim() || undefined;
  const tokens: string[] = [];
  for (const [field, dir] of Object.entries(sort)) {
    if (dir === undefined) continue;
    if (dir !== 'asc' && dir !== 'desc') {
      throw new ApiClientError({
        status: 400,
        code: 'QUERY_SORT_NOT_ALLOWED',
        message: `Invalid sort order for field "${field}".`,
      });
    }
    tokens.push(dir === 'desc' ? `-${field}` : field);
  }
  return tokens.length > 0 ? tokens.join(',') : undefined;
}

export function queryString(params?: BaseQueryParams): string {
  if (!params) return '';
  const sp = new URLSearchParams();

  if (params.page !== undefined) sp.set('page', String(params.page));
  if (params.limit !== undefined) sp.set('limit', String(params.limit));

  const sortText = serializeSortParam(params.sort);
  if (sortText) sp.set('sort', sortText);

  const keyword = (params.q ?? params.search)?.trim();
  if (keyword) sp.set('q', keyword);

  if (params.fields?.length) {
    sp.set('fields', params.fields.join(','));
  }
  if (params.withTotal !== undefined) {
    sp.set('withTotal', String(params.withTotal));
  }
  if (params.withDeleted) {
    sp.set('withDeleted', 'true');
  }
  if (params.filter) {
    for (const [field, value] of Object.entries(params.filter)) {
      appendFieldFilter(sp, field, value);
    }
  }

  const qs = sp.toString();
  return qs ? `?${qs}` : '';
}

export interface ApiAuthHooks {
  getAccessToken?: () => string | null | Promise<string | null>;
  /** true khi máy chủ đã thay cookie HttpOnly. */
  onRefreshToken?: () => Promise<string | true | null>;
  onUnauthorized?: () => void;
}

export interface ApiClientOptions {
  baseUrl?: string;
  timeoutMs?: number;
  defaultHeaders?: Record<string, string>;
  auth?: ApiAuthHooks;
  fetchImpl?: typeof fetch;
}

export interface RequestConfig extends Omit<RequestInit, 'body'> {
  query?: BaseQueryParams;
  body?: unknown;
  timeoutMs?: number;
  skipAuth?: boolean;
  requestId?: string;
}

function scopedSignal(
  externalSignal: AbortSignal | null | undefined,
  timeoutMs: number,
): { signal: AbortSignal; cleanup: () => void; didTimeout: () => boolean } {
  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => controller.abort(externalSignal?.reason);
  if (externalSignal) {
    if (externalSignal.aborted) controller.abort(externalSignal.reason);
    else externalSignal.addEventListener('abort', onExternalAbort);
  }

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort(new Error('REQUEST_TIMEOUT'));
  }, timeoutMs);

  return {
    signal: controller.signal,
    didTimeout: () => timedOut,
    cleanup: () => {
      clearTimeout(timer);
      externalSignal?.removeEventListener('abort', onExternalAbort);
    },
  };
}

function isApiEnvelope<T>(payload: unknown): payload is ApiEnvelope<T> {
  return (
    typeof payload === 'object' &&
    payload !== null &&
    'success' in payload &&
    typeof (payload as { success: unknown }).success === 'boolean'
  );
}

export function createApiClient(options: ApiClientOptions = {}) {
  const baseUrl = (options.baseUrl ?? frontendEnv.apiBaseUrl).replace(
    /\/+$/,
    '',
  );
  const defaultTimeout = options.timeoutMs ?? frontendEnv.apiTimeoutMs;
  const fetchFn = options.fetchImpl ?? fetch;
  let authHooks: ApiAuthHooks | undefined = options.auth;
  let refreshInFlight: Promise<string | true | null> | null = null;

  const refreshSingleFlight = async (): Promise<string | true | null> => {
    if (!authHooks?.onRefreshToken) return null;
    if (!refreshInFlight) {
      refreshInFlight = authHooks
        .onRefreshToken()
        .catch(() => null)
        .finally(() => {
          refreshInFlight = null;
        });
    }
    return refreshInFlight;
  };

  async function request<T>(
    path: string,
    cfg: RequestConfig = {},
    isRetry = false,
    retryAccessToken?: string,
  ): Promise<T> {
    const {
      query,
      body: rawBody,
      timeoutMs,
      skipAuth,
      requestId,
      headers: customHeaders,
      signal: externalSignal,
      ...fetchInit
    } = cfg;

    const normalizedPath = path.startsWith('http')
      ? path
      : `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
    const url = `${normalizedPath}${queryString(query)}`;

    const headers = new Headers(options.defaultHeaders);
    if (customHeaders) {
      new Headers(customHeaders).forEach((val, key) => headers.set(key, val));
    }
    if (requestId) headers.set('X-Request-Id', requestId);

    if (!skipAuth) {
      const token =
        retryAccessToken ?? (await authHooks?.getAccessToken?.()) ?? null;
      if (token) headers.set('Authorization', `Bearer ${token}`);
    }

    let serializedBody: BodyInit | undefined;

    if (rawBody !== undefined) {
      if (
        (typeof FormData !== 'undefined' && rawBody instanceof FormData) ||
        (typeof Blob !== 'undefined' && rawBody instanceof Blob) ||
        typeof rawBody === 'string'
      ) {
        serializedBody = rawBody;
      } else {
        if (!headers.has('Content-Type')) {
          headers.set('Content-Type', 'application/json');
        }
        serializedBody = JSON.stringify(rawBody);
      }
    }

    const { signal, cleanup, didTimeout } = scopedSignal(
      externalSignal,
      timeoutMs ?? defaultTimeout,
    );

    let res: Response;
    try {
      res = await fetchFn(url, {
        ...fetchInit,
        headers,
        body: serializedBody,
        signal,
      });
    } catch (err) {
      cleanup();
      if (didTimeout()) {
        throw new ApiClientError({
          status: 408,
          code: 'REQUEST_TIMEOUT',
          message: 'Request timed out',
        });
      }
      if (externalSignal?.aborted) {
        throw new ApiClientError({
          status: 499,
          code: 'REQUEST_ABORTED',
          message: 'Request aborted',
        });
      }
      throw new ApiClientError({
        status: 0,
        code: 'NETWORK_ERROR',
        message: err instanceof Error ? err.message : 'Network error',
      });
    }
    cleanup();

    if (res.status === 401 && !skipAuth) {
      const refreshed = !isRetry && (await refreshSingleFlight());
      if (refreshed) {
        await res.arrayBuffer();
        return request<T>(
          path,
          cfg,
          true,
          refreshed === true ? undefined : refreshed,
        );
      }
      authHooks?.onUnauthorized?.();
    }

    if (res.status === 204) return undefined as T;

    const headerRequestId = res.headers.get('x-request-id') ?? undefined;
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      if (!res.ok) {
        throw new ApiClientError({
          status: res.status,
          code: 'HTTP_ERROR',
          message: `HTTP ${res.status}`,
          requestId: headerRequestId,
        });
      }
      return (await res.blob()) as unknown as T;
    }

    const payload = (await res.json()) as unknown;
    if (isApiEnvelope<T>(payload)) {
      if (!payload.success) {
        throw new ApiClientError({
          status: res.status || 400,
          code: payload.error.code,
          message: payload.error.message,
          details: payload.error.details,
          requestId: payload.requestId ?? headerRequestId,
        });
      }
      return payload.data;
    }

    if (!res.ok) {
      throw new ApiClientError({
        status: res.status,
        code: 'HTTP_ERROR',
        message: `HTTP ${res.status}`,
        requestId: headerRequestId,
      });
    }
    return payload as T;
  }

  return {
    baseUrl,
    setAuthHooks(hooks: ApiAuthHooks) {
      authHooks = hooks;
    },
    request,
    get<T>(path: string, cfg?: Omit<RequestConfig, 'method' | 'body'>) {
      return request<T>(path, { ...cfg, method: 'GET' });
    },
    post<T>(
      path: string,
      body?: unknown,
      cfg?: Omit<RequestConfig, 'method' | 'body'>,
    ) {
      return request<T>(path, { ...cfg, method: 'POST', body });
    },
    put<T>(
      path: string,
      body?: unknown,
      cfg?: Omit<RequestConfig, 'method' | 'body'>,
    ) {
      return request<T>(path, { ...cfg, method: 'PUT', body });
    },
    patch<T>(
      path: string,
      body?: unknown,
      cfg?: Omit<RequestConfig, 'method' | 'body'>,
    ) {
      return request<T>(path, { ...cfg, method: 'PATCH', body });
    },
    delete<T = void>(path: string, cfg?: Omit<RequestConfig, 'method'>) {
      return request<T>(path, { ...cfg, method: 'DELETE' });
    },
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;

export const apiClient = createApiClient();

export function createResourceApi<
  E,
  CreateDto extends object = Partial<E>,
  UpdateDto extends object = Partial<E>,
>(resourcePath: string, client: ApiClient = apiClient) {
  const prefix = resourcePath.startsWith('/')
    ? resourcePath
    : `/${resourcePath}`;

  return {
    getPage(query?: BaseQueryParams, signal?: AbortSignal) {
      return client.get<PageResult<E>>(prefix, { query, signal });
    },
    getMany(query?: BaseQueryParams, signal?: AbortSignal) {
      return client.get<E[]>(`${prefix}/many`, { query, signal });
    },
    getById(id: string, query?: Pick<BaseQueryParams, 'withDeleted'>) {
      return client.get<E>(`${prefix}/${encodeURIComponent(id)}`, { query });
    },
    create(dto: CreateDto) {
      return client.post<E>(prefix, dto);
    },
    updateById(id: string, dto: UpdateDto) {
      return client.put<E>(`${prefix}/${encodeURIComponent(id)}`, dto);
    },
    updateMany(ids: string[], data: UpdateDto) {
      return client.put<BulkResult>(`${prefix}/bulk`, { ids, data });
    },
    deleteById(id: string) {
      return client.delete<void>(`${prefix}/${encodeURIComponent(id)}`);
    },
    deleteMany(ids: string[]) {
      return client.delete<BulkResult>(`${prefix}/bulk`, { body: { ids } });
    },
    restore(id: string) {
      return client.post<E>(`${prefix}/${encodeURIComponent(id)}/restore`);
    },
    exportUrl(query?: BaseQueryParams) {
      return `${client.baseUrl}${prefix}/export.xlsx${queryString(query)}`;
    },
  };
}
