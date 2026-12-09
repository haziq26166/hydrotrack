/**
 * Feedback components
 *
 * Notice / FieldError (inline messages), Toast (pop-up message), Spinner (loading).
 */

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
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
  error:   { Icon: FaCircleExclamation,   cls: 'border-leak-line bg-leak-soft text-leak-fg', icon: 'text-leak-fg', role: 'alert'  },
  success: { Icon: FaCircleCheck,         cls: 'border-ok-line bg-ok-soft text-ok-fg',       icon: 'text-ok-fg',   role: 'status' },
  warning: { Icon: FaTriangleExclamation, cls: 'border-warn-line bg-warn-soft text-warn-fg',    icon: 'text-warn-fg',  role: 'status' },
  info:    { Icon: FaCircleInfo,          cls: 'border-teal-line bg-teal-soft text-teal-300',    icon: 'text-teal-300',  role: 'status' },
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
    <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-leak-fg">
      <FaTriangleExclamation size={10} className="shrink-0" />
      {children}
    </p>
  );
}

/* ============================================================
   Toast
   ============================================================ */

const TOAST_TONES = {
  success: { Icon: FaCircleCheck,         cls: 'bg-ok-soft border-ok-line text-ok-fg',       icon: 'text-ok-fg' },
  error:   { Icon: FaCircleExclamation,   cls: 'bg-leak-soft border-leak-line text-leak-fg', icon: 'text-leak-fg' },
  warning: { Icon: FaTriangleExclamation, cls: 'bg-warn-soft border-warn-line text-warn-fg',    icon: 'text-warn-fg' },
  info:    { Icon: FaCircleInfo,          cls: 'bg-teal-soft border-teal-line text-teal-300',    icon: 'text-teal-300' },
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

  /* Rendered through a portal into <body>: the page wrapper (.page-enter) keeps a
     CSS transform after its animation, which would turn "fixed" into "positioned
     relative to the page" and make the toast scroll with the content. */
  return createPortal(
    /* Floating, bottom-centre of the viewport, not attached to any other element. */
    <div className="pointer-events-none fixed inset-x-4 bottom-8 z-[70] flex justify-center pb-safe">
      {/* Solid white base so nothing behind the toast shows through; the
          status tint (translucent) is layered on top inside. */}
      <div className="pointer-events-auto max-w-md animate-toast-in rounded-xl bg-surface shadow-e3">
        <div
          role={toast.type === 'error' ? 'alert' : 'status'}
          aria-live={toast.type === 'error' ? 'assertive' : 'polite'}
          className={['flex items-center gap-2.5 rounded-xl border px-4 py-3', cls].join(' ')}
        >
          <Icon size={15} className={`shrink-0 ${icon}`} />
          <span className="text-[14px] font-semibold">{toast.message}</span>
          <button
            onClick={onClose}
            aria-label="Dismiss notification"
            className="rounded p-1 transition-colors hover:bg-fill-2"
          >
            <FaXmark size={12} />
          </button>
        </div>
      </div>
    </div>,
    document.body,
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
 *   fullscreen  covers the viewport with a dimmed backdrop
 *   label       screen-reader text (visually hidden)
 */
export function Spinner({ fullscreen = false, size = 'md', label = 'Loading' }) {
  const { box, border } = SPINNER_SIZES[size] ?? SPINNER_SIZES.md;

  const ring = (
    <div role="status" aria-live="polite" className={`relative ${box}`}>
      <div className={`absolute inset-0 rounded-full border-line-strong ${border}`} />
      <div
        className={`absolute inset-0 animate-spin rounded-full border-transparent border-t-teal-400 ${border}`}
      />
      <span className="sr-only">{label}</span>
    </div>
  );

  if (!fullscreen) return ring;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 animate-fade-in">
      {ring}
    </div>
  );
}