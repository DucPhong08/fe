import { extendTailwindMerge } from 'tailwind-merge';

export type ClassValue = string | number | boolean | null | undefined;

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      rounded: [{ rounded: ['card', 'control'] }],
      shadow: [
        {
          shadow: [
            'card',
            'popover',
            'modal',
            'segment-track',
            'segment-thumb',
          ],
        },
      ],
      'text-color': [
        {
          text: [
            'foreground',
            'muted',
            'primary',
            'primary-foreground',
            'secondary',
            'cat-1',
            'cat-2',
            'cat-3',
            'cat-4',
            'cat-5',
            'cat-6',
          ],
        },
      ],
      'border-color': [{ border: ['DEFAULT', 'strong', 'border-strong', 'focus'] }],
      'ring-color': [{ ring: ['focus', 'focus-ring'] }],
    },
  },
});

export function cn(...inputs: ClassValue[]): string {
  const classes: string[] = [];
  for (const item of inputs) {
    if (typeof item === 'string' && item.trim()) classes.push(item.trim());
  }
  return classes.length ? twMerge(classes.join(' ')) : '';
}
