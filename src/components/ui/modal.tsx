'use client';
import { useTranslations } from 'next-intl';

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, X } from 'lucide-react';
import { useDialogFocus } from '@/hooks/use-dialog-focus';
import { useOverlayLayer } from '@/hooks/use-overlay-layer';
import { cn } from '@/lib/cn';
import { Button } from './button';

export interface BaseModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  footer?: ReactNode;
  maxWidthClassName?: string;
  closeOnBackdropClick?: boolean;
  initialFocusRef?: RefObject<HTMLElement | null>;
  children: ReactNode;
}

export function BaseModal({
  open,
  onClose,
  title,
  description,
  footer,
  maxWidthClassName = 'max-w-lg',
  closeOnBackdropClick = true,
  initialFocusRef,
  children,
}: BaseModalProps) {
  const t = useTranslations();

  const titleId = useId();
  const descId = useId();
  const [mounted, setMounted] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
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
    containerRef: dialogRef,
    initialFocusMode: initialFocusRef ? 'ref' : 'input-first',
    initialFocusRef,
  });

  if (!open || !mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onMouseDown={(event) => {
        if (closeOnBackdropClick && event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="fixed inset-0 bg-black/30 backdrop-blur-[1px] transition-opacity motion-reduce:transition-none"
        aria-hidden="true"
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        className={cn(
          'relative z-10 flex max-h-[90vh] w-full flex-col rounded-card border border-border bg-surface shadow-modal',
          maxWidthClassName,
        )}
      >
        <header className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
          <div className="min-w-0 space-y-1">
            <h2
              id={titleId}
              className="text-base font-semibold text-foreground"
            >
              {title}
            </h2>
            {description ? (
              <p id={descId} className="text-sm/6 text-pretty text-muted">
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.closeDialog')}
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-control text-muted transition-colors hover:bg-foreground/5 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:h-8 sm:w-8"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {children}
        </div>

        {footer ? (
          <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-border px-5 py-3.5">
            {footer}
          </footer>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}

export const Modal = BaseModal;

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'neutral';
  isLoading?: boolean;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel: confirmLabelProp,
  cancelLabel: cancelLabelProp,
  tone = 'danger',
  isLoading = false,
}: ConfirmDialogProps) {
  const t = useTranslations();

  const cancelLabel = cancelLabelProp ?? t('common.cancel');
  const confirmLabel = confirmLabelProp ?? t('common.confirm');
  const titleId = useId();
  const descId = useId();
  const [mounted, setMounted] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelBtnRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const isLoadingRef = useRef(isLoading);
  isLoadingRef.current = isLoading;

  useEffect(() => {
    setMounted(true);
  }, []);

  useOverlayLayer({
    open,
    onEscape: () => {
      if (!isLoadingRef.current) onCloseRef.current();
    },
    lockScroll: true,
  });

  useDialogFocus({
    open,
    mounted,
    containerRef: dialogRef,
    initialFocusMode: 'ref',
    initialFocusRef: cancelBtnRef,
  });

  if (!open || !mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      onMouseDown={(event) => {
        if (!isLoading && event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="fixed inset-0 bg-black/30 backdrop-blur-[1px] transition-opacity motion-reduce:transition-none"
        aria-hidden="true"
      />
      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="relative z-10 w-full max-w-md rounded-card border border-border bg-surface p-6 shadow-modal"
      >
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4">
          <div
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
              tone === 'danger'
                ? 'bg-[color:var(--danger-bg)] text-[color:var(--danger)]'
                : 'bg-background text-foreground',
            )}
          >
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 id={titleId} className="text-lg font-semibold text-foreground">
            {title}
          </h2>
          <div
            id={descId}
            className="col-span-2 mt-2 min-w-0 text-sm/6 text-muted sm:col-span-1 sm:col-start-2 sm:mt-0.5"
          >
            {description}
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            ref={cancelBtnRef}
            variant="secondary"
            disabled={isLoading}
            onClick={onClose}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={tone === 'danger' ? 'danger' : 'primary'}
            isLoading={isLoading}
            onClick={() => void onConfirm()}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
