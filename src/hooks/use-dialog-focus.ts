'use client';

import { useEffect, useRef, type RefObject } from 'react';

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const INPUT_FIRST_SELECTOR =
  'input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled])';

export type DialogInitialFocusMode =
  | 'input-first'
  | 'first-focusable'
  | 'ref';

export interface UseDialogFocusOptions {
  open: boolean;
  mounted: boolean;
  containerRef: RefObject<HTMLElement | null>;
  initialFocusMode?: DialogInitialFocusMode;
  initialFocusRef?: RefObject<HTMLElement | null>;
}

/**
 * Vòng đời focus dùng chung cho Modal / Drawer / ConfirmDialog:
 * lưu và khôi phục phần tử đang focus trước khi mở, đặt tiêu điểm ban đầu
 * theo ngữ cảnh dialog và bẫy Tab/Shift+Tab bên trong khung.
 */
export function useDialogFocus({
  open,
  mounted,
  containerRef,
  initialFocusMode = 'first-focusable',
  initialFocusRef,
}: UseDialogFocusOptions): void {
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open || !mounted) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const containerEl = containerRef.current;
    if (containerEl) {
      const firstFocusable =
        containerEl.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      let initialTarget: HTMLElement | null = firstFocusable;

      if (initialFocusMode === 'ref') {
        initialTarget = initialFocusRef?.current ?? firstFocusable;
      } else if (initialFocusMode === 'input-first') {
        initialTarget =
          containerEl.querySelector<HTMLElement>(INPUT_FIRST_SELECTOR) ??
          firstFocusable;
      }

      if (initialTarget) {
        initialTarget.focus();
      } else {
        if (!containerEl.hasAttribute('tabindex')) {
          containerEl.setAttribute('tabindex', '-1');
        }
        containerEl.focus();
      }
    }

    const onKeyDown = (event: KeyboardEvent) => {
      const el = containerRef.current;
      if (event.key !== 'Tab' || !el) return;

      const nodes = Array.from(
        el.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      );
      if (nodes.length === 0) {
        event.preventDefault();
        if (!el.hasAttribute('tabindex')) {
          el.setAttribute('tabindex', '-1');
        }
        el.focus();
        return;
      }

      const first = nodes[0]!;
      const last = nodes[nodes.length - 1]!;
      const active = document.activeElement;

      if (!el.contains(active)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
        return;
      }

      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      const prev = previousFocusRef.current;
      if (prev && prev.isConnected) {
        prev.focus();
      }
    };
  }, [open, mounted, containerRef, initialFocusMode, initialFocusRef]);
}
