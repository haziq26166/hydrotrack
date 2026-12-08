/**
 * Modal dialogs
 *
 * Modal (base dialog) and ConfirmDialog (yes/no prompt built on it).
 */

import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { FaXmark, FaTriangleExclamation } from 'react-icons/fa6';
import { Button } from '@/components/ui/Primitives';

/* ============================================================
   Modal
   ============================================================ */

const SIZES = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-xl',
};

const FOCUSABLE =
  'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * Centered dialog (all screen sizes).
 *
 * Props
 *   open, onClose
 *   title, description   optional header text
 *   size                 sm | md | lg
 *   footer               optional node pinned under the content
 *   hideClose            hide the corner ✕ button
 *   closeOnBackdrop      click outside to close (default true)
 *
 * Handles: portal rendering, Esc to close, body scroll lock,
 * focus trap and focus restore, aria-modal semantics.
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  size = 'md',
  footer,
  hideClose = false,
  closeOnBackdrop = true,
  className = '',
  children,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descId = useId();
  const closeRef = useRef(onClose);

  useEffect(() => { closeRef.current = onClose; }, [onClose]);

  useEffect(() => {
    if (!open) return;

    const previouslyFocused = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    /* Move focus into the dialog (first field if there is one) */
    const node = dialogRef.current;
    const first = node?.querySelector('input,select,textarea') ?? node;
    first?.focus({ preventScroll: true });

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeRef.current?.();
        return;
      }
      if (e.key !== 'Tab' || !node) return;

      const items = Array.from(node.querySelectorAll(FOCUSABLE));
      if (items.length === 0) {
        e.preventDefault();
        return;
      }
      const firstEl = items[0];
      const lastEl = items[items.length - 1];
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-[#0c2d48]/30 p-4 backdrop-blur-sm animate-fade-in"
      onMouseDown={(e) => {
        if (closeOnBackdrop && e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className={[
          'panel-raised relative my-auto w-full rounded-lg outline-none animate-scale-in',
          SIZES[size] ?? SIZES.md,
          className,
        ].join(' ')}
      >
        {!hideClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded text-fg-subtle transition-colors hover:bg-fill-3 hover:text-fg-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400/40"
          >
            <FaXmark size={14} />
          </button>
        )}

        {(title || description) && (
          <header className="border-b border-line px-5 pb-3 pt-4 pr-12">
            {title && (
              <h2 id={titleId} className="text-[16px] font-semibold text-fg">
                {title}
              </h2>
            )}
            {description && (
              <p id={descId} className="mt-0.5 text-xs text-fg-muted">
                {description}
              </p>
            )}
          </header>
        )}

        <div className="px-5 py-4">{children}</div>

        {footer && (
          <footer className="flex flex-col-reverse gap-2 border-t border-line bg-fill-1 px-5 py-3 sm:flex-row sm:justify-end">
            {footer}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  );
}

/* ============================================================
   ConfirmDialog
   ============================================================ */

/**
 * Centered confirmation dialog. API unchanged:
 *   open, title, message, confirmLabel, cancelLabel, danger, onConfirm, onCancel
 * New (optional): loading — disables both buttons and spins the confirm button.
 */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  loading = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal open={open} onClose={onCancel} size="sm" hideClose>
      <div className="pt-2 text-center">
        {danger && (
          <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-leak-soft text-leak-fg">
            <FaTriangleExclamation size={20} />
          </div>
        )}
        <h3 className="text-lg font-bold text-fg">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-fg-muted">{message}</p>

        <div className="mt-6 flex gap-3">
          <Button
            variant="ghost"
            className="flex-1"
            onClick={onCancel}
            disabled={loading}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={danger ? 'danger' : 'primary'}
            className="flex-1"
            onClick={onConfirm}
            loading={loading}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
