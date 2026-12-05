# HydroTrack — "Abyss" redesign

Dark, flat, Huly-inspired UI with teal as the single accent and flowing-water motion.
Features and data logic are unchanged; only presentation, layout and navigation changed.

## Run
    npm install
    cp .env.example .env   # fill in Firebase values
    npm run dev

Fonts (Geist, Geist Mono) load from Google Fonts in `index.html` — no new npm dependencies.

## Token rename (old -> new)
| Old | New |
|---|---|
| `ink-900/800` · `ink-700/600` · `ink-500` · `ink-400` · `ink-300` | `fg` · `fg-2` · `fg-muted` · `fg-subtle` · `fg-faint` |
| `ink-50/100/200` backgrounds | `fill-1` / `fill-2` / `fill-3` |
| `ink-100` / `ink-200` borders | `line` / `line-strong` |
| `hydro-*`, `aqua-*`, `mint-*` | `teal-*` (`teal-soft`, `teal-line` for tints) |
| `sea` · `sand` · `coral` · `fog` | `ok` · `warn` · `leak` · `off` (each: DEFAULT, `fg`, `soft`, `line`) |
| `canvas` | surfaces: `canvas` · `surface` · `raised` |
| `.glass`, `.glass-strong`, `.glass-soft`, `.glass-ok/warn/leak/offline/aqua` | `.panel`, `.panel-raised`, `.panel-quiet`, `.panel-ok/warn/leak/offline/info` |
| `.btn-hydro` · `.btn-glass` · `.btn-hydro-outline` · `.btn-aqua-ghost` | `.btn-primary` · `.btn-secondary` · `.btn-outline` · `.btn-soft` (+ `.btn-ghost`) |
| `.hydro-input` | `.field` (`.field-icon`) |
| `shadow-glass(-sm/-lg)`, `shadow-brand` | `shadow-e2/e1/e3`, `shadow-teal` |
| `GlassButton`, `GlassCard`, `ui/Glass.jsx` | `Button`, `Card`, `ui/Primitives.jsx` |

## New files
- `src/components/ui/Reveal.jsx` — scroll-reveal wrapper (respects reduced motion)
- `FlowPipe` in `src/components/ui/Display.jsx` — animated flow line; speed follows the live LPM reading

## Notable changes
- Welcome: sticky bar (logo, Sign In, Sign Up only), glow + grid hero, dashboard preview built from the real `LiveFlowCard`, alternating feature rows, flowing-pipe "How it works", closing CTA.
- Dashboard shell: flat full-height collapsible rail; roomier cards and page headers.
- Live flow card: FlowPipe animation + red pulsing glow on leak. Leak banner: medium-intensity glow.
- Charts (Chart.js) restyled: teal bars, hairline grid, dark tooltip.
- Accessibility: `prefers-reduced-motion` and `prefers-reduced-transparency` respected.

## Not changed
`dispatcher/` email templates (still light-themed), `firmware/`, Firebase rules.

## Update 2 — clearer card separation
- Panels are now solid raised surfaces (`#111418` + top sheen) with a visible hairline border and a two-layer shadow, so they read against the `#090A0C` canvas.
- Line and fill tokens strengthened (`line` 11 %, `line-strong` 18 %, `fill-1/2/3` 4 / 7 / 11 %); `surface` / `raised` lifted slightly.
- Tables and mobile lists get zebra striping (zero specificity, so status tints and hover still win); table headers use `fill-2`.
- Status panels use opaque tinted surfaces instead of translucent washes.
