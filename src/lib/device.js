/**
 * Everything about a DEVICE that is not React:
 *   1. connection status   (online / offline from the live_data timestamp)
 *   2. alert thresholds    (limits derived from household size)
 *   3. default settings    (what a newly linked device starts with)
 *   4. display helpers     (labels and gauge level for cards / tables)
 */
import { formatAgo } from '@/lib/format';

/* ============================================================
   1. CONNECTION STATUS
   ============================================================ */

/* The firmware pushes live_data every second, so 60 s of silence
   (60 missed pushes) is unambiguously "offline". */
export const STALE_THRESHOLD_MS = 60_000;

/* The firmware stamps readings with local time shifted +8 h (Malaysia).
   Subtract it to get a real UTC timestamp. */
export const DEVICE_TZ_SHIFT_MS = 8 * 60 * 60 * 1000; // 28 800 000

/** Convert a device-side timestamp to real epoch ms (0 when missing). */
export const fromDeviceTime = (raw) => {
  const n = Number(raw || 0);
  return n > 0 ? n - DEVICE_TZ_SHIFT_MS : 0;
};

/**
 * Online status from a `live_data` snapshot.
 * @param {object|null} live  the live_data node
 * @param {number} now        current time in ms
 * @returns {{ isOnline: boolean, secondsAgo: number|null }}
 */
export function getConnection(live, now) {
  const ts = fromDeviceTime(live?.timestamp);
  if (ts <= 0) return { isOnline: false, secondsAgo: null };
  return {
    isOnline: now - ts < STALE_THRESHOLD_MS,
    secondsAgo: Math.max(0, Math.floor((now - ts) / 1000)),
  };
}

/** Raw firmware status → UI status ('ok' | 'warn' | 'leak' | 'offline'). */
export function resolveStatus(isOnline, rawStatus) {
  if (!isOnline) return 'offline';
  if (rawStatus === 'LEAK') return 'leak';
  if (rawStatus === 'ALERT') return 'warn';
  return 'ok';
}

/* Sort priority — problems first. */
const STATUS_RANK = { leak: 0, warn: 1, offline: 2, ok: 3 };
export const statusRank = (status) => STATUS_RANK[status] ?? 9;

/* ============================================================
   2. HOUSEHOLD-BASED ALERT LIMITS — the ONLY place the numbers live
   ============================================================
   The user never edits these. They only say how many people live in the
   home; the limits are derived from that:

     High flow (LPM)              10 + 3 × people          (max 45)
     Continuous flow (minutes)    30 + 10 × people         (max 120)
     Water hammer spike (LPM)     5 + 0.5 × people         (max 15)
     Off-hours min. duration (m)  1 + floor(people / 4)    (max 5)

   Calibration is a hardware property (not a household one), so it is fixed. */
export const HOUSEHOLD_MIN = 1;
export const HOUSEHOLD_MAX = 20;
export const DEFAULT_HOUSEHOLD_SIZE = 4;
export const CALIBRATION_FACTOR = 1.1;

const round1 = (n) => Math.round(n * 10) / 10;

/** Whole number inside 1–20 (falls back to the default for junk input). */
export function clampHousehold(value) {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return DEFAULT_HOUSEHOLD_SIZE;
  return Math.min(HOUSEHOLD_MAX, Math.max(HOUSEHOLD_MIN, n));
}

/** Everything the system decides for a device, from the household size. */
export function computeThresholds(people) {
  const n = clampHousehold(people);

  return {
    household_size: n,
    calibration_factor: CALIBRATION_FACTOR,
    max_flow_threshold: round1(Math.min(45, 10 + 3 * n)),
    max_continuous_minutes: Math.min(120, 30 + 10 * n),
    hammer_threshold_lpm: round1(Math.min(15, 5 + 0.5 * n)),
    off_hours_min_duration_minutes: Math.min(5, 1 + Math.floor(n / 4)),
    hammer_alerts_enabled: true, // always on — not a user setting
  };
}

/* ============================================================
   3. DEFAULT SETTINGS
   ============================================================
   Only settings the USER can change live here; every alert limit comes
   from computeThresholds(). Used by AddDeviceModal (writes the full node
   once when linking) and the Settings page (fallback while a field is
   missing). */
export const DEFAULT_DEVICE_SETTINGS = {
  alerts_enabled: true,

  off_hours_alerts_enabled: true,
  off_hours_start: '00:00',
  off_hours_end: '06:00',
};

/** The complete `devices/{id}/settings` node for a freshly linked device. */
export function buildInitialDeviceSettings(people) {
  return {
    ...DEFAULT_DEVICE_SETTINGS,
    ...computeThresholds(people),
    updated_at: Date.now(),
  };
}

/* ============================================================
   4. DISPLAY HELPERS (dashboard card + device table)
   ============================================================ */

/** Flow (LPM) at which the water gauge is completely full. */
export const FLOW_FULL_SCALE_LPM = 40;
/** Decorative floor so a calm, online device still shows some water. */
export const MIN_ONLINE_LEVEL = 12;

/** Status → WaterFill tone */
export const WATER_TONE = { ok: 'water', warn: 'warn', leak: 'leak', offline: 'offline' };

/** Label + subtitle for a device, shared by the dashboard card and the device table. */
export function describeDevice(d) {
  if (d.loading) {
    return { chip: 'info', label: 'Connecting', subtitle: 'Waiting for first reading…' };
  }
  switch (d.status) {
    case 'leak':
      return {
        chip: 'leak',
        label: 'Leak detected',
        subtitle: d.alertReason ? `${d.alertReason} detected` : 'Continuous flow detected',
      };
    case 'warn':
      return {
        chip: 'warn',
        label: 'Unusual flow',
        subtitle: d.alertReason ? `${d.alertReason} detected` : 'Flow pattern needs a look',
      };
    case 'offline':
      return {
        chip: 'offline',
        label: 'Offline',
        subtitle: d.secondsAgo !== null ? `Last seen ${formatAgo(d.secondsAgo)}` : 'Never connected',
      };
    default:
      return d.flow > 0
        ? { chip: 'ok', label: 'Flowing', subtitle: 'Live · water is running' }
        : { chip: 'ok', label: 'Idle', subtitle: 'Live · no flow' };
  }
}

/** "Live" / "42s ago" / "Never" — for the Last seen column. */
export function lastSeenLabel(d) {
  if (d.loading) return '…';
  if (d.isOnline) return 'Live';
  return d.secondsAgo !== null ? formatAgo(d.secondsAgo) : 'Never';
}

/** 0–100 gauge level for a device. */
export function gaugeLevel(d) {
  if (d.status === 'offline') return 0;
  return Math.max(MIN_ONLINE_LEVEL, Math.min(100, (d.flow / FLOW_FULL_SCALE_LPM) * 100));
}
