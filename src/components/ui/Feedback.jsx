/**
 * Feedback components
 *
 * Notice / FieldError (inline messages), Toast (pop-up message), Spinner (loading).
 */

import { useEffect, useRef } from 'react';
import {
  FaCircleCheck,
  FaCircleExclamation,
  FaTriangleExclamation,
  FaCircleInfo,
  FaXmark,
} from 'react-icons/fa6';

/* ============================================================
   Notice
   ============================================================ */

const NOTICE_TONES = {
  error:   { Icon: FaCircleExclamation,   cls: 'border-coral-200 bg-coral-50/80 text-coral-700', icon: 'text-coral-500', role: 'alert'  },
  success: { Icon: FaCircleCheck,         cls: 'border-sea-200 bg-sea-50/80 text-sea-700',       icon: 'text-sea-500',   role: 'status' },
  warning: { Icon: FaTriangleExclamation, cls: 'border-sand-200 bg-sand-50/80 text-sand-800',    icon: 'text-sand-500',  role: 'status' },
  info:    { Icon: FaCircleInfo,          cls: 'border-aqua-200 bg-aqua-50/80 text-aqua-900',    icon: 'text-aqua-600',  role: 'status' },
};

/**
 * Inline message box for forms and settings panels.
 *   tone   error | success | warning | info
 *   title  optional bold first line
 */
export function Notice({ tone = 'info', title, children, className = '' }) {
  const { Icon, cls, icon, role } = NOTICE_TONES[tone] ?? NOTICE_TONES.info;

  return (
    <div
      role={role}
      className={`flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm ${cls} ${className}`}
    >
      <Icon size={15} className={`mt-0.5 shrink-0 ${icon}`} />
      <div className="min-w-0 leading-relaxed">
        {title && <p className="font-bold">{title}</p>}
        <div className={title ? 'mt-0.5' : ''}>{children}</div>
      </div>
    </div>
  );
}

/** Small validation message shown under a single field. */
export function FieldError({ children }) {
  return (
    <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-coral-600">
      <FaTriangleExclamation size={10} className="shrink-0" />
      {children}
    </p>
  );
}

/* ============================================================
   Toast
   ============================================================ */

const TOAST_TONES = {
  success: { Icon: FaCircleCheck,         cls: 'bg-sea-50/75 border-sea-200/80 text-sea-800',       icon: 'text-sea-500' },
  error:   { Icon: FaCircleExclamation,   cls: 'bg-coral-50/80 border-coral-200/80 text-coral-800', icon: 'text-coral-500' },
  warning: { Icon: FaTriangleExclamation, cls: 'bg-sand-50/80 border-sand-200/80 text-sand-800',    icon: 'text-sand-500' },
  info:    { Icon: FaCircleInfo,          cls: 'bg-aqua-50/75 border-aqua-200/80 text-aqua-900',    icon: 'text-aqua-600' },
};

/**
 * toast = { type: 'success' | 'error' | 'warning' | 'info', message: string } | null
 */
export function Toast({ toast, onClose, duration = 3500 }) {
  /* Keep the latest onClose in a ref so a new inline callback on each
     parent render doesn't restart the auto-dismiss timer. */
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => closeRef.current?.(), duration);
    return () => clearTimeout(t);
  }, [toast, duration]);

  if (!toast) return null;

  const { Icon, cls, icon } = TOAST_TONES[toast.type] ?? TOAST_TONES.info;

  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-4 z-[70] flex justify-center pb-safe sm:inset-x-auto sm:bottom-5 sm:right-5 sm:justify-end">
      <div
        role={toast.type === 'error' ? 'alert' : 'status'}
        aria-live={toast.type === 'error' ? 'assertive' : 'polite'}
        className={[
          'pointer-events-auto flex max-w-md items-center gap-2.5 rounded-lg border px-3 py-2.5',
          'shadow-glass-lg backdrop-blur-xl backdrop-saturate-150 animate-toast-in',
          cls,
        ].join(' ')}
      >
        <Icon size={15} className={`shrink-0 ${icon}`} />
        <span className="text-[13px] font-semibold">{toast.message}</span>
        <button
          onClick={onClose}
          aria-label="Dismiss notification"
          className="rounded p-1 transition-colors hover:bg-black/5"
        >
          <FaXmark size={12} />
        </button>
      </div>
    </div>
  );
}

/* ============================================================
   Spinner
   ============================================================ */

const SPINNER_SIZES = {
  sm: { box: 'h-6 w-6',   border: 'border-2' },
  md: { box: 'h-12 w-12', border: 'border-4' },
  lg: { box: 'h-16 w-16', border: 'border-4' },
};

/**
 * Loading ring.
 *   size        sm | md | lg
 *   fullscreen  covers the viewport with a frosted aqua backdrop
 *   label       screen-reader text (visually hidden)
 */
export function Spinner({ fullscreen = false, size = 'md', label = 'Loading' }) {
  const { box, border } = SPINNER_SIZES[size] ?? SPINNER_SIZES.md;

  const ring = (
    <div role="status" aria-live="polite" className={`relative ${box}`}>
      <div className={`absolute inset-0 rounded-full border-aqua-200/60 ${border}`} />
      <div
        className={`absolute inset-0 animate-spin rounded-full border-transparent border-t-hydro ${border}`}
      />
      <span className="sr-only">{label}</span>
    </div>
  );

  if (!fullscreen) return ring;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-white/35 backdrop-blur-lg animate-fade-in">
      {ring}
    </div>
  );
}
