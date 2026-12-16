'use client';

import { useEffect, useRef, useState } from 'react';

/** Tránh nháy khung chờ khi tải nhanh (< delayMs) và giữ tối thiểu minVisibleMs khi đã hiện. */
export function useDelayedLoading(
  isLoading: boolean,
  delayMs = 300,
  minVisibleMs = 500,
): boolean {
  const [isVisible, setIsVisible] = useState(false);
  const shownAtRef = useRef(0);

  useEffect(() => {
    if (isLoading) {
      if (isVisible) return;

      const showTimer = window.setTimeout(() => {
        shownAtRef.current = Date.now();
        setIsVisible(true);
      }, delayMs);
      return () => window.clearTimeout(showTimer);
    }

    if (!isVisible) return;

    const remainingMs = Math.max(
      0,
      minVisibleMs - (Date.now() - shownAtRef.current),
    );
    const hideTimer = window.setTimeout(() => setIsVisible(false), remainingMs);
    return () => window.clearTimeout(hideTimer);
  }, [isLoading, isVisible, delayMs, minVisibleMs]);

  return isVisible;
}
