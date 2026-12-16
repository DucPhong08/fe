'use client';
import { useTranslations } from 'next-intl';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/hooks/use-theme';
import { cn } from '@/lib/cn';

export interface ThemeControlsProps {
  className?: string;
}

export function ThemeControls({ className }: ThemeControlsProps) {
  const t = useTranslations();

  const { isDark, mounted, toggleTheme } = useTheme();
  const label =
    mounted && isDark ? t('common.lightMode') : t('common.darkMode');

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-control border border-border-strong bg-surface text-foreground transition-colors hover:bg-button-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-focus md:h-10 md:w-10',
        className,
      )}
    >
      {mounted && isDark ? (
        <Sun className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}
