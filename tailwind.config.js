/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      screens: { xs: '420px' },

      colors: {
        /* Full custom ramps (hex values so Tailwind /opacity modifiers like /20 work) */
        'prussian-blue': {
          50:  '#ebeefa',
          100: '#d6def5',
          200: '#aebdea',
          300: '#859ce0',
          400: '#5d7bd5',
          500: '#345acb',
          600: '#2a48a2',
          700: '#1f367a',
          800: '#152451',
          900: '#0a1229',
          950: '#070d1c',
        },
        'space-indigo': {
          50:  '#edf0f7',
          100: '#dbe0f0',
          200: '#b8c2e0',
          300: '#94a3d1',
          400: '#7085c2',
          500: '#4d66b3',
          600: '#3d528f',
          700: '#2e3d6b',
          800: '#1f2947',
          900: '#0f1424',
          950: '#0b0e19',
        },
        'dusk-blue': {
          50:  '#eef2f6',
          100: '#dee5ed',
          200: '#bdcadb',
          300: '#9cb0c9',
          400: '#7a96b8',
          500: '#597ca6',
          600: '#476385',
          700: '#364a63',
          800: '#243142',
          900: '#121921',
          950: '#0c1117',
        },
        'tropical-teal': {
          50:  '#edf8f8',
          100: '#daf1f0',
          200: '#b6e2e2',
          300: '#91d4d3',
          400: '#6cc6c4',
          500: '#47b8b6',
          600: '#399391',
          700: '#2b6e6d',
          800: '#1d4949',
          900: '#0e2524',
          950: '#0a1a19',
        },
        'neon-ice': {
          50:  '#e5fffb',
          100: '#ccfff7',
          200: '#99fff0',
          300: '#66ffe8',
          400: '#33ffe0',
          500: '#00ffd9',
          600: '#00ccad',
          700: '#009982',
          800: '#006657',
          900: '#00332b',
          950: '#00241e',
        },

        /* Semantic dark-mode surfaces anchored by space-indigo & prussian-blue */
        canvas:  '#0b0e19',
        surface: '#0f1424',
        raised:  '#152451',

        /* Foreground hierarchy */
        fg: {
          DEFAULT: '#edf0f7',
          2:       '#dbe0f0',
          muted:   '#b8c2e0',
          subtle:  '#94a3d1',
          faint:   '#7085c2',
        },

        /* Hairline borders */
        line: {
          DEFAULT: 'rgba(184, 194, 224, 0.12)',
          strong:  'rgba(184, 194, 224, 0.20)',
        },

        /* Subtle fills */
        fill: {
          1: 'rgba(112, 133, 194, 0.05)',
          2: 'rgba(112, 133, 194, 0.10)',
          3: 'rgba(112, 133, 194, 0.16)',
        },

        /* Primary brand alias: neon-ice + tropical-teal blend */
        teal: {
          50:  '#e5fffb',
          100: '#ccfff7',
          200: '#99fff0',
          300: '#66ffe8',
          400: '#33ffe0',
          500: '#00ffd9',
          600: '#00ccad',
          700: '#2b6e6d',
          800: '#1d4949',
          900: '#0e2524',
          DEFAULT: '#00ffd9',
          soft: 'rgba(0, 255, 217, 0.12)',
          line: 'rgba(0, 255, 217, 0.34)',
        },

        /* Distinct semantic status palette */
        ok:   { DEFAULT: '#34C77B', fg: '#6FE0A2', soft: 'rgba(52, 199, 123, 0.12)',  line: 'rgba(52, 199, 123, 0.32)' },
        warn: { DEFAULT: '#E8A93B', fg: '#F4C46B', soft: 'rgba(232, 169, 59, 0.12)',  line: 'rgba(232, 169, 59, 0.34)' },
        leak: { DEFAULT: '#EF5B52', fg: '#FF8F86', soft: 'rgba(239, 91, 82, 0.14)',   line: 'rgba(239, 91, 82, 0.38)' },
        off:  { DEFAULT: '#7a96b8', fg: '#bdcadb', soft: 'rgba(122, 150, 184, 0.12)', line: 'rgba(122, 150, 184, 0.26)' },
        night: { DEFAULT: '#859ce0', fg: '#aebdea', soft: 'rgba(133, 156, 224, 0.14)', line: 'rgba(133, 156, 224, 0.36)' },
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
        e1: '0 1px 2px rgba(7, 13, 28, 0.55)',
        e2: '0 8px 24px -8px rgba(7, 13, 28, 0.70)',
        e3: '0 24px 56px -16px rgba(7, 13, 28, 0.85)',
        teal: '0 0 0 1px rgba(0, 255, 217, 0.35), 0 8px 24px -10px rgba(0, 255, 217, 0.45)',
        'teal-lg': '0 0 0 1px rgba(0, 255, 217, 0.45), 0 18px 48px -14px rgba(0, 255, 217, 0.55)',
        leak: '0 0 0 1px rgba(239, 91, 82, 0.4), 0 10px 40px -12px rgba(239, 91, 82, 0.55)',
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
