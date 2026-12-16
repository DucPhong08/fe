import { cookies } from 'next/headers';
import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { DEFAULT_LOCALE, LOCALES, LOCALE_COOKIE } from './config';

export default getRequestConfig(async () => {
  const requested = (await cookies()).get(LOCALE_COOKIE)?.value;
  const locale = hasLocale(LOCALES, requested) ? requested : DEFAULT_LOCALE;
  const { default: messages } =
    locale === 'en'
      ? await import('./messages/en')
      : await import('./messages/vi');
  return {
    locale,
    messages,
    timeZone: 'Asia/Ho_Chi_Minh',
    formats: {
      dateTime: {
        shortDate: { year: 'numeric', month: '2-digit', day: '2-digit' },
      },
    },
  };
});
