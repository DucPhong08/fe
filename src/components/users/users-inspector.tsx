'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Activity, ChevronDown, RefreshCw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/toast';
import { frontendEnv } from '@/config/env';
import { ApiClientError, apiClient } from '@/lib/api-client';
import { cn } from '@/lib/cn';
import type { PageResult } from '@/types/api';
import type { AccountRow } from './users-data';

export interface UsersInspectorProps {
  compiledQueryUrl: string;
  syncUrl: boolean;
  pageResult: PageResult<AccountRow>;
  filters: Readonly<Record<string, string>>;
  search: string;
  sortField: string;
  sortOrder: 'asc' | 'desc';
  simLoading: boolean;
  simFetching: boolean;
  simError: string | null;
  onToggleSkeleton: () => void;
  onTriggerFetching: () => void;
  onToggleError: () => void;
}

export function UsersInspector({
  compiledQueryUrl,
  syncUrl,
  pageResult,
  filters,
  search,
  sortField,
  sortOrder,
  simLoading,
  simFetching,
  simError,
  onToggleSkeleton,
  onTriggerFetching,
  onToggleError,
}: UsersInspectorProps) {
  const { notify } = useToast();
  const panelId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [probeLoading, setProbeLoading] = useState(false);
  const [probeOutput, setProbeOutput] = useState<string>(
    'Nhấn "Kiểm tra /monitoring/health" để gọi trực tiếp tới Backend qua apiClient (hỗ trợ AbortController & bóc envelope).',
  );
  const probeAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      probeAbortRef.current?.abort();
    };
  }, []);

  const runLiveBackendProbe = async () => {
    if (!isOpen) return;
    probeAbortRef.current?.abort();
    const controller = new AbortController();
    probeAbortRef.current = controller;
    setProbeLoading(true);
    const t0 = performance.now();

    try {
      const data = await apiClient.get<Record<string, unknown>>(
        '/monitoring/health',
        {
          signal: controller.signal,
          timeoutMs: 3500,
          skipAuth: true,
          requestId: `fe-probe-${Date.now().toString(36)}`,
        },
      );
      const elapsed = Math.round(performance.now() - t0);
      setProbeOutput(
        JSON.stringify(
          {
            source: `${frontendEnv.apiBaseUrl}/monitoring/health`,
            latencyMs: elapsed,
            envelopeUnwrapped: data,
          },
          null,
          2,
        ),
      );
      notify({
        tone: 'success',
        title: 'Kết nối Backend thành công',
        description: `Phản hồi từ ${frontendEnv.apiBaseUrl} sau ${elapsed}ms.`,
      });
    } catch (err) {
      if (controller.signal.aborted) return;
      const elapsed = Math.round(performance.now() - t0);
      if (err instanceof ApiClientError) {
        setProbeOutput(
          JSON.stringify(
            {
              source: `${frontendEnv.apiBaseUrl}/monitoring/health`,
              latencyMs: elapsed,
              handledBy: 'ApiClientError (khi BE chưa chạy hoặc từ chối)',
              status: err.status,
              code: err.code,
              message: err.message,
            },
            null,
            2,
          ),
        );
      }
      notify({
        tone: 'info',
        title: 'Backend :3000 chưa phản hồi trực tiếp',
        description:
          'apiClient đã bắt lỗi kết nối an toàn và hiển thị cấu trúc ApiClientError.',
      });
    } finally {
      if (!controller.signal.aborted) {
        setProbeLoading(false);
      }
    }
  };

  const rawSqlPreview = (() => {
    const conds: string[] = [];
    const params: unknown[] = [];
    if (filters.role) {
      params.push(filters.role);
      conds.push(`"role" = $${params.length}`);
    }
    if (filters.status) {
      params.push(filters.status === 'active');
      conds.push(`"is_active" = $${params.length}`);
    }
    if (search.trim()) {
      params.push(`%${search.trim()}%`);
      conds.push(
        `("email" ILIKE $${params.length} ESCAPE '\\' OR "first_name" ILIKE $${params.length} ESCAPE '\\')`,
      );
    }
    conds.push('"deleted_at" IS NULL');
    const colMap: Record<string, string> = {
      createdAt: 'created_at',
      email: 'email',
      fullName: 'first_name',
      quota: 'quota',
    };
    const sortCol = colMap[sortField] ?? 'created_at';
    const dir = sortOrder.toUpperCase();
    params.push(pageResult.limit, (pageResult.page - 1) * pageResult.limit);
    const sql = `SELECT "id", "email", "first_name" AS "firstName", "role", "is_active" AS "isActive" FROM "public"."users" WHERE ${conds.join(' AND ')} ORDER BY "${sortCol}" ${dir}, "id" ASC LIMIT $${params.length - 1} OFFSET $${params.length}`;
    return JSON.stringify({ sql, params }, null, 2);
  })();

  return (
    <section
      aria-label="Công cụ kiểm tra hợp đồng API và trạng thái bảng"
      className="rounded-card border border-border bg-surface"
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors hover:bg-surface-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
      >
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-foreground">
              Công cụ kiểm tra hợp đồng API &amp; Trạng thái bảng
            </span>
            <Badge tone={syncUrl ? 'info' : 'neutral'}>
              {syncUrl ? 'Đồng bộ URL' : 'Phiên cục bộ'}
            </Badge>
          </div>
          <p className="truncate font-mono text-xs text-muted">
            {compiledQueryUrl}
          </p>
        </div>
        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 text-muted transition-transform duration-150 motion-reduce:transition-none',
            isOpen && 'rotate-180',
          )}
          aria-hidden="true"
        />
      </button>

      {isOpen ? (
        <div id={panelId} className="space-y-4 border-t border-border p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-3">
            <p className="text-xs font-medium text-muted">
              Mô phỏng trạng thái DataTable:
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant={simLoading ? 'secondary' : 'outline'}
                size="sm"
                onClick={onToggleSkeleton}
              >
                {simLoading ? 'Tắt Skeleton' : 'Skeleton'}
              </Button>
              <Button
                variant={simFetching ? 'secondary' : 'outline'}
                size="sm"
                icon={RefreshCw}
                onClick={onTriggerFetching}
              >
                Tải lại (isFetching)
              </Button>
              <Button
                variant={simError ? 'danger' : 'outline'}
                size="sm"
                onClick={onToggleError}
              >
                {simError ? 'Xóa lỗi' : 'Mô phỏng lỗi'}
              </Button>
            </div>
          </div>

          <Tabs
            variant="underline"
            ariaLabel="Chế độ xem hợp đồng Backend"
            items={[
              {
                value: 'sql',
                label: 'Query & Raw SQL',
                content: (
                  <pre className="overflow-x-auto rounded-xl border border-border bg-background p-3 font-mono text-xs text-foreground">
                    {`GET ${compiledQueryUrl}\n\n${rawSqlPreview}`}
                  </pre>
                ),
              },
              {
                value: 'envelope',
                label: 'Envelope chuẩn',
                content: (
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div>
                      <p className="mb-1.5 text-xs font-medium text-muted">
                        TransformInterceptor (200 OK):
                      </p>
                      <pre className="max-h-48 overflow-auto rounded-xl border border-border bg-background p-3 font-mono text-xs text-foreground">
                        {JSON.stringify(
                          {
                            success: true,
                            data: {
                              total: pageResult.total,
                              page: pageResult.page,
                              limit: pageResult.limit,
                              totalPages: pageResult.totalPages,
                              sampleRow: pageResult.data[0] ?? null,
                            },
                          },
                          null,
                          2,
                        )}
                      </pre>
                    </div>
                    <div>
                      <p className="mb-1.5 text-xs font-medium text-muted">
                        AppExceptionFilter (409 EMAIL_TAKEN):
                      </p>
                      <pre className="max-h-48 overflow-auto rounded-xl border border-border bg-background p-3 font-mono text-xs text-foreground">
                        {JSON.stringify(
                          {
                            success: false,
                            requestId: 'req-7f9a2c10',
                            error: {
                              code: 'EMAIL_TAKEN',
                              message: 'Email đã được sử dụng',
                              details: [
                                {
                                  field: 'email',
                                  code: 'EMAIL_TAKEN',
                                  message: 'Email đã được sử dụng',
                                },
                              ],
                            },
                          },
                          null,
                          2,
                        )}
                      </pre>
                    </div>
                  </div>
                ),
              },
              {
                value: 'probe',
                label: 'Kiểm tra /monitoring/health',
                content: (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs text-muted">
                        Thực thi request thật qua{' '}
                        <code className="font-mono text-foreground">
                          apiClient.get(&apos;/monitoring/health&apos;)
                        </code>
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        icon={Activity}
                        isLoading={probeLoading}
                        onClick={() => void runLiveBackendProbe()}
                      >
                        Kiểm tra /monitoring/health
                      </Button>
                    </div>
                    <pre className="max-h-48 overflow-auto rounded-xl border border-border bg-background p-3 font-mono text-xs text-foreground">
                      {probeOutput}
                    </pre>
                  </div>
                ),
              },
            ]}
          />
        </div>
      ) : null}
    </section>
  );
}
