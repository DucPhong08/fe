import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <main
      id="main-content"
      className="flex min-h-[75vh] items-center justify-center p-4"
    >
      <section className="w-full max-w-md rounded-card border border-border bg-surface p-6 text-center">
        <p className="font-mono text-xs font-medium text-muted">404</p>
        <h1 className="mt-1 text-lg font-semibold text-foreground">
          Không tìm thấy trang yêu cầu
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          Đường dẫn không tồn tại hoặc tài nguyên đã được chuyển sang vị trí
          khác.
        </p>
        <div className="mt-5 flex justify-center">
          <Link
            href="/"
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-control border border-border-strong bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-button-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            Về trang chính
          </Link>
        </div>
      </section>
    </main>
  );
}
