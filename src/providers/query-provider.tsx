'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useLocale } from 'next-intl';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: false, staleTime: 30_000 },
          mutations: { retry: false, networkMode: 'always' },
        },
      }),
  );
  const locale = useLocale();
  const previousLocale = useRef(locale);
  useEffect(() => {
    if (previousLocale.current === locale) return;
    previousLocale.current = locale;
    // Dữ liệu giữ nguyên, thông báo lỗi từ API phụ thuộc ngôn ngữ.
    void client.refetchQueries({
      type: 'active',
      predicate: (query) => query.state.status === 'error',
    });
  }, [locale, client]);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
