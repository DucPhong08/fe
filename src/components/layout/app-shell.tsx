import type { ReactNode } from 'react';
import { AppShellStateProvider } from './app-shell-context';
import type { BreadcrumbItem, NavGroup } from './nav-types';
import { Sidebar } from './sidebar';
import { Topbar } from './topbar';

export interface AppShellProps {
  navItems?: readonly NavGroup[];
  brandName?: string;
  brandSubtitle?: string;
  breadcrumbs?: readonly BreadcrumbItem[];
  pageTitle?: string;
  hasOwnPageHeader?: boolean;
  headerActions?: ReactNode;
  children: ReactNode;
}

export function AppShell({
  navItems,
  brandName,
  brandSubtitle,
  breadcrumbs,
  pageTitle,
  hasOwnPageHeader = false,
  headerActions,
  children,
}: AppShellProps) {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <AppShellStateProvider>
        <Sidebar
          navItems={navItems}
          brandName={brandName}
          brandSubtitle={brandSubtitle}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar
            breadcrumbs={breadcrumbs}
            pageTitle={pageTitle}
            hasOwnPageHeader={hasOwnPageHeader}
            headerActions={headerActions}
          />
          <main id="main-content" className="min-w-0 flex-1 p-4 sm:p-6">
            {children}
          </main>
        </div>
      </AppShellStateProvider>
    </div>
  );
}
