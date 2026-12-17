import type { Config } from 'tailwindcss';

const alphaVar = (token: string): string =>
  `color-mix(in srgb, var(${token}) calc(<alpha-value> * 100%), transparent)`;

const config: Config = {
  darkMode: [
    'selector',
    ':where(.dark, .force-dark):not(:where(.force-light, .force-light *))',
  ],
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--app-font)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      opacity: {
        '3': '0.03',
        '4': '0.04',
        '8': '0.08',
        '15': '0.15',
        '45': '0.45',
      },
      colors: {
        primary: {
          DEFAULT: alphaVar('--primary'),
          hover: alphaVar('--primary-hover'),
          foreground: alphaVar('--primary-foreground'),
          light: 'var(--primary-light)',
        },
        background: {
          DEFAULT: alphaVar('--background'),
          hover: alphaVar('--background-hover'),
        },
        surface: {
          DEFAULT: alphaVar('--surface'),
          hover: alphaVar('--surface-hover'),
          overlay: alphaVar('--surface-overlay'),
        },
        'item-hover': alphaVar('--item-hover'),
        foreground: alphaVar('--foreground'),
        muted: alphaVar('--muted'),
        border: {
          DEFAULT: alphaVar('--border'),
          strong: alphaVar('--border-strong'),
        },
        'tab-rail': 'var(--tab-rail)',
        'tab-selected': 'var(--tab-selected)',
        'chart-fill': alphaVar('--chart-fill'),
        'cat-1': alphaVar('--cat-1'),
        'cat-2': alphaVar('--cat-2'),
        'cat-3': alphaVar('--cat-3'),
        'cat-4': alphaVar('--cat-4'),
        'cat-5': alphaVar('--cat-5'),
        'cat-6': alphaVar('--cat-6'),
        'accent-to': alphaVar('--accent-to'),
        secondary: {
          DEFAULT: alphaVar('--secondary'),
          hover: alphaVar('--secondary-hover'),
        },
        'button-hover': 'var(--button-hover)',
      },
      borderColor: {
        DEFAULT: 'var(--border)',
        focus: 'var(--border-focus)',
      },
      ringColor: {
        focus: 'var(--ring-focus)',
        'focus-ring': 'var(--border-focus)',
      },
      boxShadow: {
        card: 'var(--elevation-card)',
        popover: 'var(--elevation-popover)',
        modal: 'var(--elevation-modal)',
        'segment-track': 'var(--shadow-segment-track)',
        'segment-thumb': 'var(--shadow-segment-thumb)',
      },
      borderRadius: {
        DEFAULT: 'var(--radius)',
        card: 'var(--radius)',
        control: 'var(--radius-control)',
      },
      keyframes: {
        'progress-slide': {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(300%)' },
        },
      },
      animation: {
        'progress-slide': 'progress-slide 1.2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
