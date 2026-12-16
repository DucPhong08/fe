import type { ReactNode } from 'react';
import { brand } from '@/config/brand';
import { cn } from '@/lib/cn';
import { AppShell } from './app-shell';
import type { BreadcrumbItem, NavGroup } from './nav-types';
import { PageHeader } from './page-header';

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
        <PageHeader title={title} description={description} actions={actions} />
        {children}
      </div>
    </AppShell>
  );
}
