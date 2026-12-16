'use client';

import { useEffect, useRef } from 'react';

interface OverlayEntry {
  id: symbol;
  lockScroll: boolean;
  onEscape: () => void;
}

const activeStack: OverlayEntry[] = [];
let savedBodyOverflow: string | null = null;
let savedBodyPaddingRight: string | null = null;
let scrollLockCount = 0;
let keyListenerAttached = false;

function onGlobalKeyDown(event: KeyboardEvent): void {
  if (event.key !== 'Escape' || activeStack.length === 0) return;
  const top = activeStack[activeStack.length - 1];
  if (!top) return;
  event.preventDefault();
  event.stopPropagation();
  top.onEscape();
}

function bindEscKey(): void {
  if (keyListenerAttached || typeof document === 'undefined') return;
  document.addEventListener('keydown', onGlobalKeyDown, true);
  keyListenerAttached = true;
}

function unbindEscKey(): void {
  if (!keyListenerAttached || activeStack.length > 0 || typeof document === 'undefined') {
    return;
  }
  document.removeEventListener('keydown', onGlobalKeyDown, true);
  keyListenerAttached = false;
}

function lockBodyScroll(): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  if (scrollLockCount === 0) {
    savedBodyOverflow = document.body.style.overflow;
    savedBodyPaddingRight = document.body.style.paddingRight;
    const scrollbarGap =
      window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    if (scrollbarGap > 0) {
      document.body.style.paddingRight = `${scrollbarGap}px`;
    }
  }
  scrollLockCount += 1;
}

function unlockBodyScroll(): void {
  if (typeof document === 'undefined' || scrollLockCount <= 0) return;
  scrollLockCount -= 1;
  if (scrollLockCount === 0) {
    document.body.style.overflow = savedBodyOverflow ?? '';
    document.body.style.paddingRight = savedBodyPaddingRight ?? '';
    savedBodyOverflow = null;
    savedBodyPaddingRight = null;
  }
}

export interface UseOverlayLayerOptions {
  open: boolean;
  onEscape: () => void;
  lockScroll?: boolean;
}

/**
 * Quản lý tập trung chồng lớp overlay (Modal / Drawer / ConfirmDialog / Popover):
 * phím Escape chỉ đóng đúng lớp trên cùng và khóa cuộn body được hoàn trả chính xác.
 */
export function useOverlayLayer({
  open,
  onEscape,
  lockScroll = false,
}: UseOverlayLayerOptions): void {
  const onEscapeRef = useRef(onEscape);
  onEscapeRef.current = onEscape;

  useEffect(() => {
    if (!open) return;

    const id = Symbol('overlay-layer');
    const entry: OverlayEntry = {
      id,
      lockScroll,
      onEscape: () => onEscapeRef.current(),
    };
    activeStack.push(entry);
    bindEscKey();
    if (lockScroll) lockBodyScroll();

    return () => {
      const idx = activeStack.findIndex((item) => item.id === id);
      if (idx !== -1) activeStack.splice(idx, 1);
      if (lockScroll) unlockBodyScroll();
      unbindEscKey();
    };
  }, [open, lockScroll]);
}
