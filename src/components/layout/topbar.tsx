'use client';

import type { ReactNode } from 'react';
import { Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useAppShellState } from './app-shell-context';
import { Breadcrumbs, type BreadcrumbItem } from './breadcrumbs';
import { ThemeControls } from './theme-controls';

export interface TopbarProps {
  breadcrumbs?: readonly BreadcrumbItem[];
  pageTitle?: string;
  hasOwnPageHeader?: boolean;
  headerActions?: ReactNode;
}

export function Topbar({
  breadcrumbs,
  pageTitle,
  hasOwnPageHeader = false,
  headerActions,
}: TopbarProps) {
  const { isCollapsed, toggleCollapse, openMobile } = useAppShellState();

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-4 sm:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={openMobile}
          aria-label="Mở menu điều hướng"
          className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-muted transition-colors hover:bg-foreground/5 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-focus lg:hidden"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={toggleCollapse}
          aria-label={isCollapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
          aria-expanded={!isCollapsed}
          className="hidden h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-muted transition-colors hover:bg-foreground/5 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-focus lg:inline-flex"
        >
          {isCollapsed ? (
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          {breadcrumbs?.length ? (
            <Breadcrumbs items={breadcrumbs} />
          ) : pageTitle ? (
            hasOwnPageHeader ? (
              <p className="truncate text-sm font-medium text-muted">
                {pageTitle}
              </p>
            ) : (
              <h1 className="truncate text-base font-semibold text-foreground">
                {pageTitle}
              </h1>
            )
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {headerActions}
        <ThemeControls />
      </div>
    </header>
  );
}
