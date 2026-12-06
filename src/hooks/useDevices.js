/**
 * Hooks for a user's DEVICES (their list, default device, live status).
 *
 * The big idea: devices are listed once in `useDevices`, and every other
 * "per-device" hook (here and in useAlerts / useUsageHistory / History)
 * reuses ONE generic helper, `useDeviceSubscriptions`, to listen to one
 * database path per device.
 *
 *   useDevices ──► list of linked devices
 *        └─► useDeviceFleet   live data + online/offline for every device
 *        └─► useLeakStatus    tiny app-wide leak summary
 *   useDefaultDevice          which device the dashboard opens on
 */
import { useEffect, useMemo, useState } from 'react';
import { database, ref, onValue } from '@/services/firebase';
import { getConnection, resolveStatus, fromDeviceTime } from '@/lib/device';
import { dateKeyMY, formatDateMY } from '@/lib/format';

/* ============================================================
   GENERIC HELPER — one realtime listener per device
   ============================================================ */

/**
 * Subscribe to `pathFor(id)` for every id and keep the values in a map.
 *
 *   • re-subscribes only when the SET of ids (or `scope`) changes,
 *   • drops the data of devices that were unlinked,
 *   • a failed listener is logged and counts as "loaded, but empty".
 *
 * @param {string[]} ids
 * @param {(id: string) => string} pathFor   database path for one device
 * @param {object}  [opts]
 * @param {string}  [opts.label]    name used in console errors
 * @param {*}       [opts.empty={}] value stored when the node does not exist
 * @param {boolean} [opts.enabled=true]  set false to pause (e.g. no uid yet)
 * @param {string}  [opts.scope]    anything the paths depend on (e.g. uid)
 * @returns {Record<string, *>} map of deviceId → value (missing id = still loading)
 */
export function useDeviceSubscriptions(ids, pathFor, opts = {}) {
  const { label = 'useDeviceSubscriptions', empty = {}, enabled = true, scope } = opts;
  const [values, setValues] = useState({});

  const idsKey = JSON.stringify([...ids].sort());

  useEffect(() => {
    if (!enabled) return undefined;
    const list = JSON.parse(idsKey);

    /* Drop values of devices that were unlinked */
    setValues((prev) => {
      const keys = Object.keys(prev);
      if (keys.every((k) => list.includes(k))) return prev;
      return Object.fromEntries(keys.filter((k) => list.includes(k)).map((k) => [k, prev[k]]));
    });

    const unsubs = list.map((id) =>
      onValue(
        ref(database, pathFor(id)),
        (snap) => {
          const value = snap.val() ?? empty;
          setValues((prev) => (prev[id] === value ? prev : { ...prev, [id]: value }));
        },
        (err) => {
          console.error(`[${label}] subscription failed:`, err);
          setValues((prev) => (id in prev ? prev : { ...prev, [id]: empty }));
        },
      ),
    );

    return () => unsubs.forEach((unsub) => unsub());
    // pathFor is rebuilt every render on purpose; `scope` + `idsKey` decide when to resubscribe
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey, enabled, scope]);

  return values;
}

/* ============================================================
   DEVICE LIST   users/{uid}/user_devices
   ============================================================ */

/** Returns { devices: Record<id, { id, name, linkedAt }>, loading } */
export function useDevices(uid) {
  const [devices, setDevices] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setDevices({});
      setLoading(false);
      return;
    }

    const unsub = onValue(
      ref(database, `users/${uid}/user_devices`),
      (snap) => {
        const raw = snap.val() || {};
        const mapped = Object.fromEntries(
          Object.entries(raw).map(([id, meta]) => [
            id,
            { id, name: meta.name || id, linkedAt: meta.linked_at || 0 },
          ])
        );
        setDevices(mapped);
        setLoading(false);
      },
      (err) => {
        console.error('[useDevices] subscription failed:', err);
        setLoading(false);
      }
    );

    return unsub;
  }, [uid]);

  return { devices, loading };
}

/* ============================================================
   DEFAULT DEVICE   users/{uid}/default_device_id
   ============================================================ */

/** Returns { defaultId: string | null, loading: boolean } */
export function useDefaultDevice(uid) {
  const [defaultId, setDefaultId] = useState(null);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    if (!uid) {
      setDefaultId(null);
      setLoading(false);
      return undefined;
    }

    const unsub = onValue(
      ref(database, `users/${uid}/default_device_id`),
      (snap) => {
        setDefaultId(snap.val() || null);
        setLoading(false);
      },
      (err) => {
        console.error('[useDefaultDevice] subscription failed:', err);
        setLoading(false);
      },
    );

    return unsub;
  }, [uid]);

  return { defaultId, loading };
}

/* ============================================================
   FLEET — live view of ALL of a user's devices
   ============================================================ */

/**
 * Each entry in `list`:
 *   { id, name, linkedAt, live, loading,
 *     isOnline, secondsAgo,
 *     rawStatus,                // NORMAL | ALERT | LEAK | …
 *     alertReason,              // 'High flow' | 'Water hammer' | … ('' when normal)
 *     status,                   // 'ok' | 'warn' | 'leak' | 'offline'
 *     flow, usage, peak,        // flow forced to 0 while offline (stale otherwise)
 *     usageDate,                // "5 Dec 2026" — the Malaysia day `usage` was recorded on
 *     usageIsToday }            // false when `usage` is a leftover from an earlier day
 *
 * `summary` aggregates the fleet for the banner and KPI strip.
 */
export function useDeviceFleet(uid) {
  const { devices, loading } = useDevices(uid);
  const [now, setNow] = useState(() => Date.now());

  /* One shared clock re-evaluates online/offline every 15 s,
     so the UI flips to "offline" even if no new event arrives. */
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(id);
  }, []);

  const liveMap = useDeviceSubscriptions(
    Object.keys(devices),
    (id) => `devices/${id}/live_data`,
    { label: 'useDeviceFleet' },
  );

  const list = useMemo(() => {
    const t = Math.max(now, Date.now());

    return Object.values(devices).map((d) => {
      const live = liveMap[d.id];
      const ready = live !== undefined;
      const conn = getConnection(live, t);
      const isOnline = ready && conn.isOnline;
      const rawStatus = String(live?.leak_status ?? 'NORMAL').toUpperCase();

      /* `todays_usage` only resets when the device itself rolls over at
         midnight. While it is offline the last total stays in the database,
         so check which Malaysia day the reading was actually taken on. */
      const readAt = fromDeviceTime(live?.timestamp);
      const usageIsToday = readAt > 0 && dateKeyMY(readAt) === dateKeyMY(t);

      return {
        id: d.id,
        name: d.name,
        linkedAt: d.linkedAt,
        live: live || {},
        loading: !ready,
        isOnline,
        secondsAgo: conn.secondsAgo,
        rawStatus,
        alertReason: String(live?.alert_reason || ''),
        status: resolveStatus(isOnline, rawStatus),
        flow: isOnline ? Number(live?.current_flow || 0) : 0,
        usage: Number(live?.todays_usage || 0),
        usageDate: formatDateMY(readAt),
        usageIsToday,
        peak: Number(live?.highest_flow_rate || 0),
      };
    });
  }, [devices, liveMap, now]);

  const summary = useMemo(() => {
    const ready = list.filter((d) => !d.loading);

    return {
      total: list.length,
      online: ready.filter((d) => d.isOnline).length,
      offline: ready.filter((d) => !d.isOnline).length,
      leakDevices: list.filter((d) => d.status === 'leak'),
      warnDevices: list.filter((d) => d.status === 'warn'),
      totalFlow: list.reduce((s, d) => s + d.flow, 0),
      totalUsage: list.reduce((s, d) => s + (d.usageIsToday ? d.usage : 0), 0),
      connecting: list.some((d) => d.loading),
    };
  }, [list]);

  return { devices, list, summary, loading };
}

/* ============================================================
   LEAK STATUS — app-wide summary, cheap enough for the layout
   ============================================================ */

/**
 * Listens only to `devices/{id}/live_data/leak_status` (a tiny child that
 * changes rarely) instead of the whole `live_data` node (which changes every
 * second).
 *
 * Trade-off: a device that dies while reporting LEAK keeps its last status
 * here until it reports again. The dashboard banner still shows "offline"
 * for that device, because it checks the timestamp.
 *
 * @returns {{ level: 'ok'|'warn'|'leak', leakCount, alertCount, deviceCount }}
 */
export function useLeakStatus(uid) {
  const { devices } = useDevices(uid);
  const ids = useMemo(() => Object.keys(devices).sort(), [devices]);

  const statuses = useDeviceSubscriptions(
    ids,
    (id) => `devices/${id}/live_data/leak_status`,
    { label: 'useLeakStatus', empty: null },
  );

  return useMemo(() => {
    let leakCount = 0;
    let alertCount = 0;

    for (const id of ids) {
      const s = String(statuses[id] ?? '').toUpperCase();
      if (s === 'LEAK') leakCount += 1;
      else if (s === 'ALERT') alertCount += 1;
    }

    return {
      level: leakCount > 0 ? 'leak' : alertCount > 0 ? 'warn' : 'ok',
      leakCount,
      alertCount,
      deviceCount: ids.length,
    };
  }, [ids, statuses]);
}
