import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages, getTranslations } from 'next-intl/server';
import { QueryProvider } from '@/providers/query-provider';
import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { SessionProvider } from '@/providers/session-provider';
import { ScrollbarAutohide } from '@/components/ui/scrollbar-autohide';
import { ToastProvider } from '@/components/ui/toast';
import { brand } from '@/config/brand';
import { STORAGE_KEYS } from '@/config/storage-keys';
import {
  ACCENT_COLORS,
  DEFAULT_PREFS,
  DENSITY_MODES,
  RADIUS_MODES,
  VIBE_MODES,
} from '@/lib/theme';
import './globals.css';

const inter = Inter({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('common');
  const locale = await getLocale();
  const title = `${brand.name} · ${t('admin')}`;
  const description = t('description');
  return {
    metadataBase: new URL('http://localhost:3001'),
    title: {
      default: title,
      template: `%s | ${brand.name}`,
    },
    description,
    openGraph: {
      type: 'website',
      locale: locale === 'vi' ? 'vi_VN' : 'en_US',
      title,
      description,
      siteName: brand.name,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f6f3' },
    { media: '(prefers-color-scheme: dark)', color: '#090b11' },
  ],
};

const PREFS_INIT_CONFIG = JSON.stringify({
  prefsKey: STORAGE_KEYS.prefs,
  legacyKey: STORAGE_KEYS.legacyTheme,
  accents: ACCENT_COLORS,
  densities: DENSITY_MODES,
  radii: RADIUS_MODES,
  vibes: VIBE_MODES,
  defaults: DEFAULT_PREFS,
});

// Đồng bộ với sanitizePrefs trong src/lib/theme.ts để tránh nháy theme trước khi hydrate
const PREFS_INIT_SCRIPT = `(function(c){try{var root=document.documentElement;var raw=localStorage.getItem(c.prefsKey);var prefs=null;if(raw){try{prefs=JSON.parse(raw);}catch(e){prefs=null;}}if(!prefs||typeof prefs!=='object'){var legacy=localStorage.getItem(c.legacyKey);prefs={theme:legacy==='dark'?'dark':c.defaults.theme,accent:c.defaults.accent,density:c.defaults.density,radius:c.defaults.radius,vibe:c.defaults.vibe};}var t=prefs.theme==='dark'?'dark':'light';var a=c.accents.indexOf(prefs.accent)!==-1?prefs.accent:c.defaults.accent;var d=c.densities.indexOf(prefs.density)!==-1?prefs.density:c.defaults.density;var r=c.radii.indexOf(prefs.radius)!==-1?prefs.radius:c.defaults.radius;var v=c.vibes.indexOf(prefs.vibe)!==-1?prefs.vibe:c.defaults.vibe;root.classList.toggle('dark',t==='dark');root.dataset.theme=t;root.dataset.accent=a;root.dataset.density=d;root.dataset.radius=r;root.dataset.vibe=v;}catch(e){}})(${PREFS_INIT_CONFIG});`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const t = await getTranslations('common');
  const { showcase, ...messages } = await getMessages();
  return (
    <html
      lang={locale}
      data-accent={brand.accent}
      data-vibe="studio"
      className={inter.variable}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFS_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-xl focus:border focus:border-border-strong focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:shadow-popover focus:outline-none focus:ring-2 focus:ring-focus-ring"
        >
          {t('skip')}
        </a>
        <ScrollbarAutohide />
        <NextIntlClientProvider
          messages={
            process.env.NODE_ENV === 'development'
              ? { ...messages, showcase }
              : messages
          }
        >
          <QueryProvider>
            <ToastProvider>
              <SessionProvider>{children}</SessionProvider>
            </ToastProvider>
          </QueryProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
