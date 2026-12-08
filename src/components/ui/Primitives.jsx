/**
 * Primitives
 *
 * Button (all buttons) and Card (all panels).
 */

import { FaCircleNotch } from 'react-icons/fa6';

/* ============================================================
   Button
   ============================================================ */

/**
 * Unified button component (flat, compact).
 *
 * Variants
 *   primary   — solid teal (default)
 *   ghost     — neutral, bordered
 *   google    — neutral, bordered, full width (login / register)
 *   outline   — transparent with a hairline border
 *   aqua      — soft teal accent
 *   danger    — red for destructive actions
 *
 * Sizes
 *   sm        — 28 px, used in table rows
 *   md        — 36 px, default
 *   lg        — 40 px, primary CTAs
 *   icon      — 36 px square, icon-only (pass aria-label!)
 */
const VARIANT_CLS = {
  primary: 'btn-primary',
  ghost:   'btn-secondary',
  google:  'btn-google',
  outline: 'btn-outline',
  aqua:    'btn-soft',
  danger:  'btn-danger',
};

const SIZE_CLS = {
  sm:   '!h-7 !px-2.5 text-xs',
  md:   '',
  lg:   '!h-10 !px-5 text-sm',
  icon: '!h-9 !w-9 !p-0 shrink-0',
};

export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  className = '',
  children,
  ...rest
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={[
        VARIANT_CLS[variant] ?? VARIANT_CLS.primary,
        SIZE_CLS[size] ?? SIZE_CLS.md,
        fullWidth ? 'w-full' : '',
        className,
      ].join(' ')}
      {...rest}
    >
      {loading ? <FaCircleNotch size={13} className="animate-spin" /> : leftIcon}
      {children}
      {!loading && rightIcon}
    </button>
  );
}

/* ============================================================
   Card
   ============================================================ */

/**
 * Flat panel: a visible hairline border (line-card) over a solid white fill, softly rounded corners.
 *
 * variant   default | strong | soft            → surface style
 *           ok | warn | leak | offline | aqua  → tinted status panel
 * padded    true (p-4) | false | 'sm' | 'md' | 'lg'
 * interactive  border turns accent-blue on hover (for clickable panels)
 */
const VARIANTS = {
  default: 'panel',
  strong:  'panel-raised',
  soft:    'panel-quiet',
  ok:      'panel-ok',
  warn:    'panel-warn',
  leak:    'panel-leak',
  offline: 'panel-offline',
  aqua:    'panel-info',
};

const PADDING = {
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
};

export function Card({
  as: Tag = 'div',
  variant = 'default',
  padded = true,
  interactive = false,
  className = '',
  children,
  ...rest
}) {
  const paddingCls =
    padded === true ? 'p-4' : typeof padded === 'string' ? (PADDING[padded] ?? 'p-4') : '';

  return (
    <Tag
      className={[
        'rounded-lg',
        VARIANTS[variant] ?? VARIANTS.default,
        paddingCls,
        interactive ? 'transition-[box-shadow,border-color] duration-150 hover:border-teal-line hover:bg-fill-1' : '',
        className,
      ].join(' ')}
      {...rest}
    >
      {children}
    </Tag>
  );
}
