export interface BaseRecord {
  id: string;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
}

export interface ApiSuccessEnvelope<T> {
  success: true;
  data: T;
  statusCode?: number;
  message?: string;
  meta?: Record<string, unknown>;
  timestamp?: string;
}

export interface ApiErrorDetail {
  field?: string;
  code: string;
  message: string;
}

export interface ApiErrorPayload {
  code: string;
  message: string;
  details?: ApiErrorDetail[];
}

export interface ApiErrorEnvelope {
  success: false;
  requestId?: string;
  error: ApiErrorPayload;
}

export type ApiEnvelope<T> = ApiSuccessEnvelope<T> | ApiErrorEnvelope;

export interface PageResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface BulkResult {
  count: number;
}

export type SortOrder = 'asc' | 'desc';

export const FILTER_OPS = [
  'eq',
  'ne',
  'gt',
  'gte',
  'lt',
  'lte',
  'in',
  'nin',
  'like',
  'ilike',
  'between',
  'null',
  'isNull',
] as const;

export type FilterOp = (typeof FILTER_OPS)[number];

export type ScalarValue = string | number | boolean | null;

export type FieldFilterInput =
  | ScalarValue
  | readonly ScalarValue[]
  | Partial<Record<FilterOp, ScalarValue | readonly ScalarValue[]>>;

export interface BaseQueryParams {
  page?: number;
  limit?: number;
  /** Chuỗi chuẩn BE (ví dụ "-createdAt,email") hoặc map { createdAt: 'desc' }. */
  sort?: string | Record<string, SortOrder | undefined>;
  /** Từ khóa tìm kiếm gửi sang tham số `q` của BE QueryParser. */
  q?: string;
  /** Bí danh tiện dụng của `q`. */
  search?: string;
  fields?: readonly string[];
  withTotal?: boolean;
  withDeleted?: boolean;
  filter?: Record<string, FieldFilterInput | undefined>;
}
