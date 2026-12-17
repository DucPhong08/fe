'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
  type CSSProperties,
  type RefObject,
} from 'react';

export interface UseFloatingPortalOptions {
  open: boolean;
  onClose: () => void;
  triggerRef: RefObject<HTMLElement | null>;
  floatingRef: RefObject<HTMLElement | null>;
  boundaryRef?: RefObject<HTMLElement | null>;
  align?: 'start' | 'end';
  side?: 'bottom' | 'top';
  offsetPx?: number;
  matchTriggerWidth?: boolean;
}

export interface FloatingPortalState {
  mounted: boolean;
  resolvedSide: 'bottom' | 'top';
  style: CSSProperties;
}

const VIEWPORT_PADDING_PX = 8;

export function useFloatingPortal({
  open,
  onClose,
  triggerRef,
  floatingRef,
  boundaryRef,
  align = 'start',
  side = 'bottom',
  offsetPx = 8,
  matchTriggerWidth = false,
}: UseFloatingPortalOptions): FloatingPortalState {
  const [mounted, setMounted] = useState(false);
  const [resolvedSide, setResolvedSide] = useState<'bottom' | 'top'>(side);
  const [style, setStyle] = useState<CSSProperties>({
    position: 'fixed',
    top: 0,
    left: 0,
    visibility: 'hidden',
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const updatePosition = useCallback(() => {
    if (typeof window === 'undefined') return;
    const trigEl = triggerRef.current;
    const floatEl = floatingRef.current;
    if (!trigEl) return;

    const trigRect = trigEl.getBoundingClientRect();
    const floatRect = floatEl?.getBoundingClientRect();
    const popupW =
      floatRect && floatRect.width > 0
        ? floatRect.width
        : matchTriggerWidth
          ? trigRect.width
          : 224;
    const popupH = floatRect && floatRect.height > 0 ? floatRect.height : 240;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const spaceBelow = vh - trigRect.bottom - VIEWPORT_PADDING_PX;
    const spaceAbove = trigRect.top - VIEWPORT_PADDING_PX;

    let nextSide: 'bottom' | 'top' = side;
    if (
      side === 'bottom' &&
      spaceBelow < popupH + offsetPx &&
      spaceAbove > spaceBelow
    ) {
      nextSide = 'top';
    } else if (
      side === 'top' &&
      spaceAbove < popupH + offsetPx &&
      spaceBelow > spaceAbove
    ) {
      nextSide = 'bottom';
    }

    const rawLeft =
      align === 'end' ? trigRect.right - popupW : trigRect.left;
    const maxLeft = Math.max(
      VIEWPORT_PADDING_PX,
      vw - popupW - VIEWPORT_PADDING_PX,
    );
    const clampedLeft = Math.min(
      Math.max(VIEWPORT_PADDING_PX, rawLeft),
      maxLeft,
    );

    const fitsAbove = trigRect.top - popupH - offsetPx >= VIEWPORT_PADDING_PX;
    let verticalPos: { top: number | 'auto'; bottom: number | 'auto' };
    if (nextSide === 'bottom') {
      verticalPos = { top: Math.round(trigRect.bottom + offsetPx), bottom: 'auto' };
    } else if (fitsAbove) {
      verticalPos = { top: 'auto', bottom: Math.round(vh - trigRect.top + offsetPx) };
    } else {
      verticalPos = { top: VIEWPORT_PADDING_PX, bottom: 'auto' };
    }

    setResolvedSide(nextSide);
    setStyle({
      position: 'fixed',
      ...verticalPos,
      left: Math.round(clampedLeft),
      ...(matchTriggerWidth && { width: Math.round(trigRect.width) }),
      visibility: 'visible',
    });
  }, [align, floatingRef, matchTriggerWidth, offsetPx, side, triggerRef]);

  useLayoutEffect(() => {
    if (!open) {
      setResolvedSide(side);
      setStyle((prev) => ({ ...prev, visibility: 'hidden' }));
      return;
    }

    updatePosition();
    const rafId = window.requestAnimationFrame(updatePosition);

    const onViewportChange = () => updatePosition();
    window.addEventListener('scroll', onViewportChange, {
      capture: true,
      passive: true,
    });
    window.addEventListener('resize', onViewportChange, { passive: true });

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => updatePosition());
      if (triggerRef.current) observer.observe(triggerRef.current);
      if (floatingRef.current) observer.observe(floatingRef.current);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onViewportChange, { capture: true });
      window.removeEventListener('resize', onViewportChange);
      observer?.disconnect();
    };
  }, [floatingRef, open, side, triggerRef, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const onMouseDown = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      const rootEl = boundaryRef?.current ?? triggerRef.current;
      if (rootEl?.contains(target)) return;
      if (floatingRef.current?.contains(target)) return;
      onClose();
    };

    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, [boundaryRef, floatingRef, onClose, open, triggerRef]);

  return { mounted, resolvedSide, style };
}
