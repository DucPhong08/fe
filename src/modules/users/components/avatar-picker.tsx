'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Check, Link2, Sparkles, X } from 'lucide-react';
import type { UseFormRegisterReturn } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { FormField, Input } from '@/components/ui/input';
import { StudioImage, UserAvatar } from '@/components/ui/user-avatar';
import { cn } from '@/lib/cn';
import {
  NANO_BANANA_AVATARS,
  isPresetAvatarMatch,
  type NanoBananaMood,
} from '@/lib/nano-banana';
import { USER_LIMITS } from '../users.constants';
import { isValidAvatar } from '../users.schema';

type MoodFilter = 'all' | NanoBananaMood;

function isCustomAvatar(avatar?: string | null) {
  return Boolean(
    avatar &&
      !NANO_BANANA_AVATARS.some((preset) =>
        isPresetAvatarMatch(preset, avatar),
      ),
  );
}

interface AvatarPickerProps {
  value: string;
  rowAvatar?: string | null;
  firstName: string;
  lastName: string;
  error?: string;
  inputProps: UseFormRegisterReturn<'avatar'>;
  onSelect: (nextAvatar: string) => void;
}

export function AvatarPicker({
  value,
  rowAvatar,
  firstName,
  lastName,
  error,
  inputProps,
  onSelect,
}: AvatarPickerProps) {
  const t = useTranslations();
  const [moodFilter, setMoodFilter] = useState<MoodFilter>('all');
  const [showCustomUrl, setShowCustomUrl] = useState(() =>
    isCustomAvatar(rowAvatar),
  );

  useEffect(() => {
    setShowCustomUrl(isCustomAvatar(rowAvatar));
  }, [rowAvatar]);

  const previewSrc = value && isValidAvatar(value) ? value : null;
  const matchedPreset = NANO_BANANA_AVATARS.find((preset) =>
    isPresetAvatarMatch(preset, value),
  );
  let subtitle = t('users.avatarDefaultInitials');
  if (matchedPreset) subtitle = t(matchedPreset.labelKey);
  else if (value) subtitle = t('users.avatarCustomActive');

  const visiblePresets =
    moodFilter === 'all'
      ? NANO_BANANA_AVATARS
      : NANO_BANANA_AVATARS.filter((preset) => preset.mood === moodFilter);

  return (
    <section
      aria-label={t('users.avatar')}
      className="space-y-3 rounded-card border border-border bg-[color:var(--vibe-surface-tint)] p-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-3">
          <UserAvatar
            src={previewSrc}
            firstName={firstName}
            lastName={lastName}
            size="lg"
            className="shadow-sm ring-2 ring-surface"
          />
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
              <Sparkles
                className="size-3.5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span className="truncate">{t('common.nanoBanana.studio')}</span>
            </p>
            <p className="mt-0.5 text-xs text-muted">{subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            variant={showCustomUrl ? 'secondary' : 'outline'}
            icon={Link2}
            onClick={() => setShowCustomUrl((prev) => !prev)}
          >
            {t('users.avatarCustomUrl')}
          </Button>
          {value && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              icon={X}
              onClick={() => onSelect('')}
            >
              {t('users.avatarClear')}
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-muted">
            {t('users.avatarStudioHint')}
          </span>
          <div
            role="group"
            aria-label={t('users.avatar')}
            className="inline-flex rounded-control border border-border bg-surface p-0.5"
          >
            {(
              [
                ['all', t('users.avatarMoodAll')],
                ['introvert', t('common.nanoBanana.introvert')],
                ['extrovert', t('common.nanoBanana.extrovert')],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={moodFilter === key}
                onClick={() => setMoodFilter(key)}
                className={cn(
                  'min-h-11 cursor-pointer rounded-[calc(var(--radius-control)-0.2rem)] px-2.5 py-1 text-[11px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring md:min-h-7',
                  moodFilter === key
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted hover:text-foreground',
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {visiblePresets.map((preset) => {
            const selected = isPresetAvatarMatch(preset, value);
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={selected}
                onClick={() => onSelect(preset.src)}
                className={cn(
                  'group relative flex min-h-11 cursor-pointer flex-col items-center gap-1 rounded-control border p-1.5 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring',
                  selected
                    ? 'border-primary bg-[color:var(--surface-selected)] shadow-sm'
                    : 'border-border bg-surface hover:border-border-strong hover:bg-surface-hover',
                )}
              >
                <span className="relative size-10 overflow-hidden rounded-full ring-1 ring-inset ring-black/10 dark:ring-white/15">
                  <StudioImage
                    src={preset.src}
                    fallbackSrc={preset.fallbackSrc}
                    alt=""
                    width={40}
                    height={40}
                    className="h-full w-full object-cover transition-transform duration-150 group-hover:scale-105 motion-reduce:transition-none"
                  />
                </span>
                <span className="line-clamp-1 text-[10px] font-medium text-foreground">
                  {t(preset.labelKey)}
                </span>
                {selected && (
                  <span
                    aria-hidden="true"
                    className="absolute right-1 top-1 grid size-3.5 place-items-center rounded-full bg-primary text-primary-foreground"
                  >
                    <Check className="size-2.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {(showCustomUrl || Boolean(error)) && (
        <FormField
          label={t('users.avatarCustomUrl')}
          hint={t('users.avatarUrlHint')}
          error={error}
        >
          {(props) => (
            <Input
              {...props}
              {...inputProps}
              type="text"
              autoComplete="off"
              placeholder={t('users.avatarUrlPlaceholder')}
              maxLength={USER_LIMITS.avatarMax}
            />
          )}
        </FormField>
      )}
    </section>
  );
}
