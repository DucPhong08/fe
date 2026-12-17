'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import { useTranslations } from 'next-intl';
import {
  Check,
  Feather,
  ImageOff,
  LayoutGrid,
  Sparkles,
  Zap,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { StudioImage, UserAvatar } from '@/components/ui/user-avatar';
import { useTheme, type VibeMode } from '@/hooks/use-theme';
import { cn } from '@/lib/cn';
import {
  NANO_BANANA_AVATARS,
  NANO_BANANA_COVERS,
  VIBE_BADGE_CLASSES,
} from '@/lib/nano-banana';

export function StudioSection() {
  const t = useTranslations();
  const { vibe, mounted, setVibe } = useTheme();
  const activeVibe: VibeMode = mounted ? vibe : 'studio';
  const activeCover = NANO_BANANA_COVERS[activeVibe];
  const vibeRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [selectedAvatar, setSelectedAvatar] = useState<string>(
    NANO_BANANA_AVATARS[0]?.src ?? '',
  );
  const [simulateBrokenUrl, setSimulateBrokenUrl] = useState(false);
  const [filterDemoQuery, setFilterDemoQuery] = useState(
    'Nguyễn Thị Phương Thảo',
  );

  const vibeItems = [
    {
      value: 'calm' as const,
      label: t('settings.vibeCalm'),
      tag: t('settings.vibeTagCalm'),
      hint: t('settings.vibeCalmHint'),
      icon: Feather,
    },
    {
      value: 'studio' as const,
      label: t('settings.vibeStudio'),
      tag: t('settings.vibeTagStudio'),
      hint: t('settings.vibeStudioHint'),
      icon: LayoutGrid,
    },
    {
      value: 'spark' as const,
      label: t('settings.vibeSpark'),
      tag: t('settings.vibeTagSpark'),
      hint: t('settings.vibeSparkHint'),
      icon: Zap,
    },
  ];

  function handleVibeKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    const len = vibeItems.length;
    let nextIdx: number | null = null;
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        nextIdx = (idx + 1) % len;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        nextIdx = (idx - 1 + len) % len;
        break;
      case 'Home':
        nextIdx = 0;
        break;
      case 'End':
        nextIdx = len - 1;
        break;
      default:
        return;
    }
    e.preventDefault();
    const target = vibeItems[nextIdx];
    if (!target) return;
    setVibe(target.value);
    vibeRefs.current[nextIdx]?.focus();
  }

  const avatarSrc = simulateBrokenUrl
    ? 'data:image/webp;base64,broken'
    : selectedAvatar;

  return (
    <section aria-labelledby="sec-studio" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="sec-studio"
            className="scroll-mt-5 text-lg font-semibold text-foreground"
          >
            {t('showcase.studioTitle')}
          </h2>
          <p className="text-sm text-muted">{t('showcase.studioText')}</p>
        </div>
        <Badge tone="info">
          <Sparkles className="mr-1 h-3 w-3" aria-hidden="true" />
          {t('common.nanoBanana.studio')}
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card
          title={t('showcase.vibeCardTitle')}
          description={t('showcase.vibeCardText')}
        >
          <div className="space-y-4">
            <div
              role="radiogroup"
              aria-label={t('settings.vibe')}
              className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
            >
              {vibeItems.map((item, idx) => {
                const Icon = item.icon;
                const active = activeVibe === item.value;
                const palette = NANO_BANANA_COVERS[item.value].palette;
                return (
                  <button
                    key={item.value}
                    ref={(el) => {
                      vibeRefs.current[idx] = el;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    tabIndex={active ? 0 : -1}
                    onClick={() => setVibe(item.value)}
                    onKeyDown={(e) => handleVibeKeyDown(e, idx)}
                    className={cn(
                      'flex cursor-pointer flex-col items-start gap-2 rounded-control border p-3 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring',
                      active
                        ? 'border-focus bg-[color:var(--vibe-surface-tint)] ring-2 ring-focus'
                        : 'border-border-strong bg-surface hover:bg-surface-hover',
                    )}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="grid size-7 place-items-center rounded-control bg-background text-foreground ring-1 ring-border">
                        <Icon className="size-3.5" aria-hidden="true" />
                      </span>
                      <span className="flex items-center gap-1" aria-hidden="true">
                        {palette.map((hex) => (
                          <span
                            key={hex}
                            className="size-2.5 rounded-full ring-1 ring-black/10 dark:ring-white/20"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      <p className="flex items-center gap-1 text-xs font-semibold text-foreground">
                        <span>{item.label}</span>
                        {active ? (
                          <Check
                            className="size-3.5 text-primary"
                            aria-hidden="true"
                          />
                        ) : null}
                      </p>
                      <span
                        className={cn(
                          'inline-block rounded-full px-2 py-0.5 text-[11px] font-medium',
                          VIBE_BADGE_CLASSES[item.value],
                        )}
                      >
                        {item.tag}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="overflow-hidden rounded-card border border-border bg-[color:var(--vibe-surface-tint)]">
              <StudioImage
                src={activeCover.src}
                fallbackSrc={activeCover.fallbackSrc}
                alt={t(activeCover.labelKey)}
                width={1200}
                height={440}
                className="aspect-[3/1] w-full object-cover"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/80 bg-surface/85 px-3.5 py-2.5 text-xs">
                <span className="font-medium text-foreground">
                  {t(activeCover.labelKey)}
                </span>
                <code className="font-mono text-[11px] text-muted">
                  data-vibe=&quot;{activeVibe}&quot;
                </code>
              </div>
            </div>
          </div>
        </Card>

        <Card
          title={t('showcase.avatarCardTitle')}
          description={t('showcase.avatarCardText')}
          action={
            <Button
              variant={simulateBrokenUrl ? 'secondary' : 'outline'}
              size="sm"
              icon={ImageOff}
              onClick={() => setSimulateBrokenUrl((prev) => !prev)}
            >
              {simulateBrokenUrl
                ? t('showcase.avatarRestoreImg')
                : t('showcase.avatarTestFallback')}
            </Button>
          }
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-end gap-3 rounded-card border border-border bg-[color:var(--vibe-surface-tint)] p-3.5">
              {(['xl', 'lg', 'md', 'sm'] as const).map((sz) => (
                <div key={sz} className="flex flex-col items-center gap-1">
                  <UserAvatar
                    src={avatarSrc}
                    firstName="Phương Thảo"
                    lastName="Nguyễn Thị"
                    size={sz}
                    className="shadow-sm ring-2 ring-surface"
                  />
                  <code className="font-mono text-[11px] text-muted">{sz}</code>
                </div>
              ))}
              <div className="ml-auto flex flex-col items-center gap-1">
                <UserAvatar
                  src={null}
                  firstName="Phương Thảo"
                  lastName="Nguyễn Thị"
                  size="lg"
                />
                <span className="text-[11px] text-muted">
                  {t('showcase.avatarInitials')}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {NANO_BANANA_AVATARS.map((preset) => {
                const label = t(preset.labelKey);
                const active =
                  !simulateBrokenUrl && selectedAvatar === preset.src;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSimulateBrokenUrl(false);
                      setSelectedAvatar(preset.src);
                    }}
                    className={cn(
                      'flex min-h-11 cursor-pointer flex-col items-center gap-1.5 rounded-control border p-2 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring',
                      active
                        ? 'border-primary bg-[color:var(--surface-selected)]'
                        : 'border-border bg-surface hover:bg-surface-hover',
                    )}
                  >
                    <UserAvatar
                      src={preset.src}
                      firstName="Thảo"
                      lastName="Nguyễn"
                      alt=""
                      size="md"
                    />
                    <span className="line-clamp-1 text-[10px] font-medium text-foreground">
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card title={t('showcase.emptyDefaultTitle')}>
          <EmptyState
            title={t('showcase.emptyDefaultHeading')}
            message={t('showcase.emptyDefaultDesc')}
          />
        </Card>
        <Card title={t('showcase.emptyFilterTitle')}>
          <EmptyState
            query={filterDemoQuery}
            hasActiveFilter={Boolean(filterDemoQuery)}
            onClear={() =>
              setFilterDemoQuery((prev) =>
                prev ? '' : 'Nguyễn Thị Phương Thảo',
              )
            }
          />
        </Card>
      </div>
    </section>
  );
}
