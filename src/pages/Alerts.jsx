import { useEffect, useMemo, useState } from 'react';
import { FaBell, FaMagnifyingGlass, FaCircleCheck, FaCheckDouble } from 'react-icons/fa6';
import { useAuth } from '@/context/AuthContext';
import { useDevices } from '@/hooks/useDevices';
import { useAlertAcknowledge, useAllAlerts } from '@/hooks/useAlerts';
import { TopBar } from '@/components/layout/Navigation';
import { GlassCard, GlassButton } from '@/components/ui/Glass';
import { Toast } from '@/components/ui/Feedback';
import { DeviceCombobox } from '@/components/devices/DeviceCombobox';
import { getAlertTone, getAlertIcon } from '@/lib/alerts';
import { EmptyState } from '@/components/ui/Display';
import { FilterSelect, AckStatus, AckAction, Badge } from '@/components/alerts/AlertParts';

/* Rows rendered before "Show more" — keeps long histories fast. */
const PAGE_SIZE = 50;


export default function Alerts() {
  const { user } = useAuth();
  const { devices } = useDevices(user.uid);
  const ack = useAlertAcknowledge(user.uid);
  const { alerts: allAlerts } = useAllAlerts(user.uid, devices);

  const [deviceFilter, setDeviceFilter]     = useState('ALL');
  const [statusFilter, setStatusFilter]     = useState('all');
  const [typeFilter, setTypeFilter]         = useState('all');
  const [sortBy, setSortBy]                 = useState('newest');
  const [limit, setLimit]                   = useState(PAGE_SIZE);

  /* Back to the first page whenever the result set changes shape */
  useEffect(() => { setLimit(PAGE_SIZE); }, [deviceFilter, statusFilter, typeFilter, sortBy]);

  /* A device that was unlinked can no longer be the active filter */
  const activeDevice = deviceFilter === 'ALL' || devices[deviceFilter] ? deviceFilter : 'ALL';

  const deviceFiltered = useMemo(
    () => (activeDevice === 'ALL' ? allAlerts : allAlerts.filter((a) => a.deviceId === activeDevice)),
    [allAlerts, activeDevice],
  );

  const visible = useMemo(() => {
    const filtered = deviceFiltered.filter((a) => {
      if (statusFilter === 'unacknowledged' && a.acknowledged)  return false;
      if (statusFilter === 'acknowledged'   && !a.acknowledged) return false;
      if (typeFilter !== 'all' && !a.type.toLowerCase().includes(typeFilter)) return false;
      return true;
    });

    filtered.sort((a, b) => {
      if (sortBy === 'oldest')   return a.timestamp - b.timestamp;
      if (sortBy === 'severity') return b.flowRate - a.flowRate;
      return b.timestamp - a.timestamp;
    });
    return filtered;
  }, [deviceFiltered, statusFilter, typeFilter, sortBy]);

  const stats = useMemo(() => ({
    total:          deviceFiltered.length,
    unacknowledged: deviceFiltered.filter((a) => !a.acknowledged).length,
  }), [deviceFiltered]);

  const shown = visible.slice(0, limit);

  /* Everything in the current filtered view that still needs acknowledging
     (not just the rows on the current page). */
  const pendingInView = useMemo(() => visible.filter((a) => !a.acknowledged), [visible]);

  return (
    <>
      <TopBar
        title="Alerts"
        icon={FaBell}
        subtitle={
          stats.unacknowledged > 0
            ? `${stats.total} ${stats.total === 1 ? 'event' : 'events'} · ${stats.unacknowledged} unacknowledged`
            : `${stats.total} ${stats.total === 1 ? 'event' : 'events'} recorded`
        }
      />

      {/* ============================================================
          TOOLBAR — device search on top, filters one level below
          ============================================================ */}
      <div className="mb-3 space-y-2">
        <DeviceCombobox
          label="Search and filter by device"
          devices={devices}
          value={activeDevice}
          onChange={setDeviceFilter}
          allLabel="All devices"
        />

        <div className="flex flex-wrap items-center gap-2">
          <FilterSelect
            label="Filter alerts by status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              ['all', 'All statuses'],
              ['unacknowledged', 'Unacknowledged'],
              ['acknowledged', 'Acknowledged'],
            ]}
          />
          <FilterSelect
            label="Filter alerts by type"
            value={typeFilter}
            onChange={setTypeFilter}
            options={[
              ['all', 'All types'],
              ['high', 'High flow'],
              ['continuous', 'Continuous flow'],
              ['off-hours', 'Off-hours flow'],
              ['hammer', 'Water hammer'],
            ]}
          />
          <FilterSelect
            label="Sort alerts"
            value={sortBy}
            onChange={setSortBy}
            options={[
              ['newest', 'Newest first'],
              ['oldest', 'Oldest first'],
              ['severity', 'Severity (high first)'],
            ]}
          />

          <GlassButton
            variant="primary"
            className="sm:ml-auto"
            leftIcon={<FaCheckDouble size={11} />}
            loading={ack.bulkPending}
            disabled={pendingInView.length === 0}
            onClick={() => ack.acknowledgeMany(pendingInView)}
          >
            {pendingInView.length > 0 ? `Acknowledge all (${pendingInView.length})` : 'Acknowledge all'}
          </GlassButton>
        </div>
      </div>

      {/* ============================================================
          RESULTS
          ============================================================ */}
      <GlassCard padded={false} className="overflow-hidden">
        {visible.length === 0 ? (
          deviceFiltered.length > 0 ? (
            <EmptyState
              variant="muted"
              card={false}
              icon={FaMagnifyingGlass}
              title="No matching alerts"
              description="Try a different device, status or type filter."
            />
          ) : (
            <EmptyState
              variant="success"
              card={false}
              icon={FaCircleCheck}
              title="No alerts recorded"
              description="Your water monitoring system has not detected any anomalies."
            />
          )
        ) : (
          <>
            {/* ---- Phones: stacked rows ---- */}
            <ul className="divide-y divide-ink-100 md:hidden">
              {shown.map((a) => {
                const tone = getAlertTone(a.type);
                const Icon = getAlertIcon(a.type);
                return (
                  <li
                    key={`${a.deviceId}:${a.id}`}
                    className={`px-3 py-3 ${a.acknowledged ? 'opacity-70' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <Badge tone={tone} Icon={Icon}>{a.type}</Badge>
                      <p className="shrink-0 text-right font-mono text-[11px] leading-tight text-ink-500">
                        {a.date || '—'}
                        <br />
                        {a.time || '—'}
                      </p>
                    </div>
                    <div className="mt-2 flex items-end justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-ink-800">{a.deviceName}</p>
                        <code className="font-mono text-[11px] text-ink-500">{a.deviceId}</code>
                      </div>
                      <p className="shrink-0 text-base font-bold tabular-nums text-ink-900">
                        {a.flowRate.toFixed(1)}
                        <span className="ml-1 text-xs font-medium text-ink-400">LPM</span>
                      </p>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <AckStatus alert={a} />
                      <AckAction
                        alert={a}
                        pending={ack.isPending(a)}
                        onAcknowledge={ack.acknowledge}
                        onUndo={ack.unacknowledge}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* ---- Tablet / desktop: table ---- */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-[13px]">
                <thead className="border-b border-ink-200 bg-ink-50">
                  <tr>
                    {['When', 'Alert', 'Flow rate', 'Device', 'Status'].map((h) => (
                      <th key={h} scope="col" className="th">{h}</th>
                    ))}
                    <th scope="col" className="th text-right">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {shown.map((a) => {
                    const tone = getAlertTone(a.type);
                    const Icon = getAlertIcon(a.type);
                    return (
                      <tr
                        key={`${a.deviceId}:${a.id}`}
                        className={`transition-colors hover:bg-ink-50 ${a.acknowledged ? 'opacity-70' : ''}`}
                      >
                        <td className="px-3 py-2 align-middle">
                          <p className="font-mono text-xs font-semibold text-ink-700">{a.date || '—'}</p>
                          <p className="font-mono text-[11px] text-ink-400">{a.time || '—'}</p>
                        </td>
                        <td className="px-3 py-2 align-middle">
                          <Badge tone={tone} Icon={Icon}>{a.type}</Badge>
                        </td>
                        <td className="px-3 py-2 align-middle">
                          <p className="font-semibold tabular-nums text-ink-800">
                            {a.flowRate.toFixed(1)}
                            <span className="ml-1 text-xs font-medium text-ink-400">LPM</span>
                          </p>
                        </td>
                        <td className="px-3 py-2 align-middle">
                          <p className="font-semibold text-ink-700">{a.deviceName}</p>
                          <code className="font-mono text-[11px] text-ink-500">{a.deviceId}</code>
                        </td>
                        <td className="px-3 py-2 align-middle">
                          <AckStatus alert={a} />
                        </td>
                        <td className="px-3 py-2 text-right align-middle">
                          <AckAction
                            alert={a}
                            pending={ack.isPending(a)}
                            onAcknowledge={ack.acknowledge}
                            onUndo={ack.unacknowledge}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {visible.length > shown.length && (
              <div className="flex flex-col items-center gap-2 border-t border-ink-200 bg-ink-50 px-4 py-3">
                <p className="text-xs text-ink-500">
                  Showing {shown.length} of {visible.length}
                </p>
                <GlassButton variant="ghost" size="sm" onClick={() => setLimit((l) => l + PAGE_SIZE)}>
                  Show more
                </GlassButton>
              </div>
            )}
          </>
        )}
      </GlassCard>

      <Toast toast={ack.toast} onClose={ack.clearToast} />
    </>
  );
}

