'use client';

import {
  cloneElement,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import type { LucideIcon } from 'lucide-react';
import { useFloatingPortal } from '@/hooks/use-floating-portal';
import { useOverlayLayer } from '@/hooks/use-overlay-layer';
import { cn } from '@/lib/cn';

interface DropdownContextValue {
  open: boolean;
  setOpen: (next: boolean) => void;
  toggle: () => void;
  menuId: string;
  triggerId: string;
  triggerLabelId: string;
  setTriggerLabelId: (id: string) => void;
  rootRef: React.RefObject<HTMLDivElement | null>;
  triggerRef: React.RefObject<HTMLElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
}

const DropdownContext = createContext<DropdownContextValue | null>(null);

function useDropdownContext() {
  const ctx = useContext(DropdownContext);
  if (!ctx) {
    throw new Error('DropdownMenu components must be used within <DropdownMenu>.');
  }
  return ctx;
}

export interface DropdownMenuProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  children: ReactNode;
}

export function DropdownMenu({
  open: controlledOpen,
  onOpenChange,
  className,
  children,
}: DropdownMenuProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const menuId = useId();
  const triggerId = useId();
  const [triggerLabelId, setTriggerLabelId] = useState(triggerId);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  const setOpen = useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) {
        setInternalOpen(next);
      }
      onOpenChange?.(next);
    },
    [controlledOpen, onOpenChange],
  );

  const toggle = useCallback(() => setOpen(!open), [open, setOpen]);

  useOverlayLayer({
    open,
    onEscape: () => {
      setOpen(false);
      triggerRef.current?.focus();
    },
    lockScroll: false,
  });

  return (
    <DropdownContext.Provider
      value={{
        open,
        setOpen,
        toggle,
        menuId,
        triggerId,
        triggerLabelId,
        setTriggerLabelId,
        rootRef,
        triggerRef,
        contentRef,
      }}
    >
      <div ref={rootRef} className={cn('relative inline-flex', className)}>
        {children}
      </div>
    </DropdownContext.Provider>
  );
}

export interface DropdownMenuTriggerProps {
  asChild?: boolean;
  className?: string;
  children: ReactNode;
}

export function DropdownMenuTrigger({
  asChild = false,
  className,
  children,
}: DropdownMenuTriggerProps) {
  const {
    open,
    toggle,
    menuId,
    triggerId,
    setTriggerLabelId,
    triggerRef,
  } = useDropdownContext();

  const childEl =
    asChild && isValidElement(children)
      ? (children as ReactElement<{
          id?: string;
          onClick?: (e: MouseEvent<HTMLElement>) => void;
          'aria-expanded'?: boolean;
          'aria-haspopup'?: 'menu';
          'aria-controls'?: string;
        }>)
      : null;
  const resolvedId = childEl?.props.id ?? triggerId;

  useLayoutEffect(() => {
    setTriggerLabelId(resolvedId);
  }, [resolvedId, setTriggerLabelId]);

  if (childEl) {
    return (
      <span
        ref={(node) => {
          triggerRef.current =
            (node?.firstElementChild as HTMLElement | null) ?? node;
        }}
        className="inline-flex"
      >
        {cloneElement(childEl, {
          id: resolvedId,
          'aria-expanded': open,
          'aria-haspopup': 'menu',
          'aria-controls': open ? menuId : undefined,
          onClick: (event: MouseEvent<HTMLElement>) => {
            childEl.props.onClick?.(event);
            if (!event.defaultPrevented) {
              toggle();
            }
          },
        })}
      </span>
    );
  }

  return (
    <button
      ref={(node) => {
        triggerRef.current = node;
      }}
      id={triggerId}
      type="button"
      aria-expanded={open}
      aria-haspopup="menu"
      aria-controls={open ? menuId : undefined}
      onClick={toggle}
      className={cn(
        'inline-flex cursor-pointer items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring',
        className,
      )}
    >
      {children}
    </button>
  );
}

export interface DropdownMenuContentProps {
  align?: 'start' | 'end';
  side?: 'bottom' | 'top';
  className?: string;
  children: ReactNode;
}

export function DropdownMenuContent({
  align = 'start',
  side = 'bottom',
  className,
  children,
}: DropdownMenuContentProps) {
  const {
    open,
    menuId,
    triggerLabelId,
    rootRef,
    contentRef,
    setOpen,
    triggerRef,
  } = useDropdownContext();

  const closeMenu = useCallback(() => setOpen(false), [setOpen]);
  const portal = useFloatingPortal({
    open,
    onClose: closeMenu,
    triggerRef,
    floatingRef: contentRef,
    boundaryRef: rootRef,
    align,
    side,
  });

  useLayoutEffect(() => {
    if (!open || !portal.mounted) return;
    const firstItem = contentRef.current?.querySelector<HTMLElement>(
      '[role="menuitem"]:not([disabled])',
    );
    firstItem?.focus();
  }, [open, portal.mounted, contentRef]);

  if (!open || !portal.mounted) return null;

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const menuEl = contentRef.current;
    if (!menuEl) return;
    const items = Array.from(
      menuEl.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled])'),
    );
    if (items.length === 0) return;

    const activeIdx = items.indexOf(document.activeElement as HTMLElement);
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      items[(activeIdx + 1) % items.length]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      items[(activeIdx - 1 + items.length) % items.length]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      items[items.length - 1]?.focus();
    } else if (event.key === 'Tab') {
      setOpen(false);
    }
  };

  return createPortal(
    <div
      ref={contentRef}
      id={menuId}
      role="menu"
      aria-labelledby={triggerLabelId}
      data-side={portal.resolvedSide}
      onKeyDown={onKeyDown}
      style={portal.style}
      className={cn(
        'z-[70] flex min-w-56 flex-col gap-1 rounded-card border border-border bg-surface-overlay p-1 shadow-popover',
        className,
      )}
    >
      {children}
    </div>,
    document.body,
  );
}

export interface DropdownMenuItemProps {
  onSelect?: () => void;
  closeOnSelect?: boolean;
  danger?: boolean;
  disabled?: boolean;
  icon?: LucideIcon;
  shortcut?: string;
  className?: string;
  children: ReactNode;
}

export function DropdownMenuItem({
  onSelect,
  closeOnSelect = true,
  danger = false,
  disabled = false,
  icon: Icon,
  shortcut,
  className,
  children,
}: DropdownMenuItemProps) {
  const { setOpen, triggerRef } = useDropdownContext();

  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      onClick={() => {
        if (disabled) return;
        onSelect?.();
        if (closeOnSelect) {
          setOpen(false);
          triggerRef.current?.focus();
        }
      }}
      className={cn(
        'group flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-control px-3 py-2 text-left text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring',
        danger
          ? 'text-foreground hover:bg-[color:var(--danger-bg)] hover:text-[color:var(--danger)] focus-visible:bg-[color:var(--danger-bg)] focus-visible:text-[color:var(--danger)]'
          : 'text-foreground hover:bg-item-hover focus-visible:bg-item-hover',
        'disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent',
        className,
      )}
    >
      {Icon ? (
        <Icon
          className={cn(
            'h-4 w-4 shrink-0 text-muted transition-colors',
            danger &&
              'group-hover:text-[color:var(--danger)] group-focus-visible:text-[color:var(--danger)]',
          )}
          aria-hidden="true"
        />
      ) : null}
      <span className="min-w-0 flex-1">{children}</span>
      {shortcut ? (
        <span className="shrink-0 text-xs text-muted">{shortcut}</span>
      ) : null}
    </button>
  );
}

export function DropdownMenuSeparator({ className }: { className?: string }) {
  return <hr className={cn('-mx-1 my-1 border-border', className)} />;
}

export interface DropdownMenuLabelProps {
  className?: string;
  children: ReactNode;
}

export function DropdownMenuLabel({
  className,
  children,
}: DropdownMenuLabelProps) {
  return (
    <div className={cn('px-3 py-1.5 text-xs font-medium text-muted', className)}>
      {children}
    </div>
  );
}
