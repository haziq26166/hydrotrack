import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FaTriangleExclamation,
  FaDroplet,
  FaPlugCircleXmark,
  FaXmark,
  FaArrowRight,
} from 'react-icons/fa6';

const TONES = {
  leak: {
    shell: 'border-leak-line bg-leak-soft animate-leak-glow',
    icon: 'bg-leak text-white',
    title: 'text-leak-fg',
    text: 'text-leak-fg',
    link: 'text-leak-fg hover:bg-leak-soft',
    role: 'alert',
  },
  warn: {
    shell: 'border-warn-line bg-warn-soft',
    icon: 'bg-warn-fg text-white',
    title: 'text-warn-fg',
    text: 'text-warn-fg',
    link: 'text-warn-fg hover:bg-warn-soft',
    role: 'status',
  },
  offline: {
    shell: 'border-off-line bg-off-soft',
    icon: 'bg-off text-white',
    title: 'text-off-fg',
    text: 'text-off-fg',
    link: 'text-off-fg hover:bg-off-soft',
    role: 'status',
  },
};

/**
 * Compact one-line status bar for the device shown on the dashboard.
 * Renders nothing while the device is healthy (no "all clear" noise).
 *
 *   device  entry from useDeviceFleet().list
 *
 * Leak / unusual-flow bars can be dismissed; they come back automatically
 * if the status changes.
 */
export function LeakAlertBanner({ device }) {
  const [dismissedKey, setDismissedKey] = useState(null);

  if (!device || device.loading) return null;

  if (device.status === 'leak') {
    const key = `leak:${device.id}`;
    if (dismissedKey === key) return null;
    return (
      <Bar
        tone="leak"
        Icon={FaDroplet}
        title={`Leak detected on ${device.name}`}
        message={`Continuous flow of ${device.flow.toFixed(1)} LPM. Check the pipes and consider shutting off the water supply.`}
        onDismiss={() => setDismissedKey(key)}
        pulse
      />
    );
  }

  if (device.status === 'warn') {
    const key = `warn:${device.id}`;
    if (dismissedKey === key) return null;
    return (
      <Bar
        tone="warn"
        Icon={FaTriangleExclamation}
        title={`Unusual flow on ${device.name}`}
        message={device.alertReason ? `${device.alertReason} detected.` : 'Review the alert details to see what triggered it.'}
        onDismiss={() => setDismissedKey(key)}
      />
    );
  }

  if (device.status === 'offline') {
    return (
      <Bar
        tone="offline"
        Icon={FaPlugCircleXmark}
        title={`${device.name} is offline`}
        message="No live data is arriving. Check power and Wi-Fi on the device. Leaks can't be detected while offline."
        showAlertsLink={false}
      />
    );
  }

  return null;
}

function Bar({ tone, Icon, title, message, onDismiss, pulse = false, showAlertsLink = true }) {
  const t = TONES[tone];

  return (
    <div
      role={t.role}
      className={[
        'flex items-center gap-3 rounded-lg border px-3 py-2.5 animate-fade-in',
        t.shell,
        pulse ? 'animate-pulse-alert' : '',
      ].join(' ')}
    >
      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-md ${t.icon}`}>
        <Icon size={14} />
      </span>

      <div className="min-w-0 flex-1">
        <p className={`text-[14px] font-semibold ${t.title}`}>{title}</p>
        <p className={`text-xs leading-relaxed ${t.text}`}>{message}</p>
      </div>

      {showAlertsLink && (
        <Link
          to="/alerts"
          className={`hidden shrink-0 items-center gap-1.5 rounded px-2 py-1 text-xs font-semibold transition-colors sm:inline-flex ${t.link}`}
        >
          View alerts <FaArrowRight size={9} />
        </Link>
      )}

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss alert banner"
          className={`grid h-7 w-7 shrink-0 place-items-center rounded transition-colors hover:bg-fill-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400/40 ${t.text}`}
        >
          <FaXmark size={12} />
        </button>
      )}
    </div>
  );
}
