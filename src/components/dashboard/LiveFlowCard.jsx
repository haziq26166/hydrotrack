import { Card } from '@/components/ui/Primitives';
import { StatusChip, AnimatedNumber, WaterFill, FlowPipe } from '@/components/ui/Display';
import {
  describeDevice,
  gaugeLevel,
  lastSeenLabel,
  WATER_TONE,
  FLOW_FULL_SCALE_LPM,
} from '@/lib/device';

/**
 * The single "Live flow" card of the dashboard — the only place the
 * flow reading is shown, together with the animated water gauge.
 *
 *   device  one entry from useDeviceFleet().list
 */
export function LiveFlowCard({ device, className = '' }) {
  const info = describeDevice(device);
  const offline = device.status === 'offline';

  return (
    <Card
      padded={false}
      className={[
        'flex flex-col overflow-hidden',
        device.status === 'leak' ? '!border-leak-line animate-leak-glow' : '',
        className,
      ].join(' ')}
    >
      {/* ---------- Header ---------- */}
      <div className="flex items-start justify-between gap-3 px-5 pt-5">
        <div className="min-w-0">
          <p className="kpi-label">Live flow</p>
          <h2 className="mt-0.5 truncate text-sm font-semibold text-fg">{device.name}</h2>
          <code className="font-mono text-[12px] text-fg-muted">{device.id}</code>
        </div>
        <StatusChip status={info.chip} label={info.label} className="shrink-0" />
      </div>

      {/* ---------- Reading + water gauge ---------- */}
      <FlowPipe flow={device.flow} tone={WATER_TONE[device.status]} className="mt-4 px-0" />

      <div className="flex flex-1 items-stretch justify-between gap-4 p-5">
        <div className="flex min-w-0 flex-col justify-center">
          <p className="flex items-baseline gap-1.5">
            <AnimatedNumber
              value={device.flow}
              decimals={1}
              duration={600}
              className={`text-6xl font-semibold leading-none tracking-tight ${offline ? 'text-fg-faint' : 'text-fg'}`}
            />
            <span className="text-sm font-medium text-fg-subtle">LPM</span>
          </p>
          <p className="mt-3 text-xs text-fg-muted">{info.subtitle}</p>
        </div>

        <div className="flex shrink-0 flex-col items-center gap-1">
          <WaterFill
            level={gaugeLevel(device)}
            tone={WATER_TONE[device.status]}
            className="min-h-[8.5rem] w-24 flex-1 rounded-md border border-line-strong bg-fill-1"
          />
          <p className="text-[11px] text-fg-subtle">0 – {FLOW_FULL_SCALE_LPM} LPM</p>
        </div>
      </div>

      {/* ---------- Footer ---------- */}
      <div className="grid grid-cols-2 divide-x divide-line border-t border-line bg-fill-1 text-xs">
        <p className="px-4 py-2.5 text-fg-muted">
          Peak{' '}
          <span className="font-semibold text-fg">{device.peak.toFixed(1)}</span>{' '}
          <span className="text-fg-subtle">LPM</span>
        </p>
        <p className="px-4 py-2.5 text-fg-muted">
          Updated <span className="font-semibold text-fg">{lastSeenLabel(device)}</span>
        </p>
      </div>
    </Card>
  );
}
