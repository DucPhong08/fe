import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { ScrollbarAutohide } from '@/components/ui/scrollbar-autohide';
import { ToastProvider } from '@/components/ui/toast';
import './globals.css';

const inter = Inter({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('http://localhost:3001'),
  title: {
    default: 'Base FE — Next.js 15 & Tailwind v3 Foundation',
    template: '%s | Base FE',
  },
  description:
    'Nền tảng Frontend đồng bộ hợp đồng API Backend với Next.js 15, TypeScript strict, Tailwind CSS v3, Lucide Icons, evondevKit và Lucian UX/UI.',
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    title: 'Base FE — Next.js 15 & Tailwind v3 Foundation',
    description:
      'Nền tảng Frontend chuẩn kiến trúc RSC, bộ UI primitives đầy đủ, DataTable/Card tùy biến linh hoạt và tối ưu Lighthouse.',
    siteName: 'Base FE',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4f4f6' },
    { media: '(prefers-color-scheme: dark)', color: '#05060f' },
  ],
};

const PREFS_INIT_SCRIPT = `(function(){try{var root=document.documentElement;var raw=localStorage.getItem('base-fe-prefs');var prefs=null;if(raw){try{prefs=JSON.parse(raw);}catch(e){prefs=null;}}if(!prefs||typeof prefs!=='object'){var legacy=localStorage.getItem('base-fe-theme');prefs={theme:legacy==='dark'?'dark':'light',accent:'neutral',density:'comfortable',radius:'default'};}var t=prefs.theme==='dark'?'dark':'light';var a=['neutral','blue','teal','violet','amber'].indexOf(prefs.accent)!==-1?prefs.accent:'neutral';var d=['compact','comfortable','spacious'].indexOf(prefs.density)!==-1?prefs.density:'comfortable';var r=['sharp','default','rounded'].indexOf(prefs.radius)!==-1?prefs.radius:'default';root.classList.toggle('dark',t==='dark');root.dataset.theme=t;root.dataset.accent=a;root.dataset.density=d;root.dataset.radius=r;}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFS_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:border focus:border-border-strong focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:shadow-popover focus:outline-none focus:ring-2 focus:ring-focus"
        >
          Chuyển tới nội dung chính
        </a>
        <ScrollbarAutohide />
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
