import { useMemo } from 'react';
import { dateKeyMY, myParts } from '@/lib/format';
import { useDeviceSubscriptions } from '@/hooks/useDevices';

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * Daily water usage for the last 7 days (today included), summed across devices.
 *
 * Reads users/{uid}/devices/{id}/history/{YYYY-MM-DD}/total_volume.
 * For today it uses max(history, live todays_usage) per device, so the live
 * figure is never double-counted if history is also written during the day.
 *
 * @param {string|undefined} uid
 * @param {Array} fleetList  `list` from useDeviceFleet (needs id + usage)
 * @returns {{ days: Array<{key,label,total,isToday}>, weekTotal: number, avgPerDay: number, ready: boolean }}
 */
export function useUsageHistory(uid, fleetList) {
  const historyMap = useDeviceSubscriptions(
    fleetList.map((d) => d.id),
    (id) => `users/${uid}/devices/${id}/history`,
    { label: 'useUsageHistory', enabled: Boolean(uid), scope: uid },
  );

  return useMemo(() => {
    /* Days are Malaysia calendar days (UTC+8, no DST), so stepping back a
       whole number of 24 h blocks always lands on the previous day. */
    const nowMs = Date.now();
    const todayKey = dateKeyMY(nowMs);

    const days = Array.from({ length: 7 }, (_, i) => {
      const ts = nowMs - (6 - i) * DAY_MS;
      const key = dateKeyMY(ts);
      const isToday = key === todayKey;

      const total = fleetList.reduce((sum, dev) => {
        const fromHistory = Number(historyMap[dev.id]?.[key]?.total_volume || 0);
        /* A live total left over from an earlier day must not count as today's. */
        const live = dev.usageIsToday ? dev.usage : 0;
        return sum + (isToday ? Math.max(fromHistory, live) : fromHistory);
      }, 0);

      return {
        key,
        label: isToday ? 'Today' : WEEKDAYS[myParts(ts).weekday],
        total,
        isToday,
      };
    });

    const weekTotal = days.reduce((s, d) => s + d.total, 0);

    return {
      days,
      weekTotal,
      avgPerDay: weekTotal / 7,
      ready: fleetList.every((d) => d.id in historyMap),
    };
  }, [fleetList, historyMap]);
}
