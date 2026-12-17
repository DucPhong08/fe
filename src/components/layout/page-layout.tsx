import type { ReactNode } from 'react';
import { brand } from '@/config/brand';
import { cn } from '@/lib/cn';
import { AppShell } from './app-shell';
import type { BreadcrumbItem, NavGroup } from './nav-types';

export interface PageLayoutProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  breadcrumbs?: readonly BreadcrumbItem[];
  pageTitle?: string;
  headerActions?: ReactNode;
  navItems?: readonly NavGroup[];
  brandName?: string;
  brandSubtitle?: string;
  containerClassName?: string;
  children: ReactNode;
}

export function PageLayout({
  title,
  description,
  actions,
  breadcrumbs,
  pageTitle,
  headerActions,
  navItems,
  brandName,
  brandSubtitle,
  containerClassName,
  children,
}: PageLayoutProps) {
  return (
    <AppShell
      hasOwnPageHeader
      breadcrumbs={breadcrumbs}
      pageTitle={pageTitle}
      headerActions={headerActions}
      navItems={navItems}
      brandName={brandName}
      brandSubtitle={brandSubtitle}
    >
      <title>{`${pageTitle ?? title} | ${brandName ?? brand.name}`}</title>
      <div className={cn('mx-auto max-w-6xl space-y-6', containerClassName)}>
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold tracking-tight text-balance text-foreground sm:text-[1.75rem]">
              {title}
            </h1>
            {description ? (
              <p className="mt-1.5 max-w-[68ch] text-sm text-pretty text-muted">
                {description}
              </p>
            ) : null}
          </div>
          {actions ? (
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {actions}
            </div>
          ) : null}
        </header>
        {children}
      </div>
    </AppShell>
  );
}
