import { useTranslations } from 'next-intl';
import {
  CardSkeleton,
  Skeleton,
  TableSkeleton,
} from '@/components/ui/skeleton';

export default function RootLoading() {
  const t = useTranslations();

  return (
    <div
      role="status"
      aria-label={t('common.loadingPage')}
      className="flex min-h-screen bg-background"
    >
      <aside
        className="hidden w-64 shrink-0 flex-col bg-surface lg:flex"
        aria-hidden="true"
      >
        <div className="flex h-16 items-center gap-3 border-b border-border px-4">
          <Skeleton className="h-8 w-8 rounded-xl" />
          <div className="space-y-1.5">
            <Skeleton className="h-3.5 w-20 rounded-full" />
            <Skeleton className="h-2.5 w-28 rounded-full" />
          </div>
        </div>
        <div className="space-y-2 p-3">
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-10 w-full rounded-xl" />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-16 items-center justify-between border-b border-border bg-surface px-4 sm:px-6">
          <Skeleton className="h-4 w-36 rounded-full" />
          <Skeleton className="h-10 w-10 rounded-control" />
        </div>
        <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6">
          <div className="space-y-2">
            <Skeleton className="h-6 w-56 rounded-full" />
            <Skeleton className="h-4 w-80 max-w-full rounded-full" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <CardSkeleton lines={2} hasHeader={false} />
            <CardSkeleton lines={2} hasHeader={false} />
            <CardSkeleton lines={2} hasHeader={false} />
            <CardSkeleton lines={2} hasHeader={false} />
          </div>
          <TableSkeleton columns={5} rows={5} />
        </div>
      </div>
    </div>
  );
}
