/**
 * Form controls
 *
 * FloatingInput, NumberStepper, Switch/SwitchRow, SegmentedControl, PasswordStrength (+ password rule helpers).
 */

import { useState, useEffect, useMemo, useRef, useId } from 'react';
import { FaEye, FaEyeSlash, FaMinus, FaPlus, FaCheck, FaCircle } from 'react-icons/fa6';

/* ============================================================
   FloatingInput
   ============================================================ */

/**
 * Compact floating-label input (44 px tall).
 * API unchanged: id, label, type, icon, disabled, error + any <input> props.
 */
export function FloatingInput({
  id,
  label,
  type = 'text',
  icon: Icon,
  disabled = false,
  error = false,
  className = '',
  ...rest
}) {
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';
  const inputType  = isPassword ? (show ? 'text' : 'password') : type;

  const borderCls = error
    ? 'border-leak-line focus:border-leak-line focus:ring-2 focus:ring-leak-line'
    : 'border-line-strong focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20';

  const iconColor = disabled
    ? 'text-fg-faint'
    : error
      ? 'text-leak-fg peer-focus:text-leak-fg'
      : 'text-fg-subtle peer-focus:text-teal-400';

  const labelColor = disabled
    ? 'text-fg-subtle'
    : error
      ? 'text-leak-fg'
      : 'text-fg-muted';

  const labelFocusColor = error ? 'peer-focus:text-leak-fg' : 'peer-focus:text-teal-400';

  return (
    <div className={`relative ${className}`}>
      <input
        id={id}
        type={inputType}
        disabled={disabled}
        placeholder=" "
        aria-invalid={error || undefined}
        className={[
          'peer h-11 w-full rounded-md border bg-fill-1',
          'px-3 pt-4 pb-1 text-[13px] text-fg',
          'outline-none transition-colors duration-150',
          'disabled:bg-fill-1 disabled:text-fg-muted disabled:cursor-not-allowed',
          'disabled:focus:ring-0 disabled:focus:border-line-strong',
          borderCls,
          Icon ? 'pl-9' : '',
          isPassword ? 'pr-10' : '',
        ].join(' ')}
        {...rest}
      />

      {Icon && (
        <Icon
          size={13}
          className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${iconColor}`}
        />
      )}

      <label
        htmlFor={id}
        className={[
          'pointer-events-none absolute top-1/2 -translate-y-1/2',
          'text-[13px] origin-left transition-all duration-150',
          labelColor,
          Icon ? 'left-9' : 'left-3',
          'peer-focus:top-1.5 peer-focus:translate-y-0',
          'peer-focus:text-[10px] peer-focus:font-semibold',
          !disabled && labelFocusColor,
          'peer-[:not(:placeholder-shown)]:top-1.5',
          'peer-[:not(:placeholder-shown)]:translate-y-0',
          'peer-[:not(:placeholder-shown)]:text-[10px]',
          'peer-[:not(:placeholder-shown)]:font-semibold',
        ].join(' ')}
      >
        {label}
      </label>

      {isPassword && !disabled && (
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          tabIndex={-1}
          aria-label={show ? 'Hide password' : 'Show password'}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-fg-subtle transition-colors hover:text-teal-400"
        >
          {show ? <FaEyeSlash size={13} /> : <FaEye size={13} />}
        </button>
      )}
    </div>
  );
}

/* ============================================================
   NumberStepper
   ============================================================ */

const BTN =
  'grid shrink-0 place-items-center border border-line-strong bg-raised text-fg-2 ' +
  'transition-colors hover:border-teal-400/40 hover:bg-teal-soft hover:text-teal-200 ' +
  'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-400/30 ' +
  'disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line-strong ' +
  'disabled:hover:bg-raised disabled:hover:text-fg-2';

/**
 * Number stepper:  [ − ]  4  [ + ]
 *
 * Props
 *   value, onChange(next:number)
 *   min, max           clamp range (default 1–20)
 *   unit               optional small caption under the number ("people")
 *   compact            smaller version for settings rows
 *   autoFocus          focus the number when it mounts (keyboard: ↑ ↓ Home End)
 *   aria-label         what the stepper controls
 */
export function NumberStepper({
  value,
  onChange,
  min = 1,
  max = 20,
  unit,
  compact = false,
  disabled = false,
  autoFocus = false,
  'aria-label': ariaLabel = 'Number',
}) {
  const valueRef = useRef(null);

  useEffect(() => {
    if (autoFocus) valueRef.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  const clamp = (n) => Math.min(max, Math.max(min, n));
  const step = (delta) => onChange(clamp(value + delta));

  function onKeyDown(e) {
    if (disabled) return;
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    else if (e.key === 'Home') { e.preventDefault(); onChange(min); }
    else if (e.key === 'End')  { e.preventDefault(); onChange(max); }
  }

  const btnSize = compact ? 'h-9 w-9 rounded-xl' : 'h-12 w-12 rounded-2xl';

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={() => step(-1)}
        disabled={disabled || value <= min}
        aria-label={`Decrease ${ariaLabel}`}
        className={`${BTN} ${btnSize}`}
      >
        <FaMinus size={compact ? 11 : 13} />
      </button>

      <div
        ref={valueRef}
        role="spinbutton"
        tabIndex={disabled ? -1 : 0}
        aria-label={ariaLabel}
        aria-valuenow={value}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-disabled={disabled || undefined}
        onKeyDown={onKeyDown}
        className={[
          'rounded-xl text-center outline-none focus-visible:ring-4 focus-visible:ring-teal-400/30',
          compact ? 'min-w-[3rem] px-1' : 'min-w-[5rem] px-2 py-1',
          disabled ? 'opacity-60' : '',
        ].join(' ')}
      >
        <span
          className={`block font-extrabold tabular-nums text-fg ${
            compact ? 'text-lg' : 'text-4xl leading-none'
          }`}
        >
          {value}
        </span>
        {unit && !compact && (
          <span className="mt-1 block text-xs font-semibold text-fg-muted">{unit}</span>
        )}
      </div>

      <button
        type="button"
        onClick={() => step(1)}
        disabled={disabled || value >= max}
        aria-label={`Increase ${ariaLabel}`}
        className={`${BTN} ${btnSize}`}
      >
        <FaPlus size={compact ? 11 : 13} />
      </button>
    </div>
  );
}

/* ============================================================
   Switch
   ============================================================ */

/**
 * Accessible on/off switch.
 *   checked, onChange(next:boolean), disabled
 *   Pass `aria-labelledby` or `aria-label` so screen readers know what it controls.
 */
export function Switch({ checked, onChange, disabled = false, ...aria }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={[
        'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full',
        'transition-colors duration-200',
        'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-400/30',
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
        checked ? 'bg-teal-500' : 'bg-fill-3',
      ].join(' ')}
      {...aria}
    >
      <span
        className={[
          'absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-md',
          'transition-transform duration-200 ease-out-expo',
          checked ? 'translate-x-5' : 'translate-x-0',
        ].join(' ')}
      />
    </button>
  );
}

/** Title + description on the left, switch on the right. */
export function SwitchRow({ title, description, checked, onChange, disabled = false }) {
  const titleId = useId();
  const descId = useId();

  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p id={titleId} className={`text-sm font-semibold ${disabled ? 'text-fg-muted' : 'text-fg'}`}>
          {title}
        </p>
        {description && (
          <p id={descId} className="mt-0.5 text-xs leading-relaxed text-fg-muted">{description}</p>
        )}
      </div>
      <Switch
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
      />
    </div>
  );
}

/* ============================================================
   SegmentedControl
   ============================================================ */

/**
 * Compact segmented toggle for choosing one of a few options
 * (e.g. Daily / Monthly).
 *   options   [{ id, label }]
 *   value     selected id
 *   onChange  (id) => void
 */
export function SegmentedControl({ options, value, onChange, label, className = '' }) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`inline-flex items-center gap-0.5 rounded-md border border-line-strong bg-fill-1 p-0.5 shadow-e1 backdrop-blur-md ${className}`}
    >
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={[
            'h-7 rounded px-3 text-xs font-semibold transition-colors duration-150',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400/40',
            value === o.id
              ? 'bg-raised text-teal-300 shadow-e1'
              : 'text-fg-muted hover:text-fg',
          ].join(' ')}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ============================================================
   PasswordStrength
   ============================================================ */

/* ============================================================
   REQUIREMENTS — the rules that must all pass
   ============================================================ */
const CHECKS = [
  { key: 'length',    label: 'At least 8 characters' },
  { key: 'number',    label: 'At least 1 number' },
  { key: 'uppercase', label: 'At least 1 uppercase letter' },
  { key: 'lowercase', label: 'At least 1 lowercase letter' },
  { key: 'special',   label: 'At least 1 special character' },
];

/* ============================================================
   EVALUATORS — exported so Register / Reset / Change-password can reuse them
   ============================================================ */

/** Returns { length, number, uppercase, lowercase, special } → booleans */
export function evaluatePassword(pw) {
  return {
    length:    pw.length >= 8,
    number:    /\d/.test(pw),
    uppercase: /[A-Z]/.test(pw),
    lowercase: /[a-z]/.test(pw),
    special:   /[^A-Za-z0-9]/.test(pw),
  };
}

/** Returns a 0–100 score = (rules passed / total rules) × 100 */
export function passwordScore(checks) {
  const total  = Object.keys(checks).length;
  const passed = Object.values(checks).filter(Boolean).length;
  return Math.round((passed / total) * 100);
}

/** True only when every rule passes */
export function isPasswordValid(checks) {
  return Object.values(checks).every(Boolean);
}

/**
 * All the live password validation the forms need, in one call.
 * Used by Register, Reset password and the Change-password modal.
 *
 * @returns {{ checks, score, isValid, confirmError }}
 *   confirmError is null until the user starts typing in the confirm box.
 */
export function usePasswordRules(password, confirm) {
  const checks  = useMemo(() => evaluatePassword(password), [password]);
  const score   = useMemo(() => passwordScore(checks), [checks]);
  const isValid = useMemo(() => isPasswordValid(checks), [checks]);

  const confirmError = useMemo(() => {
    if (!confirm) return null;
    return confirm === password ? null : 'Passwords do not match.';
  }, [password, confirm]);

  return { checks, score, isValid, confirmError };
}

/* ============================================================
   COMPONENT
   ============================================================ */

export function PasswordStrength({ checks, score }) {
  const tone =
    score >= 80 ? 'strong' :
    score >= 60 ? 'good'   :
    score >= 40 ? 'fair'   :
    score >  0  ? 'weak'   : 'empty';

  /* Muted status palette: coral → sand → mint → sea */
  const styles = {
    empty:  { bar: 'bg-fill-3',   text: 'text-fg-muted',   label: '—' },
    weak:   { bar: 'bg-leak', text: 'text-leak-fg', label: 'Weak' },
    fair:   { bar: 'bg-warn',  text: 'text-warn-fg',  label: 'Fair' },
    good:   { bar: 'bg-ok',  text: 'text-ok-fg',  label: 'Good' },
    strong: { bar: 'bg-ok',   text: 'text-ok-fg',   label: 'Strong' },
  }[tone];

  return (
    <div className="panel-quiet rounded-2xl p-4 text-sm">

      {/* ---- Header ---- */}
      <div className="flex items-center justify-between">
        <span className="font-semibold text-fg-2">Password Strength</span>
        <span className={`font-bold tabular-nums ${styles.text}`}>
          {score}% · {styles.label}
        </span>
      </div>

      {/* ---- Progress bar ---- */}
      <div
        className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-fill-2"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={score}
        aria-label="Password strength"
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out-expo ${styles.bar}`}
          style={{ width: `${score}%` }}
        />
      </div>

      {/* ---- Requirements list ---- */}
      <p className="mt-3 font-semibold text-fg-2">Password Requirements:</p>
      <ul className="mt-2 space-y-1">
        {CHECKS.map(({ key, label }) => {
          const ok = checks[key];
          return (
            <li key={key} className="flex items-center gap-2">
              {ok ? (
                <FaCheck size={10} className="shrink-0 text-ok-fg" />
              ) : (
                <FaCircle size={5} className="shrink-0 text-fg-faint" />
              )}
              <span className={ok ? 'text-ok-fg' : 'text-fg-2'}>
                {label}
              </span>
            </li>
          );
        })}
      </ul>

      {/* ---- Caution text ---- */}
      <p className="mt-3 text-xs leading-relaxed text-fg-muted">
        Avoid passwords that you use with other websites or that might be easy
        for someone else to guess.
      </p>
    </div>
  );
}
