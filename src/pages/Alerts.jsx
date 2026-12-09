import { useEffect, useMemo, useState } from 'react';
import { FaBell, FaMagnifyingGlass, FaCircleCheck, FaChevronLeft, FaChevronRight } from 'react-icons/fa6';
import { useAuth } from '@/context/AuthContext';
import { useDevices } from '@/hooks/useDevices';
import { useAlertAcknowledge, useAllAlerts } from '@/hooks/useAlerts';
import { TopBar } from '@/components/layout/Navigation';
import { Card, Button } from '@/components/ui/Primitives';
import { Toast } from '@/components/ui/Feedback';
import { DeviceCombobox } from '@/components/devices/DeviceCombobox';
import { getAlertTone, getAlertIcon } from '@/lib/alerts';
import { EmptyState } from '@/components/ui/Display';
import { FilterSelect, AckStatus, AckAction, Badge } from '@/components/alerts/AlertParts';

/* Rows-per-page choices (same as the Devices page). */
const PAGE_SIZES = [10, 25, 50, 100];

export default function Alerts() {
  const { user } = useAuth();
  const { devices } = useDevices(user.uid);
  const ack = useAlertAcknowledge(user.uid);
  const { alerts: allAlerts } = useAllAlerts(user.uid, devices);

  const [deviceFilter, setDeviceFilter]     = useState('ALL');
  const [statusFilter, setStatusFilter]     = useState('all');
  const [typeFilter, setTypeFilter]         = useState('all');
  const [sortBy, setSortBy]                 = useState('newest');
  const [page, setPage]                     = useState(1);
  const [pageSize, setPageSize]             = useState(25);

  /* Back to the first page whenever the result set changes shape */
  useEffect(() => { setPage(1); }, [deviceFilter, statusFilter, typeFilter, sortBy, pageSize]);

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

  const pageCount = Math.max(1, Math.ceil(visible.length / pageSize));
  const safePage  = Math.min(page, pageCount);
  const start     = (safePage - 1) * pageSize;
  const shown     = visible.slice(start, start + pageSize);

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
        </div>
      </div>

      {/* ============================================================
          RESULTS
          ============================================================ */}
      <Card padded={false} className="overflow-hidden">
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
            <ul className="divide-y divide-line md:hidden">
              {shown.map((a) => {
                const tone = getAlertTone(a.type);
                const Icon = getAlertIcon(a.type);
                return (
                  <li
                    key={`${a.deviceId}:${a.id}`}
                    className="px-3 py-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <Badge tone={tone} Icon={Icon}>{a.type}</Badge>
                      <p className="shrink-0 text-right font-mono text-xs leading-tight text-fg-muted">
                        {a.date || '—'}
                        <br />
                        {a.time || '—'}
                      </p>
                    </div>
                    <div className="mt-2 flex items-end justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-semibold text-fg">{a.deviceName}</p>
                        <code className="font-mono text-xs text-fg-muted">{a.deviceId}</code>
                      </div>
                      <p className="shrink-0 text-base font-bold tabular-nums text-fg">
                        {a.flowRate.toFixed(1)}
                        <span className="ml-1 text-xs font-medium text-fg-subtle">LPM</span>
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
              {/* table-fixed + <colgroup>: widths come from here, not from cell content, so
                  Acknowledge <-> Undo (and Unacknowledged <-> Acknowledged + time) never
                  moves the columns. */}
              <table className="w-full min-w-[900px] table-fixed text-[14px]">
                <colgroup>
                  <col className="w-28" />
                  <col className="w-44" />
                  <col className="w-32" />
                  <col />
                  <col className="w-44" />
                  <col className="w-40" />
                </colgroup>
                <thead className="border-b border-line-strong bg-fill-2">
                  <tr>
                    {['When', 'Alert', 'Flow rate', 'Device', 'Status'].map((h) => (
                      <th key={h} scope="col" className="th">{h}</th>
                    ))}
                    <th scope="col" className="th text-right">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {shown.map((a) => {
                    const tone = getAlertTone(a.type);
                    const Icon = getAlertIcon(a.type);
                    return (
                      <tr
                        key={`${a.deviceId}:${a.id}`}
                        className="transition-colors hover:bg-fill-2"
                      >
                        <td className="px-3 py-2 align-middle">
                          <p className="font-mono text-xs font-semibold text-fg-2">{a.date || '—'}</p>
                          <p className="font-mono text-xs text-fg-subtle">{a.time || '—'}</p>
                        </td>
                        <td className="px-3 py-2 align-middle">
                          <Badge tone={tone} Icon={Icon}>{a.type}</Badge>
                        </td>
                        <td className="px-3 py-2 align-middle">
                          <p className="font-semibold tabular-nums text-fg">
                            {a.flowRate.toFixed(1)}
                            <span className="ml-1 text-xs font-medium text-fg-subtle">LPM</span>
                          </p>
                        </td>
                        <td className="overflow-hidden px-3 py-2 align-middle">
                          <p className="truncate font-semibold text-fg-2">{a.deviceName}</p>
                          <code className="block truncate font-mono text-xs text-fg-muted">{a.deviceId}</code>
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

            {/* ---- Pagination footer (same as the Devices page) ---- */}
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line-strong bg-fill-1 px-3 py-2 text-xs text-fg-muted">
              <p>
                Showing{' '}
                <span className="font-semibold text-fg">
                  {start + 1}–{Math.min(start + pageSize, visible.length)}
                </span>{' '}
                of <span className="font-semibold text-fg">{visible.length}</span>
              </p>

              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1.5">
                  Rows
                  <select
                    value={pageSize}
                    onChange={(e) => setPageSize(Number(e.target.value))}
                    aria-label="Rows per page"
                    className="h-7 rounded border border-line-strong bg-raised px-1.5 text-xs font-semibold text-fg-2 focus:outline-none focus:ring-2 focus:ring-teal-400/20"
                  >
                    {PAGE_SIZES.map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                </label>

                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="!h-7 !w-7"
                    aria-label="Previous page"
                    disabled={safePage <= 1}
                    onClick={() => setPage(safePage - 1)}
                  >
                    <FaChevronLeft size={10} />
                  </Button>
                  <span className="min-w-[4.5rem] text-center font-semibold tabular-nums text-fg-2">
                    {safePage} / {pageCount}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="!h-7 !w-7"
                    aria-label="Next page"
                    disabled={safePage >= pageCount}
                    onClick={() => setPage(safePage + 1)}
                  >
                    <FaChevronRight size={10} />
                  </Button>
                </div>
              </div>
            </div>
          </>
        )}
      </Card>

      <Toast toast={ack.toast} onClose={ack.clearToast} />
    </>
  );
}