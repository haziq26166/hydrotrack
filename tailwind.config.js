/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      screens: { xs: '420px' },

      colors: {
        /* Legacy ramp names kept so existing classes keep working; all remapped to
           Apple-style neutrals + a single blue accent. */
        'prussian-blue': { 50:'#f0f7ff',100:'#e0efff',200:'#b8dbff',300:'#85c0fa',400:'#47a0f5',500:'#0071e3',600:'#0066cc',700:'#0058b0',800:'#004a94',900:'#003a73',950:'#002a54' },
        'space-indigo':  { 50:'#f5f5f7',100:'#ebebed',200:'#d2d2d7',300:'#b0b0b5',400:'#86868b',500:'#6e6e73',600:'#515154',700:'#424245',800:'#2d2d30',900:'#1d1d1f',950:'#000000' },
        'dusk-blue':     { 50:'#f5f5f7',100:'#ebebed',200:'#d2d2d7',300:'#b0b0b5',400:'#86868b',500:'#6e6e73',600:'#515154',700:'#424245',800:'#2d2d30',900:'#1d1d1f',950:'#000000' },
        'tropical-teal': { 50:'#f0f7ff',100:'#e0efff',200:'#b8dbff',300:'#85c0fa',400:'#47a0f5',500:'#0071e3',600:'#0066cc',700:'#0058b0',800:'#004a94',900:'#003a73',950:'#002a54' },
        'neon-ice':      { 50:'#f0f7ff',100:'#e0efff',200:'#b8dbff',300:'#85c0fa',400:'#47a0f5',500:'#0071e3',600:'#0066cc',700:'#0058b0',800:'#004a94',900:'#003a73',950:'#002a54' },

        /* Surfaces: app canvas is Apple light grey, cards are solid white */
        canvas:  '#f5f5f7',
        surface: '#ffffff',
        raised:  '#ffffff',
        ink:     { DEFAULT: '#000000', 2: '#1d1d1f', 3: '#2d2d30' },   /* dark sections */

        /* Foreground hierarchy. All of DEFAULT / 2 / muted / subtle are >= 4.5:1 on every surface the app uses
           (white, #f5f5f7, and their hover / tinted fills) — verified by `npm run check:contrast`.
           `faint` is ~3.5:1: use it for decorative icons ONLY, never for text. */
        fg: { DEFAULT: '#1d1d1f', 2: '#424245', muted: '#515154', subtle: '#636366', faint: '#86868b' },

        /* Hairlines: DEFAULT = dividers / nested items, card = outer edge of cards, lists and panels */
        line: { DEFAULT: 'rgba(0, 0, 0, 0.10)', strong: 'rgba(0, 0, 0, 0.16)', card: 'rgba(0, 0, 0, 0.16)' },

        /* Subtle fills */
        fill: { 1: 'rgba(0, 0, 0, 0.03)', 2: 'rgba(0, 0, 0, 0.05)', 3: 'rgba(0, 0, 0, 0.08)' },

        /* Accent. Name kept as "teal" for compatibility. 300 = text-safe link blue (AA on white AND on its own 10% tint). */
        teal: {
          50: '#f0f7ff', 100: '#e0efff', 200: '#004a94', 300: '#005fc2', 400: '#0071e3', 500: '#0071e3', 600: '#0066cc',
          700: '#a9d1fa', 800: '#7ab8f5', 900: '#47a0f5',
          DEFAULT: '#0071e3', soft: 'rgba(0, 113, 227, 0.10)', line: 'rgba(0, 113, 227, 0.28)',
        },

        /* Chart marks (graphics need >= 3:1 on white). Keep in sync with the constants in src/pages/History.jsx */
        chart: { bar: '#4f94e3', 'bar-hover': '#2a78d6', now: '#0058b0' },

        /* Status palette (Apple system colours; fg = AA text colour on white) */
        ok:    { DEFAULT: '#34c759', fg: '#17692f', soft: 'rgba(52, 199, 89, 0.12)',  line: 'rgba(52, 199, 89, 0.35)' },
        warn:  { DEFAULT: '#ff9f0a', fg: '#9a5a00', soft: 'rgba(255, 159, 10, 0.13)', line: 'rgba(255, 159, 10, 0.40)' },
        leak:  { DEFAULT: '#ff3b30', fg: '#c40013', soft: 'rgba(255, 59, 48, 0.09)',  line: 'rgba(255, 59, 48, 0.32)' },
        off:   { DEFAULT: '#8e8e93', fg: '#636366', soft: 'rgba(142, 142, 147, 0.14)', line: 'rgba(142, 142, 147, 0.34)' },
        night: { DEFAULT: '#5e5ce6', fg: '#4846c8', soft: 'rgba(94, 92, 230, 0.12)',  line: 'rgba(94, 92, 230, 0.32)' },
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
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', '"SF Pro Text"', '"Segoe UI"', 'Roboto', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"SF Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },

      borderRadius: {
        md: '10px', lg: '14px', xl: '18px', '2xl': '22px', '3xl': '28px', '4xl': '36px',
      },

      boxShadow: {
        e1: '0 1px 2px rgba(0, 0, 0, 0.06)',
        e2: '0 4px 16px rgba(0, 0, 0, 0.08)',
        e3: '0 12px 40px rgba(0, 0, 0, 0.14)',
        teal: '0 1px 2px rgba(0, 0, 0, 0.10)',
        'teal-lg': '0 4px 16px rgba(0, 0, 0, 0.12)',
        leak: '0 0 0 1px rgba(255, 59, 48, 0.35)',
      },

      transitionTimingFunction: { 'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)' },

      keyframes: {
        'pulse-alert': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(239, 91, 82, 0.45)' },
          '50%':      { boxShadow: '0 0 0 6px rgba(239, 91, 82, 0)' },
        },
        'leak-glow': {
          '0%, 100%': { boxShadow: '0 0 0 1px rgba(255, 59, 48, 0.30)' },
          '50%':      { boxShadow: '0 0 0 1px rgba(255, 59, 48, 0.60)' },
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
      },
    },
  },
  plugins: [],
};
