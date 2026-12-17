'use client';
import { useTranslations } from 'next-intl';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  Database,
  Folder,
  Home,
  Layers,
  Settings,
  Shield,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { brand } from '@/config/brand';
import { useDialogFocus } from '@/hooks/use-dialog-focus';
import { cn } from '@/lib/cn';
import { useAppShellState } from './app-shell-context';
import { type NavGroup, type NavIconName } from './nav-types';

const NAV_ICON_MAP: Record<NavIconName, LucideIcon> = {
  home: Home,
  users: Users,
  components: Layers,
  settings: Settings,
  database: Database,
  activity: Activity,
  shield: Shield,
  folder: Folder,
};

export interface SidebarProps {
  navItems?: readonly NavGroup[];
  brandName?: string;
  brandSubtitle?: string;
}

function SidebarContent({
  navItems,
  brandName,
  brandSubtitle,
  collapsed,
  onNavigate,
}: {
  navItems: readonly NavGroup[];
  brandName: string;
  brandSubtitle: string;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const t = useTranslations();

  const pathname = usePathname();

  return (
    <>
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-border px-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-primary text-primary-foreground">
          <brand.Logo className="h-6 w-6" aria-hidden="true" />
        </div>
        <div
          aria-hidden={collapsed || undefined}
          className={cn(
            'min-w-0 whitespace-nowrap transition-opacity duration-150 motion-reduce:transition-none',
            collapsed && 'opacity-0',
          )}
        >
          <p className="truncate text-base font-bold tracking-tight text-foreground">
            {brandName}
          </p>
          <p className="truncate text-xs text-muted">{brandSubtitle}</p>
        </div>
      </div>

      <nav
        aria-label={t('common.navigation')}
        className="flex-1 overflow-y-auto px-3 py-5 [scrollbar-width:none]"
      >
        {navItems.map((group, groupIdx) => (
          <div key={group.label ?? groupIdx} className="mt-6 first:mt-0">
            {group.label ? (
              <div className="relative flex h-8 items-center px-3">
                <span
                  aria-hidden={collapsed || undefined}
                  className={cn(
                    'whitespace-nowrap text-[11px] font-semibold uppercase tracking-widest text-muted transition-opacity duration-150 motion-reduce:transition-none',
                    collapsed && 'opacity-0',
                  )}
                >
                  {group.label}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute left-3 h-px w-4 bg-border-strong transition-opacity duration-150 motion-reduce:transition-none',
                    collapsed ? 'opacity-100' : 'opacity-0',
                  )}
                />
              </div>
            ) : null}

            <div className="flex flex-col gap-1">
              {group.items.map((item) => {
                const isActive =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);
                const Icon = item.icon ? NAV_ICON_MAP[item.icon] : Folder;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={isActive ? 'page' : undefined}
                    aria-label={collapsed ? item.label : undefined}
                    title={collapsed ? item.label : undefined}
                    className={cn(
                      'relative flex min-h-11 w-full items-center gap-2.5 whitespace-nowrap rounded-control px-3 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring lg:min-h-0 lg:h-[var(--density-control-h,2.5rem)]',
                      isActive
                        ? 'bg-primary-light font-semibold text-primary'
                        : 'font-medium text-muted hover:bg-item-hover hover:text-foreground',
                    )}
                  >
                    <Icon
                      className="h-[1.125rem] w-[1.125rem] shrink-0"
                      aria-hidden="true"
                    />
                    <span
                      aria-hidden={collapsed || undefined}
                      className={cn(
                        'min-w-0 flex-1 truncate transition-opacity duration-150 motion-reduce:transition-none',
                        collapsed && 'opacity-0',
                      )}
                    >
                      {item.label}
                    </span>
                    {item.badge !== undefined ? (
                      <>
                        <span
                          aria-hidden={collapsed || undefined}
                          className={cn(
                            'ml-auto shrink-0 text-xs tabular-nums text-muted transition-opacity duration-150 motion-reduce:transition-none',
                            isActive && 'text-foreground',
                            collapsed && 'opacity-0',
                          )}
                        >
                          {item.badge}
                        </span>
                        {item.isActionable ? (
                          <span
                            aria-hidden="true"
                            className={cn(
                              'absolute left-6 top-2 h-1.5 w-1.5 rounded-full bg-foreground/50 transition-opacity duration-150 motion-reduce:transition-none',
                              !collapsed && 'opacity-0',
                            )}
                          />
                        ) : null}
                      </>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </>
  );
}

export function Sidebar({
  navItems,
  brandName = brand.name,
  brandSubtitle,
}: SidebarProps) {
  const t = useTranslations();

  const defaultGroups: readonly NavGroup[] = [
    {
      label: t('common.manage'),
      items: [
        { label: t('common.overview'), href: '/', icon: 'home' },
        { label: t('common.users'), href: '/users', icon: 'users' },
      ],
    },
    {
      label: t('common.appearance'),
      items: [
        ...(process.env.NODE_ENV !== 'production'
          ? [
              {
                label: t('common.library'),
                href: '/components',
                icon: 'components' as const,
              },
            ]
          : []),
        { label: t('common.settings'), href: '/settings', icon: 'settings' },
      ],
    },
  ];

  const { isCollapsed, isMobileOpen, closeMobile } = useAppShellState();

  const mobileNav = useRef<HTMLElement>(null);
  useDialogFocus({
    open: isMobileOpen,
    mounted: true,
    containerRef: mobileNav,
  });
  useEffect(() => {
    if (!isMobileOpen || typeof window === 'undefined' || !window.matchMedia) {
      return;
    }
    const media = window.matchMedia('(min-width: 1024px)');
    if (media.matches) {
      closeMobile();
      return;
    }
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) closeMobile();
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [isMobileOpen, closeMobile]);

  return (
    <>
      <aside
        className={cn(
          'sticky top-0 hidden h-dvh shrink-0 flex-col overflow-hidden border-r border-border bg-surface transition-[width] duration-200 ease-out motion-reduce:transition-none lg:flex',
          isCollapsed ? 'w-[4.25rem]' : 'w-56 xl:w-60',
        )}
      >
        <SidebarContent
          navItems={navItems ?? defaultGroups}
          brandName={brandName}
          brandSubtitle={brandSubtitle ?? t('common.workspace')}
          collapsed={isCollapsed}
        />
      </aside>

      {isMobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/40"
            aria-hidden="true"
            onClick={closeMobile}
          />
          <aside
            ref={mobileNav}
            id="mobile-nav"
            role="dialog"
            aria-modal="true"
            aria-label={t('common.mobileNav')}
            className="relative z-10 flex h-full w-72 max-w-[calc(100vw-3.5rem)] flex-col bg-surface shadow-modal dark:border-r dark:border-border"
          >
            <button
              type="button"
              onClick={closeMobile}
              aria-label={t('common.closeNav')}
              className="absolute right-2.5 top-2.5 z-10 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-control text-muted transition-colors hover:bg-foreground/5 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <SidebarContent
              navItems={navItems ?? defaultGroups}
              brandName={brandName}
              brandSubtitle={brandSubtitle ?? t('common.workspace')}
              collapsed={false}
              onNavigate={closeMobile}
            />
          </aside>
        </div>
      ) : null}
    </>
  );
}
