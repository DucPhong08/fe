'use client';
import { useTranslations } from 'next-intl';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useDialogFocus } from '@/hooks/use-dialog-focus';
import { useOverlayLayer } from '@/hooks/use-overlay-layer';
import { cn } from '@/lib/cn';

export type DrawerSize = 'sm' | 'md' | 'lg';

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  side?: 'right' | 'left';
  title: string;
  description?: string;
  footer?: ReactNode;
  size?: DrawerSize;
  children: ReactNode;
}

const DRAWER_SIZES: Record<DrawerSize, string> = {
  sm: 'sm:w-[24rem]',
  md: 'sm:w-[28rem]',
  lg: 'sm:w-[36rem]',
};

export function Drawer({
  open,
  onClose,
  side = 'right',
  title,
  description,
  footer,
  size = 'md',
  children,
}: DrawerProps) {
  const t = useTranslations();

  const titleId = useId();
  const descId = useId();
  const [mounted, setMounted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    setMounted(true);
  }, []);

  useOverlayLayer({
    open,
    onEscape: () => onCloseRef.current(),
    lockScroll: true,
  });

  useDialogFocus({
    open,
    mounted,
    containerRef: panelRef,
    initialFocusMode: 'first-focusable',
  });

  if (!open || !mounted) return null;

  return createPortal(
    <div
      className={cn(
        'fixed inset-0 z-50 flex',
        side === 'right' ? 'justify-end' : 'justify-start',
      )}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="fixed inset-0 bg-slate-950/35 transition-opacity motion-reduce:transition-none"
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        className={cn(
          'relative z-10 flex h-full w-full flex-col bg-surface shadow-modal transition-transform duration-300 ease-out motion-reduce:transition-none',
          side === 'right'
            ? 'border-l border-border'
            : 'border-r border-border',
          DRAWER_SIZES[size] ?? DRAWER_SIZES.md,
        )}
      >
        <header className="flex items-start justify-between gap-3 border-b border-border px-6 pb-4 pt-5">
          <div className="min-w-0 space-y-1 [overflow-wrap:anywhere]">
            <h2 id={titleId} className="text-lg font-semibold text-foreground">
              {title}
            </h2>
            {description ? (
              <p id={descId} className="text-sm text-muted">
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.closeDrawer')}
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-control text-muted transition-colors hover:bg-foreground/5 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:h-8 sm:w-8"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
          {children}
        </div>

        {footer ? (
          <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-border px-6 py-4">
            {footer}
          </footer>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
