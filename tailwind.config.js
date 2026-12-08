/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      screens: { xs: '420px' },

      colors: {
        /* Light-mode ramps (50 = lightest ... 950 = darkest). Same names as before,
           new values: navy / blue-grey / teal / aqua on a pale aqua canvas. */
        'prussian-blue': {
          50:  '#eef3fc', 100: '#dbe6f8', 200: '#b9cdf1', 300: '#8eaee6', 400: '#6a8fda',
          500: '#4a72cb', 600: '#3a5aa8', 700: '#2e4684', 800: '#233462', 900: '#192446', 950: '#101830',
        },
        'space-indigo': {
          50:  '#f2f6fa', 100: '#e3ecf3', 200: '#c8d8e5', 300: '#a3bbd0', 400: '#7b98b3',
          500: '#587792', 600: '#42596f', 700: '#31465a', 800: '#21374a', 900: '#12304a', 950: '#0c2d48',
        },
        'dusk-blue': {
          50:  '#f1f6f9', 100: '#e1ecf1', 200: '#c5d9e3', 300: '#a1bfcf', 400: '#7ea3b8',
          500: '#5f869d', 600: '#4a6b80', 700: '#385266', 800: '#283c4d', 900: '#1b2b38', 950: '#111c26',
        },
        'tropical-teal': {
          50:  '#edf8f8', 100: '#daf1f0', 200: '#b6e2e2', 300: '#8fd0d2', 400: '#5fb9bd',
          500: '#3a9ea4', 600: '#2c8189', 700: '#25666d', 800: '#1e4c52', 900: '#173a3f', 950: '#0e2428',
        },
        'neon-ice': {
          50:  '#e6fafb', 100: '#c9f2f5', 200: '#9ae6ec', 300: '#5fd3dc', 400: '#2bbac5',
          500: '#0f9aa6', 600: '#0b7f8b', 700: '#0a6671', 800: '#0a4d57', 900: '#08363d', 950: '#052428',
        },

        /* Semantic surfaces: pale aqua canvas + translucent white glass */
        canvas:  '#e6f4f7',
        surface: 'rgba(255, 255, 255, 0.62)',
        raised:  'rgba(255, 255, 255, 0.82)',

        /* Foreground hierarchy (navy -> blue-grey) */
        fg: {
          DEFAULT: '#0c2d48',
          2:       '#1d4560',
          muted:   '#4d6b85',
          subtle:  '#6e8aa1',
          faint:   '#93a9bb',
        },

        /* Hairline borders */
        line: {
          DEFAULT: 'rgba(40, 100, 125, 0.12)',
          strong:  'rgba(40, 100, 125, 0.20)',
        },

        /* Subtle fills (white glass on light backgrounds) */
        fill: {
          1: 'rgba(255, 255, 255, 0.55)',
          2: 'rgba(255, 255, 255, 0.80)',
          3: 'rgba(14, 110, 125, 0.12)',
        },

        /* Primary brand alias. On a light theme the text shades (200-400) are the DARK
           teals and 700-900 are the pale ones, so existing classes such as text-teal-300
           (links), hover:text-teal-200 and bg-teal-700/70 (muted bars) keep working. */
        teal: {
          50:  '#e9f8f9',
          100: '#d0eef0',
          200: '#0a5f6a',
          300: '#0b7580',
          400: '#0f929c',
          500: '#0e8a94',
          600: '#0b7f8b',
          700: '#8ccdd2',
          800: '#5fb3ba',
          900: '#2f8f98',
          DEFAULT: '#0f929c',
          soft: 'rgba(15, 146, 156, 0.12)',
          line: 'rgba(15, 146, 156, 0.30)',
        },

        /* Distinct semantic status palette (fg = readable text colour on light glass) */
        ok:   { DEFAULT: '#22a06b', fg: '#13744a', soft: 'rgba(34, 160, 107, 0.12)',  line: 'rgba(34, 160, 107, 0.32)' },
        warn: { DEFAULT: '#d98a14', fg: '#8a5a06', soft: 'rgba(225, 154, 30, 0.14)',  line: 'rgba(225, 154, 30, 0.38)' },
        leak: { DEFAULT: '#e5534b', fg: '#b8332b', soft: 'rgba(229, 83, 75, 0.10)',   line: 'rgba(229, 83, 75, 0.34)' },
        off:  { DEFAULT: '#7089a0', fg: '#4b667d', soft: 'rgba(125, 151, 173, 0.14)', line: 'rgba(125, 151, 173, 0.34)' },
        night: { DEFAULT: '#6b86d6', fg: '#3f58ab', soft: 'rgba(107, 134, 214, 0.13)', line: 'rgba(107, 134, 214, 0.34)' },
      },

      /* +1px on the small/body steps for readability (Tailwind defaults are 12/14/16/18/20/24) */
      fontSize: {
        xs:   ['0.8125rem', { lineHeight: '1.125rem' }], // 13px
        sm:   ['0.9375rem', { lineHeight: '1.375rem' }], // 15px
        base: ['1.0625rem', { lineHeight: '1.625rem' }], // 17px
        lg:   ['1.1875rem', { lineHeight: '1.75rem' }],  // 19px
        xl:   ['1.3125rem', { lineHeight: '1.75rem' }],  // 21px
        '2xl':['1.5625rem', { lineHeight: '2rem' }],     // 25px
      },

      fontFamily: {
        sans: ['Geist', 'Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },

      borderRadius: {
        md: '8px',
        lg: '14px',
        xl: '12px',
        '2xl': '18px',
        '3xl': '24px',
        '4xl': '32px',
      },

      boxShadow: {
        e1: '0 1px 2px rgba(11, 95, 110, 0.10)',
        e2: '0 8px 28px -10px rgba(11, 95, 110, 0.20)',
        e3: '0 24px 60px -18px rgba(11, 95, 110, 0.30)',
        teal: '0 0 0 1px rgba(15, 146, 156, 0.25), 0 10px 26px -10px rgba(11, 117, 128, 0.50)',
        'teal-lg': '0 0 0 1px rgba(15, 146, 156, 0.35), 0 18px 44px -14px rgba(11, 117, 128, 0.55)',
        leak: '0 0 0 1px rgba(229, 83, 75, 0.35), 0 10px 36px -12px rgba(229, 83, 75, 0.40)',
      },

      transitionTimingFunction: { 'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)' },

      keyframes: {
        'pulse-alert': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(239, 91, 82, 0.45)' },
          '50%':      { boxShadow: '0 0 0 6px rgba(239, 91, 82, 0)' },
        },
        'leak-glow': {
          '0%, 100%': { boxShadow: '0 0 0 1px rgba(239, 91, 82, 0.30), 0 10px 36px -14px rgba(239, 91, 82, 0.30)' },
          '50%':      { boxShadow: '0 0 0 1px rgba(239, 91, 82, 0.55), 0 10px 44px -10px rgba(239, 91, 82, 0.55)' },
        },
        'fade-in':      { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        'fade-in-up':   { '0%': { opacity: '0', transform: 'translateY(8px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'scale-in':     { '0%': { opacity: '0', transform: 'scale(0.98)' }, '100%': { opacity: '1', transform: 'scale(1)' } },
        'slide-in-left':{ '0%': { transform: 'translateX(-100%)' }, '100%': { transform: 'translateX(0)' } },
        'toast-in':     { '0%': { opacity: '0', transform: 'translateY(8px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        wave:    { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        'flow-dash': { '0%': { strokeDashoffset: '48' }, '100%': { strokeDashoffset: '0' } },
        'glow-drift': {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) scale(1)' },
          '50%':      { transform: 'translate3d(2%, -3%, 0) scale(1.08)' },
        },
        'live-ping': { '0%': { transform: 'scale(1)', opacity: '0.7' }, '100%': { transform: 'scale(2.6)', opacity: '0' } },
        'rise-in':   { '0%': { opacity: '0', transform: 'translateY(24px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
      },
      animation: {
        'pulse-alert':   'pulse-alert 2.2s ease-out infinite',
        'leak-glow':     'leak-glow 2.4s ease-in-out infinite',
        'fade-in':       'fade-in 0.2s ease-out both',
        'fade-in-up':    'fade-in-up 0.35s cubic-bezier(0.16, 1, 0.3, 1) both',
        'scale-in':      'scale-in 0.18s ease-out both',
        'slide-in-left': 'slide-in-left 0.25s cubic-bezier(0.16, 1, 0.3, 1) both',
        'toast-in':      'toast-in 0.2s ease-out both',
        wave:            'wave 7s linear infinite',
        'wave-slow':     'wave 12s linear infinite reverse',
        shimmer:         'shimmer 1.8s linear infinite',
        'flow-dash':     'flow-dash 1.6s linear infinite',
        'flow-dash-slow':'flow-dash 3.2s linear infinite',
        'glow-drift':    'glow-drift 14s ease-in-out infinite',
        'live-ping':     'live-ping 1.8s cubic-bezier(0, 0, 0.2, 1) infinite',
        'rise-in':       'rise-in 0.7s cubic-bezier(0.16, 1, 0.3, 1) both',
      },
    },
  },
  plugins: [],
};