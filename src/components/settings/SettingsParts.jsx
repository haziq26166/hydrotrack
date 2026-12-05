/**
 * Layout helpers used only by the Settings page.
 */
import { FloatingInput } from '@/components/ui/Form';

/* ============================================================
   LAYOUT HELPERS
   ============================================================ */

export function SectionHeader({ icon: Icon, title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-teal-soft text-teal-400">
          <Icon size={15} />
        </span>
        <div className="min-w-0">
          <h3 className="section-title">{title}</h3>
          {subtitle && <p className="mt-0.5 text-xs leading-relaxed text-fg-muted">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

export function SubSectionHeader({ icon: Icon, title }) {
  return (
    <div className="mb-4 flex items-center gap-2">
      <Icon size={12} className="text-teal-400" />
      <h4 className="kpi-label">{title}</h4>
    </div>
  );
}

export function FormSection({ children }) {
  return <div className="mt-6 border-t border-line-strong pt-6">{children}</div>;
}

export function TimeField({ id, label, hint, value, onChange, disabled }) {
  return (
    <div>
      <FloatingInput
        id={id}
        label={label}
        type="time"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
      />
      {hint && <p className="mt-1.5 text-xs text-fg-muted">{hint}</p>}
    </div>
  );
}
