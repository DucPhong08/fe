import type { VibeMode } from '@/hooks/use-theme';

export type NanoBananaMood = 'introvert' | 'extrovert';
export type NanoBananaKind = 'scene' | 'avatar' | 'cover';

export interface NanoBananaPreset {
  id: string;
  kind: NanoBananaKind;
  src: string;
  fallbackSrc?: string;
  labelKey: string;
  prompt: string;
  mood?: NanoBananaMood;
  vibe?: VibeMode;
  palette: readonly [string, string, string];
}

export const NANO_BANANA_SCENES: Record<
  'authHero' | 'empty' | 'notFound',
  NanoBananaPreset
> = {
  authHero: {
    id: 'scene-auth-hero',
    kind: 'scene',
    src: '/images/studio-auth-hero.webp',
    fallbackSrc: '/images/studio-auth-hero.svg',
    labelKey: 'common.nanoBanana.scenes.authHero',
    prompt:
      'Calm editorial study desk bathed in warm morning light, open notebook, ceramic mug, eucalyptus pot, balanced studio geometry',
    vibe: 'studio',
    palette: ['#DBEAFE', '#F6F3EC', '#0F766E'],
  },
  empty: {
    id: 'scene-empty',
    kind: 'scene',
    src: '/images/studio-empty.webp',
    fallbackSrc: '/images/studio-empty.svg',
    labelKey: 'common.nanoBanana.scenes.empty',
    prompt:
      'Minimalist clean desk with open journal, arched reading lamp and quiet botanical vessel, soft misty backdrop',
    vibe: 'calm',
    palette: ['#E0F2FE', '#ECFDF5', '#14B8A6'],
  },
  notFound: {
    id: 'scene-not-found',
    kind: 'scene',
    src: '/images/studio-not-found.webp',
    fallbackSrc: '/images/studio-not-found.svg',
    labelKey: 'common.nanoBanana.scenes.notFound',
    prompt:
      'Stylized explorer compass resting on a floating editorial studio card with gentle orbital path and warm amber sparkle',
    vibe: 'studio',
    palette: ['#EEF2FF', '#FEF3C7', '#2563EB'],
  },
};

export const NANO_BANANA_AVATARS: readonly NanoBananaPreset[] = [
  {
    id: 'avatar-1',
    kind: 'avatar',
    mood: 'introvert',
    src: '/images/avatars/avatar-1.webp',
    fallbackSrc: '/images/avatars/avatar-1.svg',
    labelKey: 'common.nanoBanana.avatars.sage',
    prompt:
      'Calm young scholar portrait with round glasses and eucalyptus sprig on soft sage mist, introvert editorial gouache',
    palette: ['#DCEFE8', '#14B8A6', '#0F766E'],
  },
  {
    id: 'avatar-2',
    kind: 'avatar',
    mood: 'introvert',
    src: '/images/avatars/avatar-2.webp',
    fallbackSrc: '/images/avatars/avatar-2.svg',
    labelKey: 'common.nanoBanana.avatars.mist',
    prompt:
      'Serene creator wearing minimalist headphones by a quiet coastal teal horizon and warm cream moon disc',
    palette: ['#E0F2FE', '#5EEAD4', '#0284C7'],
  },
  {
    id: 'avatar-3',
    kind: 'avatar',
    mood: 'introvert',
    src: '/images/avatars/avatar-3.webp',
    fallbackSrc: '/images/avatars/avatar-3.svg',
    labelKey: 'common.nanoBanana.avatars.lavender',
    prompt:
      'Thoughtful night-owl reader under soft lavender dusk crescent moon and subtle stardust orbit',
    palette: ['#EDE9FE', '#A78BFA', '#4338CA'],
  },
  {
    id: 'avatar-4',
    kind: 'avatar',
    mood: 'extrovert',
    src: '/images/avatars/avatar-4.webp',
    fallbackSrc: '/images/avatars/avatar-4.svg',
    labelKey: 'common.nanoBanana.avatars.coral',
    prompt:
      'Warm solar coral editorial portrait with bright expressive smile and vibrant sunburst aura',
    palette: ['#FFE4D6', '#F97316', '#E11D48'],
  },
  {
    id: 'avatar-5',
    kind: 'avatar',
    mood: 'extrovert',
    src: '/images/avatars/avatar-5.webp',
    fallbackSrc: '/images/avatars/avatar-5.svg',
    labelKey: 'common.nanoBanana.avatars.amber',
    prompt:
      'Confident creative lead portrait with golden amber geometric prism backdrop and warm sunlit spark',
    palette: ['#FEF3C7', '#F59E0B', '#B45309'],
  },
  {
    id: 'avatar-6',
    kind: 'avatar',
    mood: 'extrovert',
    src: '/images/avatars/avatar-6.webp',
    fallbackSrc: '/images/avatars/avatar-6.svg',
    labelKey: 'common.nanoBanana.avatars.indigo',
    prompt:
      'Dynamic innovator portrait with electric indigo and cyan wave ribbon and crisp golden star sparkles',
    palette: ['#DBEAFE', '#4F46E5', '#06B6D4'],
  },
] as const;

export const NANO_BANANA_COVERS: Record<VibeMode, NanoBananaPreset> = {
  calm: {
    id: 'cover-calm',
    kind: 'cover',
    mood: 'introvert',
    vibe: 'calm',
    src: '/images/covers/cover-calm.webp',
    fallbackSrc: '/images/covers/cover-calm.svg',
    labelKey: 'common.nanoBanana.covers.calm',
    prompt:
      'Quiet sage and mist layered coastal waves with subtle botanical leaves, low visual noise',
    palette: ['#E6F4F1', '#5EEAD4', '#0F766E'],
  },
  studio: {
    id: 'cover-studio',
    kind: 'cover',
    vibe: 'studio',
    src: '/images/covers/cover-studio.webp',
    fallbackSrc: '/images/covers/cover-studio.svg',
    labelKey: 'common.nanoBanana.covers.studio',
    prompt:
      'Balanced architectural indigo arches and warm cream study backdrop with soft amber sun orb',
    palette: ['#E8EEFD', '#F6F3EB', '#4F46E5'],
  },
  spark: {
    id: 'cover-spark',
    kind: 'cover',
    mood: 'extrovert',
    vibe: 'spark',
    src: '/images/covers/cover-spark.webp',
    fallbackSrc: '/images/covers/cover-spark.svg',
    labelKey: 'common.nanoBanana.covers.spark',
    prompt:
      'Energetic sunset coral and golden amber geometric waves with vibrant studio sparkles',
    palette: ['#FFF1E6', '#F97316', '#FB7185'],
  },
};

export const VIBE_BADGE_CLASSES: Record<VibeMode, string> = {
  calm: 'bg-teal-600/12 text-teal-800 dark:bg-teal-400/15 dark:text-teal-300',
  studio: 'bg-blue-600/10 text-blue-800 dark:bg-blue-400/15 dark:text-blue-300',
  spark:
    'bg-amber-600/14 text-amber-800 dark:bg-amber-400/16 dark:text-amber-300',
};

export const NANO_BANANA_COVER_VARIANTS: Record<
  VibeMode,
  readonly {
    src: string;
    fallbackSrc: string;
    prompt: string;
    presetId: string;
  }[]
> = {
  calm: [
    {
      src: NANO_BANANA_COVERS.calm.src,
      fallbackSrc: '/images/covers/cover-calm.svg',
      prompt: NANO_BANANA_COVERS.calm.prompt,
      presetId: 'cover-calm',
    },
    {
      src: '/images/covers/cover-calm-2.webp',
      fallbackSrc: '/images/covers/cover-calm.svg',
      prompt:
        'Tranquil teal pond ripples with smooth porcelain pebbles and floating sage eucalyptus leaves in soft morning mist',
      presetId: 'cover-calm-pond',
    },
    {
      src: '/images/covers/cover-calm-3.webp',
      fallbackSrc: '/images/covers/cover-calm.svg',
      prompt:
        'Quiet dusk sage-teal and soft misty lavender horizon hills with subtle botanical silhouettes and gentle moonlit glow',
      presetId: 'cover-calm-dusk',
    },
  ],
  studio: [
    {
      src: NANO_BANANA_COVERS.studio.src,
      fallbackSrc: '/images/covers/cover-studio.svg',
      prompt: NANO_BANANA_COVERS.studio.prompt,
      presetId: 'cover-studio',
    },
    {
      src: '/images/covers/cover-studio-2.webp',
      fallbackSrc: '/images/covers/cover-studio.svg',
      prompt:
        'Minimalist studio composition with deep slate indigo geometric curves, warm terracotta paper planes and soft morning sunbeam',
      presetId: 'cover-studio-planes',
    },
    {
      src: '/images/covers/cover-studio-3.webp',
      fallbackSrc: '/images/covers/cover-studio.svg',
      prompt:
        'Serene architectural reading gallery with navy-indigo arches, warm sand shadows and floating editorial paper cards',
      presetId: 'cover-studio-gallery',
    },
  ],
  spark: [
    {
      src: NANO_BANANA_COVERS.spark.src,
      fallbackSrc: '/images/covers/cover-spark.svg',
      prompt: NANO_BANANA_COVERS.spark.prompt,
      presetId: 'cover-spark',
    },
    {
      src: '/images/covers/cover-spark-2.webp',
      fallbackSrc: '/images/covers/cover-spark.svg',
      prompt:
        'Radiant sunset coral and sunlit golden amber geometric prism waves with electric indigo accents and warm studio sparkles',
      presetId: 'cover-spark-prism',
    },
    {
      src: '/images/covers/cover-spark-3.webp',
      fallbackSrc: '/images/covers/cover-spark.svg',
      prompt:
        'Expressive warm tangerine, rose-coral and amber abstract sunburst arcs with floating luminous geometric facets',
      presetId: 'cover-spark-sunburst',
    },
  ],
};

const NANO_BANANA_FALLBACK_MAP: ReadonlyMap<string, string> = new Map([
  ...Object.values(NANO_BANANA_SCENES).flatMap((item) =>
    item.fallbackSrc ? [[item.src, item.fallbackSrc] as const] : [],
  ),
  ...NANO_BANANA_AVATARS.flatMap((item) =>
    item.fallbackSrc ? [[item.src, item.fallbackSrc] as const] : [],
  ),
  ...Object.values(NANO_BANANA_COVERS).flatMap((item) =>
    item.fallbackSrc ? [[item.src, item.fallbackSrc] as const] : [],
  ),
  ...Object.values(NANO_BANANA_COVER_VARIANTS).flatMap((list) =>
    list.map((item) => [item.src, item.fallbackSrc] as const),
  ),
]);

export function resolveNanoBananaFallback(src?: string | null): string | null {
  const clean = src?.trim();
  if (!clean) return null;
  return NANO_BANANA_FALLBACK_MAP.get(clean) ?? null;
}

export function isPresetAvatarMatch(
  preset: NanoBananaPreset,
  value?: string | null,
): boolean {
  const clean = value?.trim();
  if (!clean) return false;
  return preset.src === clean || preset.fallbackSrc === clean;
}

export interface NanoBananaGenerateRequest {
  kind: NanoBananaKind;
  prompt: string;
  mood?: NanoBananaMood;
  vibe?: VibeMode;
  variantIndex?: number;
  signal?: AbortSignal;
}

export interface NanoBananaGenerateResult {
  src: string;
  prompt: string;
  source: 'local-preset' | 'remote-api';
  presetId?: string;
}

export interface NanoBananaAdapter {
  generatePreview: (
    request: NanoBananaGenerateRequest,
  ) => Promise<NanoBananaGenerateResult>;
}

function matchLocalResult(
  request: NanoBananaGenerateRequest,
): NanoBananaGenerateResult {
  if (request.kind === 'cover') {
    const resolvedVibe: VibeMode =
      request.vibe ?? (request.mood === 'extrovert' ? 'spark' : 'calm');
    const variants = NANO_BANANA_COVER_VARIANTS[resolvedVibe];
    if (request.variantIndex !== undefined) {
      const picked =
        variants[
          ((request.variantIndex % variants.length) + variants.length) %
            variants.length
        ] ?? variants[0];
      return {
        src: picked.src,
        prompt: request.prompt.trim() || picked.prompt,
        source: 'local-preset',
        presetId: picked.presetId,
      };
    }
    const query = request.prompt.trim().toLowerCase();
    const byPrompt =
      variants.find((item) => item.prompt.toLowerCase() === query) ??
      variants[0];
    return {
      src: byPrompt.src,
      prompt: request.prompt.trim() || byPrompt.prompt,
      source: 'local-preset',
      presetId: byPrompt.presetId,
    };
  }

  if (request.kind === 'scene') {
    const query = request.prompt.toLowerCase();
    const scene =
      query.includes('empty') || query.includes('trống')
        ? NANO_BANANA_SCENES.empty
        : query.includes('404') ||
            query.includes('compass') ||
            query.includes('lạc')
          ? NANO_BANANA_SCENES.notFound
          : NANO_BANANA_SCENES.authHero;
    return {
      src: scene.src,
      prompt: request.prompt.trim() || scene.prompt,
      source: 'local-preset',
      presetId: scene.id,
    };
  }

  const pool = request.mood
    ? NANO_BANANA_AVATARS.filter((item) => item.mood === request.mood)
    : NANO_BANANA_AVATARS;
  const query = request.prompt.toLowerCase();
  const matched =
    pool.find(
      (item) =>
        item.id.includes(query) || item.prompt.toLowerCase().includes(query),
    ) ??
    pool[0] ??
    NANO_BANANA_AVATARS[0];
  return {
    src: matched.src,
    prompt: request.prompt.trim() || matched.prompt,
    source: 'local-preset',
    presetId: matched.id,
  };
}

export const localNanoBananaAdapter: NanoBananaAdapter = {
  async generatePreview(request) {
    return matchLocalResult(request);
  },
};

export function createHttpNanoBananaAdapter(
  endpoint = '/api/nano-banana',
): NanoBananaAdapter {
  return {
    async generatePreview(request) {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            kind: request.kind,
            prompt: request.prompt,
            mood: request.mood,
            vibe: request.vibe,
            variantIndex: request.variantIndex,
          }),
          signal: request.signal,
        });
        if (!res.ok) {
          return localNanoBananaAdapter.generatePreview(request);
        }
        const data =
          (await res.json()) as Partial<NanoBananaGenerateResult> | null;
        if (data?.src) {
          return {
            src: data.src,
            prompt: data.prompt ?? request.prompt,
            source: 'remote-api',
            presetId: data.presetId,
          };
        }
      } catch {
        // Giữ trải nghiệm offline 100% khi chưa cấu hình endpoint sinh ảnh
      }
      return localNanoBananaAdapter.generatePreview(request);
    },
  };
}

export function generateNanoBananaPreview(
  request: NanoBananaGenerateRequest,
  adapter: NanoBananaAdapter = localNanoBananaAdapter,
): Promise<NanoBananaGenerateResult> {
  return adapter.generatePreview(request);
}
