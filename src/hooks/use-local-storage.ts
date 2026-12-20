'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { WINDOW_EVENTS } from '@/config/storage-keys';

interface LocalStorageSyncDetail {
  key: string;
  rawValue: string | null;
}

export function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(initialValue);
  const initialRef = useRef<T>(initialValue);
  initialRef.current = initialValue;
  const valueRef = useRef<T>(storedValue);
  valueRef.current = storedValue;

  useEffect(() => {
    const hydrated = readStorage(key, initialRef.current);
    valueRef.current = hydrated;
    setStoredValue(hydrated);

    const applyRaw = (rawValue: string | null) => {
      if (rawValue === null) {
        valueRef.current = initialRef.current;
        setStoredValue(initialRef.current);
        return;
      }
      try {
        const parsed = JSON.parse(rawValue) as T;
        valueRef.current = parsed;
        setStoredValue(parsed);
      } catch {
        // Bỏ qua JSON không hợp lệ
      }
    };

    const onStorage = (event: StorageEvent) => {
      if (event.key !== key) return;
      applyRaw(event.newValue);
    };

    const onSameTabSync = (event: Event) => {
      const detail = (event as CustomEvent<LocalStorageSyncDetail>).detail;
      if (!detail || detail.key !== key) return;
      applyRaw(detail.rawValue);
    };

    window.addEventListener('storage', onStorage);
    window.addEventListener(WINDOW_EVENTS.localStorage, onSameTabSync);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(WINDOW_EVENTS.localStorage, onSameTabSync);
    };
  }, [key]);

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      const next =
        typeof value === 'function'
          ? (value as (prev: T) => T)(valueRef.current)
          : value;
      valueRef.current = next;
      setStoredValue(next);
      let serialized: string | null = null;
      try {
        serialized = JSON.stringify(next);
        window.localStorage.setItem(key, serialized);
      } catch {
        // Bỏ qua khi trình duyệt chặn localStorage
      }
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent<LocalStorageSyncDetail>(WINDOW_EVENTS.localStorage, {
            detail: { key, rawValue: serialized },
          }),
        );
      }
    },
    [key],
  );

  return [storedValue, setValue] as const;
}
