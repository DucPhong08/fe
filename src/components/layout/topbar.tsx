'use client';
import { useTranslations } from 'next-intl';
import { LanguageSwitch } from './language-switch';

import { useCallback, useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/providers/session-provider';
import { Button } from '@/components/ui/button';
import {
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
} from 'lucide-react';
import { useAppShellState } from './app-shell-context';
import { Breadcrumbs, type BreadcrumbItem } from './breadcrumbs';
import { ThemeControls } from './theme-controls';
import { UserAvatar } from '@/components/ui/user-avatar';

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
  const t = useTranslations();

  const { isCollapsed, toggleCollapse, isMobileOpen, openMobile } =
    useAppShellState();

  const { user, logout, signingOut } = useSession();
  const router = useRouter();

  const search = useCallback(() => {
    const input = document.querySelector<HTMLInputElement>(
      '#user-list input[type=search]',
    );
    if (input) input.focus();
    else router.push('/users#search');
  }, [router]);

  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        (!e.metaKey && !e.ctrlKey) ||
        e.key.toLowerCase() !== 'k' ||
        document.querySelector('[aria-modal=true]')
      )
        return;
      e.preventDefault();
      search();
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, [search]);

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-1 border-b border-border bg-surface px-2 sm:gap-3 sm:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-0.5 sm:gap-3">
        <button
          type="button"
          onClick={openMobile}
          aria-label={t('common.openNav')}
          aria-expanded={isMobileOpen}
          aria-controls={isMobileOpen ? 'mobile-nav' : undefined}
          className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-muted transition-colors hover:bg-foreground/5 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={toggleCollapse}
          aria-label={
            isCollapsed
              ? t('common.expandSidebar')
              : t('common.collapseSidebar')
          }
          aria-expanded={!isCollapsed}
          className="hidden h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-muted transition-colors hover:bg-foreground/5 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring lg:inline-flex"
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
        <button
          type="button"
          onClick={search}
          aria-keyshortcuts="Control+k Meta+k"
          className="hidden min-h-11 items-center gap-2 rounded-control border border-border px-3 py-1.5 text-sm text-muted hover:bg-background focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring md:flex"
        >
          <Search aria-hidden className="size-4" />
          {t('common.findUsers')}{' '}
          <kbd className="ml-3 rounded border border-border bg-background px-1 text-xs">
            Ctrl K
          </kbd>
        </button>
        {headerActions}
        <LanguageSwitch />
        <ThemeControls />
        <div className="hidden items-center gap-2.5 border-l border-border pl-3 md:flex">
          <UserAvatar
            src={user.avatar}
            firstName={user.firstName}
            lastName={user.lastName}
            size="sm"
          />
          <span className="hidden max-w-40 truncate text-sm font-medium text-foreground xl:block">
            {`${user.lastName} ${user.firstName}`.trim()}
          </span>
        </div>
        <Button
          icon={LogOut}
          aria-label={t('auth.signOut')}
          title={t('auth.signOut')}
          variant="ghost"
          onClick={logout}
          isLoading={signingOut}
        />
      </div>
    </header>
  );
}
