/**
 * Hooks for ALERTS.
 *
 *   useAllAlerts          every alert of every device (Alerts page)
 *   useRecentAlerts       the newest few (dashboard card), built on useAllAlerts
 *   useAlertAcknowledge   acknowledge / undo with toast feedback
 */
import { useCallback, useMemo, useState } from 'react';
import { alertKey, normalizeAlert, setAlertsAcknowledged } from '@/lib/alerts';
import { useDeviceSubscriptions } from '@/hooks/useDevices';

/* ============================================================
   ALL ALERTS   users/{uid}/devices/{id}/alerts
   ============================================================ */

/**
 * Flat list of every alert across the given devices (unsorted), each in the
 * shape `normalizeAlert` produces, kept live — including `acknowledged`.
 *
 * @param {string|undefined} uid
 * @param {Record<string,{id,name}>} devices  from useDevices / useDeviceFleet
 * @returns {{ alerts: Array, ready: boolean }}
 */
export function useAllAlerts(uid, devices) {
  const ids = Object.keys(devices);

  const alertsMap = useDeviceSubscriptions(
    ids,
    (id) => `users/${uid}/devices/${id}/alerts`,
    { label: 'useAllAlerts', enabled: Boolean(uid), scope: uid },
  );

  return useMemo(() => {
    const alerts = [];

    Object.entries(alertsMap).forEach(([deviceId, raw]) => {
      if (!devices[deviceId]) return; // unlinked
      const name = devices[deviceId].name || deviceId;
      Object.entries(raw).forEach(([key, val]) => {
        alerts.push(normalizeAlert(deviceId, name, key, val));
      });
    });

    return { alerts, ready: ids.every((id) => id in alertsMap) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alertsMap, devices]);
}

/* ============================================================
   RECENT ALERTS — newest first
   ============================================================ */

/** @returns {{ alerts: Array, ready: boolean }} */
export function useRecentAlerts(uid, devices, limit = 5) {
  const { alerts, ready } = useAllAlerts(uid, devices);

  return useMemo(() => ({
    alerts: [...alerts].sort((a, b) => b.timestamp - a.timestamp).slice(0, limit),
    ready,
  }), [alerts, ready, limit]);
}

/* ============================================================
   ACKNOWLEDGE
   ============================================================ */

/**
 * State + handlers for acknowledging alerts.
 *
 * The alert lists come from realtime listeners, which fire immediately on a
 * local write — so this hook only tracks the in-flight state and the toast;
 * it never has to patch list state by hand.
 *
 * @param {string|undefined} uid
 * @returns {{
 *   acknowledge:     (alert) => Promise<boolean>,
 *   unacknowledge:   (alert) => Promise<boolean>,
 *   acknowledgeMany: (alerts) => Promise<boolean>,
 *   isPending:       (alert) => boolean,
 *   bulkPending:     boolean,
 *   toast:           {type: string, message: string} | null,
 *   clearToast:      () => void,
 * }}
 */
export function useAlertAcknowledge(uid) {
  const [pending, setPending]         = useState(() => new Set());
  const [bulkPending, setBulkPending] = useState(false);
  const [toast, setToast]             = useState(null);

  const run = useCallback(async (alerts, acknowledged) => {
    const targets = alerts.filter((a) => Boolean(a.acknowledged) !== acknowledged);
    if (targets.length === 0) return false;

    const keys = targets.map(alertKey);
    setPending((prev) => {
      const next = new Set(prev);
      keys.forEach((k) => next.add(k));
      return next;
    });

    try {
      const count = await setAlertsAcknowledged(uid, targets, acknowledged);

      if (count > 0) {
        setToast({
          type: 'success',
          message: acknowledged
            ? count === 1 ? 'Alert acknowledged' : `${count} alerts acknowledged`
            : 'Alert marked as unacknowledged',
        });
      }
      return true;
    } catch (err) {
      console.error('[useAlertAcknowledge] write failed:', err);
      setToast({
        type: 'error',
        message: acknowledged
          ? 'Could not acknowledge the alert. Please try again.'
          : 'Could not undo the acknowledgement. Please try again.',
      });
      return false;
    } finally {
      setPending((prev) => {
        const next = new Set(prev);
        keys.forEach((k) => next.delete(k));
        return next;
      });
    }
  }, [uid]);

  const acknowledge   = useCallback((alert) => run([alert], true),  [run]);
  const unacknowledge = useCallback((alert) => run([alert], false), [run]);

  const acknowledgeMany = useCallback(async (alerts) => {
    setBulkPending(true);
    try {
      return await run(alerts, true);
    } finally {
      setBulkPending(false);
    }
  }, [run]);

  const isPending  = useCallback((alert) => pending.has(alertKey(alert)), [pending]);
  const clearToast = useCallback(() => setToast(null), []);

  return { acknowledge, unacknowledge, acknowledgeMany, isPending, bulkPending, toast, clearToast };
}
