'use client';

import { useState, type ImgHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { resolveNanoBananaFallback } from '@/lib/nano-banana';

export interface StudioImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string;
  fallbackSrc?: string | null;
}

export function StudioImage({
  src,
  fallbackSrc,
  alt = '',
  decoding = 'async',
  onError,
  ...rest
}: StudioImageProps) {
  const [failedPrimary, setFailedPrimary] = useState<string | null>(null);
  const backup = fallbackSrc ?? resolveNanoBananaFallback(src);
  const activeSrc = failedPrimary === src && backup ? backup : src;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...rest}
      src={activeSrc}
      alt={alt}
      decoding={decoding}
      onError={(event) => {
        if (backup && activeSrc !== backup) {
          setFailedPrimary(src);
          return;
        }
        onError?.(event);
      }}
    />
  );
}

const AVATAR_TONES = [
  'bg-teal-500/15 text-teal-800 ring-teal-500/20 dark:bg-teal-400/20 dark:text-teal-200 dark:ring-teal-400/25',
  'bg-sky-500/15 text-sky-800 ring-sky-500/20 dark:bg-sky-400/20 dark:text-sky-200 dark:ring-sky-400/25',
  'bg-indigo-500/15 text-indigo-800 ring-indigo-500/20 dark:bg-indigo-400/20 dark:text-indigo-200 dark:ring-indigo-400/25',
  'bg-amber-500/15 text-amber-800 ring-amber-500/20 dark:bg-amber-400/20 dark:text-amber-200 dark:ring-amber-400/25',
  'bg-rose-500/15 text-rose-800 ring-rose-500/20 dark:bg-rose-400/20 dark:text-rose-200 dark:ring-rose-400/25',
  'bg-emerald-500/15 text-emerald-800 ring-emerald-500/20 dark:bg-emerald-400/20 dark:text-emerald-200 dark:ring-emerald-400/25',
] as const;

const AVATAR_SIZES = {
  sm: { box: 'size-8 text-[11px]', px: 32 },
  md: { box: 'size-9 text-xs', px: 36 },
  lg: { box: 'size-14 text-base', px: 56 },
  xl: { box: 'size-20 text-xl', px: 80 },
} as const;

export type UserAvatarSize = keyof typeof AVATAR_SIZES;

export interface UserAvatarProps {
  src?: string | null;
  firstName: string;
  lastName: string;
  alt?: string;
  size?: UserAvatarSize;
  className?: string;
}

function initialsTone(seed: string) {
  let sum = 0;
  for (let idx = 0; idx < seed.length; idx++) {
    sum = (sum + seed.charCodeAt(idx) * (idx + 1)) % AVATAR_TONES.length;
  }
  return AVATAR_TONES[sum];
}

export function UserAvatar({
  src,
  firstName,
  lastName,
  alt = '',
  size = 'md',
  className,
}: UserAvatarProps) {
  const [failedPrimary, setFailedPrimary] = useState<string | null>(null);
  const [failedAll, setFailedAll] = useState<string | null>(null);
  const cleanSrc = src?.trim() || null;
  const backupSrc = resolveNanoBananaFallback(cleanSrc);
  const activeSrc =
    cleanSrc && failedPrimary === cleanSrc && backupSrc ? backupSrc : cleanSrc;
  const showImage = Boolean(activeSrc) && failedAll !== cleanSrc;
  const spec = AVATAR_SIZES[size];

  const initials =
    `${lastName.trim().charAt(0)}${firstName.trim().charAt(0)}`.toUpperCase() ||
    '?';
  const tone = initialsTone(`${lastName} ${firstName}`.trim());

  if (showImage && activeSrc && cleanSrc) {
    return (
      <span
        className={cn(
          'relative inline-flex shrink-0 overflow-hidden rounded-full bg-surface ring-1 ring-inset ring-black/10 dark:ring-white/15',
          spec.box,
          className,
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={activeSrc}
          alt={alt}
          width={spec.px}
          height={spec.px}
          decoding="async"
          onError={() => {
            if (backupSrc && activeSrc !== backupSrc) {
              setFailedPrimary(cleanSrc);
              return;
            }
            setFailedAll(cleanSrc);
          }}
          className="h-full w-full object-cover"
        />
      </span>
    );
  }

  return (
    <span
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      className={cn(
        'inline-grid shrink-0 place-items-center rounded-full font-semibold tracking-tight ring-1 ring-inset select-none',
        spec.box,
        tone,
        className,
      )}
    >
      {initials}
    </span>
  );
}
