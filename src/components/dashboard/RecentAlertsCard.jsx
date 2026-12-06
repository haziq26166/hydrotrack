import { Link } from 'react-router-dom';
import { FaBell, FaArrowRight, FaShieldHalved, FaCheck } from 'react-icons/fa6';
import { Card, Button } from '@/components/ui/Primitives';
import { getAlertTone, getAlertIcon } from '@/lib/alerts';

/* The Alerts page classifies by tone name; map those to the status palette. */
const TONE = {
  red:    { bg: 'bg-leak-soft', fg: 'text-leak-fg', chip: 'chip-leak' },
  amber:  { bg: 'bg-warn-soft',  fg: 'text-warn-fg',  chip: 'chip-warn' },
  violet: { bg: 'bg-teal-soft', fg: 'text-teal-300', chip: 'chip-info' },
  aqua:   { bg: 'bg-night-soft', fg: 'text-night-fg', chip: 'chip-night' },
  slate:  { bg: 'bg-off-soft',   fg: 'text-off-fg',   chip: 'chip-offline' },
};

/**
 * Latest alerts for the device shown on the dashboard.
 *   alerts         from useRecentAlerts()
 *   ready          false while subscriptions are loading
 *   onAcknowledge  (alert) => void   — from useAlertAcknowledge()
 *   isPending      (alert) => boolean — from useAlertAcknowledge()
 */
export function RecentAlertsCard({
  alerts,
  ready,
  onAcknowledge,
  isPending = () => false,
  className = '',
}) {
  const unacknowledged = alerts.filter((a) => !a.acknowledged).length;

  return (
    <Card padded="md" className={className}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid h-7 w-7 place-items-center rounded bg-teal-soft text-teal-400">
            <FaBell size={12} />
          </span>
          <div>
            <h3 className="section-title">Recent alerts</h3>
            <p className="text-xs text-fg-muted">
              Latest {alerts.length || 5} events
              {unacknowledged > 0 && ` · ${unacknowledged} unacknowledged`}
            </p>
          </div>
        </div>

        <Link
          to="/alerts"
          className="inline-flex shrink-0 items-center gap-1.5 rounded px-2 py-1 text-xs font-semibold text-teal-400 transition-colors hover:bg-teal-soft hover:text-teal-200"
        >
          View all <FaArrowRight size={9} />
        </Link>
      </div>

      {!ready ? (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => <div key={i} className="skeleton h-11 w-full" />)}
        </div>
      ) : alerts.length === 0 ? (
        <div className="rounded-md border border-dashed border-line-strong bg-fill-1 px-4 py-8 text-center">
          <span className="mx-auto grid h-9 w-9 place-items-center rounded-full bg-fill-2 text-ok-fg shadow-e1">
            <FaShieldHalved size={15} />
          </span>
          <p className="mt-2 text-[14px] font-semibold text-fg">No recent alerts</p>
          <p className="mt-0.5 text-xs text-fg-muted">This device is monitoring normally.</p>
        </div>
      ) : (
        <ul className="divide-y divide-line rounded-md border border-line-strong">
          {alerts.map((a) => {
            const tone = TONE[getAlertTone(a.type)] ?? TONE.slate;
            const Icon = getAlertIcon(a.type);
            const when = `${a.date} ${a.time}`.trim() || 'Just now';

            return (
              <li
                key={a.key}
                className={[
                  'flex items-center gap-3 px-3 py-2 transition-colors hover:bg-fill-2',
                  a.acknowledged ? 'opacity-70' : '',
                ].join(' ')}
              >
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded ${tone.bg} ${tone.fg}`}>
                  <Icon size={12} />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2">
                    <span className={`chip ${tone.chip}`}>{a.type}</span>
                    <span className="text-xs font-semibold text-fg-2">
                      {a.flowRate.toFixed(1)} LPM
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-[12px] text-fg-muted">{when}</p>
                </div>

                <div className="shrink-0">
                  {a.acknowledged ? (
                    <span className="chip chip-ok">
                      <FaCheck size={9} />
                      Done
                    </span>
                  ) : (
                    onAcknowledge && (
                      <Button
                        variant="primary"
                        size="sm"
                        loading={isPending(a)}
                        leftIcon={<FaCheck size={9} />}
                        onClick={() => onAcknowledge(a)}
                        aria-label={`Acknowledge ${a.type} on ${a.deviceName}`}
                      >
                        Ack
                      </Button>
                    )
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
