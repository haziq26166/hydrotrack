/**
 * Display components
 *
 * AnimatedNumber, StatTile (KPI card), StatusChip/StatusDot, StepProgress (wizard steps), WaterFill (water gauge).
 */

import { useEffect, useRef, useState } from 'react';
import { FaCheck } from 'react-icons/fa6';
import { Card } from '@/components/ui/Primitives';
import { prefersReducedMotion } from '@/hooks/useMediaQuery';

/* ============================================================
   AnimatedNumber
   ============================================================ */

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

/**
 * Count-up number. Counts from 0 on first render, then tweens smoothly
 * from the currently displayed value whenever `value` changes (ideal for
 * live sensor data). Jumps straight to the value when the user prefers
 * reduced motion.
 *
 *   value      number | null | undefined  → falls back to `fallback`
 *   decimals   fixed decimal places
 *   duration   tween length in ms
 *   prefix / suffix   plain text around the number
 */
export function AnimatedNumber({
  value,
  decimals = 0,
  duration = 900,
  prefix = '',
  suffix = '',
  fallback = '—',
  className = '',
}) {
  const target = Number(value);
  const valid =
    value !== null && value !== undefined && value !== '' && Number.isFinite(target);

  const [display, setDisplay] = useState(() =>
    valid && prefersReducedMotion() ? target : 0,
  );
  const fromRef = useRef(display);
  const rafRef = useRef(0);

  useEffect(() => {
    if (!valid) return undefined;

    if (prefersReducedMotion() || duration <= 0) {
      fromRef.current = target;
      setDisplay(target);
      return undefined;
    }

    const from = fromRef.current;
    if (from === target) return undefined;

    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const next = from + (target - from) * easeOutCubic(t);
      fromRef.current = next;
      setDisplay(next);
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafRef.current);
  }, [target, valid, duration]);

  if (!valid) return <span className={className}>{fallback}</span>;

  const formatted = display.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/* ============================================================
   StatTile
   ============================================================ */

/**
 * Compact metric tile used on the Dashboard and History pages.
 *
 *   Icon       react-icons component
 *   label      small uppercase caption
 *   value      number (animated) — ignored when `children` is given
 *   unit       text after the number
 *   decimals   decimals shown for `value`
 *   sub        small caption under the value
 *   children   custom content in place of the number (e.g. a status chip)
 */
export function StatTile({
  Icon,
  label,
  value,
  unit,
  decimals = 0,
  sub,
  children,
  className = '',
}) {
  return (
    <Card padded="md" className={`flex flex-col ${className}`}>
      <div className="flex items-center gap-2">
        {Icon && (
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded bg-teal-soft text-teal-400">
            <Icon size={11} />
          </span>
        )}
        <p className="kpi-label truncate">{label}</p>
      </div>

      <div className="mt-3 flex min-h-[2rem] items-baseline gap-1.5">
        {children ?? (
          <>
            <AnimatedNumber
              value={value}
              decimals={decimals}
              duration={600}
              className="text-2xl font-bold tracking-tight text-fg"
            />
            {unit && <span className="kpi-unit">{unit}</span>}
          </>
        )}
      </div>

      {sub && <p className="mt-1 min-h-[1rem] text-xs text-fg-muted">{sub}</p>}
    </Card>
  );
}

/* ============================================================
   StatusChip
   ============================================================ */

/* ============================================================
   STATUS MODEL — shared across the whole app
   ok      normal flow            (sea green)
   warn    attention needed       (sand)
   leak    leak detected          (dusty coral)
   offline device not reporting   (cool fog gray)
   info    neutral / informative  (aqua)
   ============================================================ */
const STATUS = {
  ok:      { chip: 'chip-ok',      dot: 'bg-ok',   label: 'Normal' },
  warn:    { chip: 'chip-warn',    dot: 'bg-warn',  label: 'Warning' },
  leak:    { chip: 'chip-leak',    dot: 'bg-leak', label: 'Leak detected' },
  offline: { chip: 'chip-offline', dot: 'bg-off',   label: 'Offline' },
  info:    { chip: 'chip-info',    dot: 'bg-teal-400',  label: 'Info' },
};

/**
 * Small status dot, optionally pulsing.
 * Used inside StatusChip and for the Dashboard nav-item leak indicator.
 */
export function StatusDot({ status = 'ok', pulse = false, className = '' }) {
  const { dot } = STATUS[status] ?? STATUS.ok;
  return (
    <span className={`relative inline-flex h-2 w-2 shrink-0 ${className}`} aria-hidden="true">
      {pulse && (
        <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${dot}`} />
      )}
      <span className={`relative inline-flex h-2 w-2 rounded-full ${dot}`} />
    </span>
  );
}

/**
 * Pill-shaped status badge.
 *   status   ok | warn | leak | offline | info
 *   label    overrides the default text
 *   pulse    animate the dot (defaults to true for `leak`)
 *   dot      show the leading dot (default true)
 */
export function StatusChip({
  status = 'ok',
  label,
  pulse,
  dot = true,
  className = '',
  children,
}) {
  const cfg = STATUS[status] ?? STATUS.ok;
  const shouldPulse = pulse ?? status === 'leak';

  return (
    <span className={`chip ${cfg.chip} ${className}`}>
      {dot && <StatusDot status={status} pulse={shouldPulse} />}
      {children ?? label ?? cfg.label}
    </span>
  );
}

/* ============================================================
   StepProgress
   ============================================================ */

/**
 * Horizontal progress indicator for multi-step dialogs.
 *
 *   steps    array of short labels, e.g. ['Device ID', 'Name', 'Household']
 *   current  zero-based index of the active step
 */
export function StepProgress({ steps, current }) {
  return (
    <ol className="flex items-center" aria-label="Progress">
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;

        return (
          <li
            key={label}
            aria-current={active ? 'step' : undefined}
            className={`flex items-center ${i < steps.length - 1 ? 'flex-1' : ''}`}
          >
            <div className="flex flex-col items-center gap-1.5">
              <span
                className={[
                  'grid h-8 w-8 place-items-center rounded-full text-xs font-bold transition-colors duration-200',
                  done
                    ? 'bg-teal-500 text-white'
                    : active
                      ? 'bg-teal-500 text-white ring-4 ring-teal-400/30'
                      : 'border border-line-strong bg-raised text-fg-subtle',
                ].join(' ')}
              >
                {done ? <FaCheck size={11} /> : i + 1}
              </span>
              <span
                className={`text-[11px] font-semibold ${
                  active || done ? 'text-fg' : 'text-fg-subtle'
                }`}
              >
                {label}
              </span>
            </div>

            {i < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={`mx-2 mb-5 h-0.5 flex-1 rounded-full transition-colors duration-200 ${
                  done ? 'bg-teal-500' : 'bg-fill-3'
                }`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

/* ============================================================
   WaterFill
   ============================================================ */

/* One seamless wave period is 600 units; the SVG holds two (1200 wide)
   and is shifted by -50% to loop without a visible seam. */
const WAVE_PATH =
  'M0 20 C 100 0, 200 0, 300 20 S 500 40, 600 20 S 800 0, 900 20 S 1100 40, 1200 20 V40 H0 Z';

/* Full class strings so Tailwind's JIT can see them. */
const WATER_TONES = {
  water: {
    body:  'from-teal-300/55 to-teal-500/70',
    front: 'text-teal-300/60',
    back:  'text-teal-200/35',
  },
  ok: {
    body:  'from-ok-fg/45 to-ok/65',
    front: 'text-ok-fg/55',
    back:  'text-ok-fg/30',
  },
  warn: {
    body:  'from-warn-fg/45 to-warn/65',
    front: 'text-warn-fg/55',
    back:  'text-warn-fg/30',
  },
  leak: {
    body:  'from-leak-fg/45 to-leak/70',
    front: 'text-leak-fg/55',
    back:  'text-leak-fg/30',
  },
  offline: {
    body:  'from-off-fg/30 to-off/45',
    front: 'text-off-fg/40',
    back:  'text-off-fg/20',
  },
};

/**
 * Animated water-level fill. Fills its parent's box (give it a size and
 * rounded corners via className) — the level rises with a smooth
 * transition and the surface gently waves.
 *
 *   level     0–100 (percent full)
 *   tone      water | ok | warn | leak | offline
 *   animated  set false to freeze the waves
 */
export function WaterFill({ level = 0, tone = 'water', animated = true, className = '' }) {
  const raw = Number(level);
  const pct = Number.isFinite(raw) ? Math.max(0, Math.min(100, raw)) : 0;
  const t = WATER_TONES[tone] ?? WATER_TONES.water;

  return (
    <div
      role="img"
      aria-label={`Water level ${Math.round(pct)} percent`}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        className="absolute inset-x-0 bottom-0 transition-[height] duration-1000 ease-out-expo"
        style={{ height: `${pct}%` }}
      >
        {pct > 0 && (
          <>
            {/* Back wave — slower, drifting the other way */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1200 40"
              preserveAspectRatio="none"
              className={`absolute -top-5 left-0 h-5 w-[200%] fill-current ${t.back} ${animated ? 'animate-wave-slow' : ''}`}
            >
              <path d={WAVE_PATH} />
            </svg>

            {/* Front wave — sits flush on top of the body */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1200 40"
              preserveAspectRatio="none"
              className={`absolute -top-3.5 left-0 h-3.5 w-[200%] fill-current ${t.front} ${animated ? 'animate-wave' : ''}`}
            >
              <path d={WAVE_PATH} />
            </svg>
          </>
        )}

        <div className={`h-full w-full bg-gradient-to-b ${t.body}`} />
      </div>
    </div>
  );
}

/* ============================================================
   EmptyState
   ============================================================ */

/*
 * One component for every "nothing here yet" panel.
 *
 *   icon         react-icons component shown in the circle / tile
 *   title        heading
 *   description  one-line explanation
 *   action       optional button (e.g. "Add your first device")
 *   variant      brand   – big hero tile with action (first-time empty state)
 *                muted   – small grey icon (filters returned no results)
 *                success – green tick (nothing wrong to show)
 *   card         wrap in a Card (true) or render bare (false)
 *   iconSize     override the variant's default icon size
 */
const EMPTY_VARIANTS = {
  brand: {
    padded: 'lg',
    wrap:   'py-14',
    box:    'h-12 w-12 rounded-lg bg-teal-500 text-white',
    icon:   20,
    title:  'mt-4 text-base',
    text:   'mx-auto mt-1.5 max-w-sm text-[13px] leading-relaxed',
  },
  muted: {
    padded: true,
    wrap:   'py-12',
    box:    'h-10 w-10 rounded-full bg-fill-1 text-fg-subtle',
    icon:   16,
    title:  'mt-3 text-sm',
    text:   'mt-1 text-xs',
  },
  success: {
    padded: true,
    wrap:   'py-12',
    box:    'h-12 w-12 rounded-full bg-ok-soft text-ok-fg',
    icon:   20,
    title:  'mt-3 text-sm',
    text:   'mx-auto mt-1 max-w-sm text-xs leading-relaxed',
  },
};

export function EmptyState({
  icon: Icon, title, description, action,
  variant = 'brand', card = true, iconSize,
}) {
  const v = EMPTY_VARIANTS[variant] ?? EMPTY_VARIANTS.brand;

  const body = (
    <>
      <span className={`mx-auto grid place-items-center ${v.box}`}>
        <Icon size={iconSize ?? v.icon} />
      </span>
      <h3 className={`${v.title} font-semibold text-fg`}>{title}</h3>
      <p className={`${v.text} text-fg-muted`}>{description}</p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </>
  );

  if (!card) return <div className={`${v.wrap} text-center`}>{body}</div>;

  return (
    <Card padded={variant === 'brand' ? 'lg' : undefined} className={`${v.wrap} text-center`}>
      {body}
    </Card>
  );
}


/* ============================================================
   FlowPipe
   ============================================================ */

const PIPE_COLOR = {
  water:   '#22BFD0',
  ok:      '#34C77B',
  warn:    '#E8A93B',
  leak:    '#EF5B52',
  offline: '#6B7684',
};

/**
 * A thin pipe with dashes travelling along it. The faster the water
 * flows, the faster the dashes move; offline or zero flow freezes them.
 *
 *   flow   litres per minute
 *   tone   water | ok | warn | leak | offline
 */
export function FlowPipe({ flow = 0, tone = 'water', className = '' }) {
  const lpm = Number(flow) || 0;
  const active = lpm > 0.05 && tone !== 'offline';
  const color = PIPE_COLOR[tone] ?? PIPE_COLOR.water;
  const seconds = Math.max(0.45, 3 - (Math.min(lpm, 12) / 12) * 2.5);

  return (
    <svg
      aria-hidden="true"
      className={`block h-2 w-full ${className}`}
      preserveAspectRatio="none"
    >
      <line x1="0" x2="100%" y1="4" y2="4" stroke={color} strokeOpacity="0.16" strokeWidth="2" strokeLinecap="round" />
      {active && (
        <line
          x1="0"
          x2="100%"
          y1="4"
          y2="4"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="6 10"
          className="animate-flow-dash"
          style={{ animationDuration: `${seconds}s` }}
        />
      )}
    </svg>
  );
}
