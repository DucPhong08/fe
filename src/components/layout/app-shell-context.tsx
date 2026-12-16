'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useOverlayLayer } from '@/hooks/use-overlay-layer';

interface AppShellContextValue {
  isCollapsed: boolean;
  isMobileOpen: boolean;
  toggleCollapse: () => void;
  setCollapsed: (collapsed: boolean) => void;
  openMobile: () => void;
  closeMobile: () => void;
}

const AppShellContext = createContext<AppShellContextValue | null>(null);

export function useAppShellState(): AppShellContextValue {
  const ctx = useContext(AppShellContext);
  if (!ctx) {
    throw new Error(
      'useAppShellState phải được gọi bên trong <AppShellStateProvider>.',
    );
  }
  return ctx;
}

export function AppShellStateProvider({
  defaultCollapsed = false,
  children,
}: {
  defaultCollapsed?: boolean;
  children: ReactNode;
}) {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const toggleCollapse = useCallback(() => {
    setIsCollapsed((prev) => !prev);
  }, []);

  const openMobile = useCallback(() => setIsMobileOpen(true), []);
  const closeMobile = useCallback(() => setIsMobileOpen(false), []);

  useOverlayLayer({
    open: isMobileOpen,
    onEscape: closeMobile,
    lockScroll: true,
  });

  const value = useMemo(
    () => ({
      isCollapsed,
      isMobileOpen,
      toggleCollapse,
      setCollapsed: setIsCollapsed,
      openMobile,
      closeMobile,
    }),
    [isCollapsed, isMobileOpen, toggleCollapse, openMobile, closeMobile],
  );

  return (
    <AppShellContext.Provider value={value}>
      {children}
    </AppShellContext.Provider>
  );
}
