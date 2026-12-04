import type { Config } from 'tailwindcss';

// Semantic tokens are wired to CSS variables in src/app/theme.css
// (DESIGN_GUIDELINES section 9). Variables hold space-separated RGB channels so
// alpha modifiers (`bg-primary/90`, `bg-overlay/50`) generate real CSS.
// Components use semantic classes only.
const c = (name: string) => `rgb(var(--color-${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: c('primary'),
          hover: c('primary-hover'),
          active: c('primary-active'),
          fg: c('primary-fg'),
          subtle: c('primary-subtle'),
          soft: c('primary-soft'),
        },
        'accent-mint': c('accent-mint'),
        'accent-gold': c('accent-gold'),
        bg: c('bg'),
        surface: {
          DEFAULT: c('surface'),
          muted: c('surface-muted'),
        },
        fg: {
          DEFAULT: c('fg'),
          body: c('fg-body'),
          muted: c('fg-muted'),
          subtle: c('fg-subtle'),
        },
        border: {
          DEFAULT: c('border'),
          strong: c('border-strong'),
        },
        success: { DEFAULT: c('success'), subtle: c('success-subtle') },
        warning: {
          DEFAULT: c('warning'),
          solid: c('warning-solid'),
          subtle: c('warning-subtle'),
        },
        danger: { DEFAULT: c('danger'), subtle: c('danger-subtle') },
        info: { DEFAULT: c('info'), subtle: c('info-subtle') },
        sidebar: {
          DEFAULT: c('sidebar'),
          active: c('sidebar-active'),
          'fg-muted': c('sidebar-fg-muted'),
        },
        overlay: c('overlay'),
      },
      // Unprefixed `border` uses the decorative border token, not gray-200.
      borderColor: ({ theme }) => ({
        ...(theme('colors') as Record<string, unknown>),
        DEFAULT: c('border'),
      }),
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
        xl: 'var(--radius-xl)',
      },
      fontFamily: {
        sans: [
          "'Inter Variable'",
          'ui-sans-serif',
          '-apple-system',
          "'Segoe UI'",
          'Roboto',
          "'Helvetica Neue'",
          'Arial',
          'sans-serif',
        ],
      },
      // Named type scale (B-visual 3.1). Use these names; no ad-hoc text-[Npx].
      fontSize: {
        display: [
          '2.5rem',
          { lineHeight: '2.75rem', letterSpacing: '-0.02em', fontWeight: '600' },
        ],
        h1: [
          '1.5rem',
          { lineHeight: '2rem', letterSpacing: '-0.015em', fontWeight: '600' },
        ],
        h2: [
          '1rem',
          { lineHeight: '1.5rem', letterSpacing: '-0.005em', fontWeight: '600' },
        ],
        h3: ['0.875rem', { lineHeight: '1.25rem', fontWeight: '600' }],
        'body-lg': ['1rem', { lineHeight: '1.5rem', fontWeight: '400' }],
        body: ['0.875rem', { lineHeight: '1.25rem', fontWeight: '400' }],
        label: ['0.8125rem', { lineHeight: '1rem', fontWeight: '500' }],
        caption: ['0.75rem', { lineHeight: '1rem', fontWeight: '500' }],
        overline: [
          '0.6875rem',
          { lineHeight: '1rem', letterSpacing: '0.06em', fontWeight: '600' },
        ],
        metric: [
          '1.75rem',
          { lineHeight: '2rem', letterSpacing: '-0.02em', fontWeight: '600' },
        ],
      },
      // Elevation: cards have no resting shadow; shadows mean "floating".
      boxShadow: {
        xs: '0 1px 2px 0 rgb(27 26 23 / 0.05)',
        sm: '0 1px 3px 0 rgb(27 26 23 / 0.08), 0 1px 2px -1px rgb(27 26 23 / 0.06)',
        md: '0 6px 16px -4px rgb(27 26 23 / 0.12), 0 2px 6px -2px rgb(27 26 23 / 0.06)',
        lg: '0 20px 40px -12px rgb(27 26 23 / 0.22), 0 6px 14px -8px rgb(27 26 23 / 0.10)',
      },
      zIndex: {
        header: '20',
        drawer: '40',
        dialog: '50',
        palette: '60',
        tour: '70',
        toast: '80',
      },
      ringOffsetColor: {
        bg: c('bg'),
        surface: c('surface'),
        sidebar: c('sidebar'),
      },
    },
  },
  plugins: [],
} satisfies Config;
