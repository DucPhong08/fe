'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function GlobalRouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main
      id="main-content"
      className="flex min-h-[75vh] items-center justify-center p-4"
    >
      <section
        role="alert"
        className="w-full max-w-md rounded-card border border-border bg-surface p-6 text-center"
      >
        <h1 className="text-base font-semibold text-[color:var(--error-text)]">
          Đã xảy ra lỗi khi hiển thị trang
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          {error.message || 'Vui lòng thử tải lại để tiếp tục thao tác.'}
        </p>
        {error.digest ? (
          <p className="mt-2 font-mono text-xs text-muted">
            Mã truy vết: {error.digest}
          </p>
        ) : null}
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Button variant="outline" icon={RotateCw} onClick={reset}>
            Thử lại
          </Button>
          <Link
            href="/"
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-control border border-border-strong bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-button-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Về tổng quan</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
