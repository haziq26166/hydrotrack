/**
 * Small pieces used only by the Alerts page:
 * FilterSelect, AckStatus, AckAction and the Badge pill.
 */
import { FaChevronDown, FaCheck, FaCircleExclamation, FaRotateLeft } from 'react-icons/fa6';
import { GlassButton } from '@/components/ui/Glass';
import { formatDateTime } from '@/lib/format';

/* ============================================================
   FILTER SELECT — compact native select
   ============================================================ */

export function FilterSelect({ label, value, onChange, options }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        className="hydro-input w-auto cursor-pointer appearance-none !pr-8"
      >
        {options.map(([v, text]) => (
          <option key={v} value={v}>{text}</option>
        ))}
      </select>
      <FaChevronDown
        size={10}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-400"
      />
    </div>
  );
}

/* ============================================================
   ACKNOWLEDGEMENT UI
   ============================================================ */

/* Status pill (+ when it was acknowledged). */
export function AckStatus({ alert }) {
  if (alert.acknowledged) {
    const when = formatDateTime(alert.acknowledgedAt);
    return (
      <div className="min-w-0">
        <span className="chip chip-ok">
          <FaCheck size={9} />
          Acknowledged
        </span>
        {when && <p className="mt-0.5 font-mono text-[11px] text-ink-400">{when}</p>}
      </div>
    );
  }

  return (
    <span className="chip chip-warn">
      <FaCircleExclamation size={9} />
      Unacknowledged
    </span>
  );
}

/* Acknowledge button, or an Undo button once acknowledged. */
export function AckAction({ alert, pending, onAcknowledge, onUndo }) {
  if (alert.acknowledged) {
    return (
      <GlassButton
        variant="ghost"
        size="sm"
        loading={pending}
        leftIcon={<FaRotateLeft size={10} />}
        onClick={() => onUndo(alert)}
        aria-label={`Mark ${alert.type} on ${alert.deviceName} as unacknowledged`}
      >
        Undo
      </GlassButton>
    );
  }

  return (
    <GlassButton
      variant="primary"
      size="sm"
      loading={pending}
      leftIcon={<FaCheck size={10} />}
      onClick={() => onAcknowledge(alert)}
      aria-label={`Acknowledge ${alert.type} on ${alert.deviceName}`}
    >
      Acknowledge
    </GlassButton>
  );
}

/* ============================================================
   SHARED BADGE — alert-type pill
   ============================================================ */

const BADGE_STYLES = {
  red:    'chip-leak',
  amber:  'chip-warn',
  violet: 'chip-info',
  aqua:   'chip-info',
  slate:  'chip-offline',
};

export function Badge({ tone = 'slate', Icon, children }) {
  return (
    <span className={`chip ${BADGE_STYLES[tone] ?? BADGE_STYLES.slate}`}>
      {Icon && <Icon size={10} />}
      {children}
    </span>
  );
}
