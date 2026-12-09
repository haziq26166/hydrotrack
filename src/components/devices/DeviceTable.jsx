import { StatusChip, StatusDot } from '@/components/ui/Display';
import { describeDevice, lastSeenLabel } from '@/lib/device';

/**
 * Dense, row-per-device monitoring table (cards are no longer used).
 * Desktop/tablet: a real table. Phones: a compact two-line list.
 *
 *   devices        the (already filtered + paged) entries from useDeviceFleet().list
 *   defaultId      id of the default device (gets a "Default" tag)
 *   renderActions  (device) => node — per-row actions
 */
export function DeviceTable({ devices, defaultId = null, renderActions }) {
  const hasActions = typeof renderActions === 'function';

  return (
    <>
      {/* ---------------- Tablet / desktop ---------------- */}
      <div className="hidden overflow-x-auto md:block">
        {/* table-fixed + <colgroup>: column widths are set here, not by cell content, so
            showing / hiding the row actions (Manage mode) never moves any other column. */}
        <table className="w-full min-w-[960px] table-fixed text-[14px]">
          <colgroup>
            <col className="w-32" />
            <col />
            <col className="w-36" />
            <col className="w-28" />
            <col className="w-28" />
            <col className="w-28" />
            {hasActions && <col className="w-48" />}
          </colgroup>
          <thead className="border-b border-line-strong bg-fill-2">
            <tr>
              <th scope="col" className="th">Status</th>
              <th scope="col" className="th">Device</th>
              <th scope="col" className="th">ID</th>
              <th scope="col" className="th text-right">Flow (LPM)</th>
              <th scope="col" className="th text-right">Today (L)</th>
              <th scope="col" className="th">Last seen</th>
              {hasActions && (
                <th scope="col" className="th text-right">
                  <span className="sr-only">Actions</span>
                </th>
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-line">
            {devices.map((d) => {
              const info = describeDevice(d);
              const offline = d.status === 'offline';

              return (
                <tr
                  key={d.id}
                  className={[
                    'h-11 transition-colors hover:bg-fill-2',
                    d.status === 'leak' ? 'bg-leak-soft' : '',
                    d.status === 'warn' ? 'bg-warn-soft' : '',
                  ].join(' ')}
                >
                  <td className="px-3">
                    <StatusChip status={info.chip} label={info.label} />
                  </td>
                  <td className="overflow-hidden px-3">
                    <div className="flex items-center gap-2">
                      <span className="max-w-[16rem] truncate font-semibold text-fg">{d.name}</span>
                      {d.id === defaultId && <span className="chip chip-info">Default</span>}
                    </div>
                  </td>
                  <td className="overflow-hidden px-3">
                    <code className="block truncate font-mono text-xs text-fg-muted">{d.id}</code>
                  </td>
                  <td className={`px-3 text-right font-semibold tabular-nums ${offline ? 'text-fg-muted' : 'text-fg'}`}>
                    {d.flow.toFixed(1)}
                  </td>
                  <td
                    className={`px-3 text-right font-semibold tabular-nums ${d.usageIsToday ? 'text-fg' : 'text-fg-muted'}`}
                    title={d.usageIsToday || !d.usageDate ? undefined : `Last recorded on ${d.usageDate}`}
                  >
                    {d.usage.toFixed(1)}
                    {!d.usageIsToday && d.usageDate && (
                      <span className="block text-xs font-medium text-fg-muted">{d.usageDate}</span>
                    )}
                  </td>
                  <td className="px-3 text-xs font-medium text-fg-muted">{lastSeenLabel(d)}</td>
                  {hasActions && (
                    <td className="px-3">
                      <div className="flex items-center justify-end gap-1">{renderActions(d)}</div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ---------------- Phones ---------------- */}
      <ul className="divide-y divide-line md:hidden">
        {devices.map((d) => {
          const info = describeDevice(d);
          const offline = d.status === 'offline';

          return (
            <li
              key={d.id}
              className={[
                'px-3 py-2.5',
                d.status === 'leak' ? 'bg-leak-soft' : '',
                d.status === 'warn' ? 'bg-warn-soft' : '',
              ].join(' ')}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-2">
                  <span className="mt-1.5">
                    <StatusDot status={info.chip === 'info' ? 'info' : d.status} pulse={d.status === 'leak'} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-semibold text-fg">
                      {d.name}
                      {d.id === defaultId && <span className="chip chip-info ml-2">Default</span>}
                    </p>
                    <code className="font-mono text-xs text-fg-muted">{d.id}</code>
                  </div>
                </div>
                <StatusChip status={info.chip} label={info.label} className="shrink-0" />
              </div>

              <div className="mt-1.5 flex items-center justify-between gap-2 pl-4 text-xs">
                <p className="text-fg-muted">
                  <span className={`font-semibold tabular-nums ${offline ? 'text-fg-muted' : 'text-fg'}`}>
                    {d.flow.toFixed(1)}
                  </span>{' '}
                  LPM ·{' '}
                  <span className={`font-semibold tabular-nums ${d.usageIsToday ? 'text-fg' : 'text-fg-muted'}`}>{d.usage.toFixed(1)}</span> L
                  {!d.usageIsToday && d.usageDate ? ` (${d.usageDate})` : ''} ·{' '}
                  {lastSeenLabel(d)}
                </p>
                {hasActions && <div className="flex items-center gap-1">{renderActions(d)}</div>}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}