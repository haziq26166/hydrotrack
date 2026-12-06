/**
 * Small formatting helpers (time, plurals, date keys).
 * Pure functions only — no React, no Firebase.
 */

const pad = (n) => String(n).padStart(2, '0');

/** Humanize "X seconds ago" into a compact label (e.g. "42s ago", "3h ago"). */
export function formatAgo(seconds) {
  if (seconds === null || seconds === undefined) return '';
  if (seconds < 60)    return `${seconds}s ago`;
  if (seconds < 3600)  return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

/** "1 device" / "3 devices" */
export function plural(n, singular, pluralForm = `${singular}s`) {
  return `${n} ${n === 1 ? singular : pluralForm}`;
}

/**
 * History keys in the database are local dates: "YYYY-MM-DD".
 * `monthIndex` is 0-based (like Date#getMonth).
 */
export const dateKeyFromParts = (year, monthIndex, day) =>
  `${year}-${pad(monthIndex + 1)}-${pad(day)}`;

/* ---- Malaysia time (UTC+8, no DST) ----
   Every "which day is it?" decision uses Malaysia's calendar, whatever
   timezone the viewer's browser happens to be set to — the firmware keys
   its history records the same way. */
export const MY_OFFSET_MS = 8 * 60 * 60 * 1000;

/** Calendar parts of a real epoch-ms instant, as seen in Malaysia. */
export function myParts(ts = Date.now()) {
  const d = new Date(ts + MY_OFFSET_MS); // read with the getUTC* methods only
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth(), // 0-based
    day: d.getUTCDate(),
    weekday: d.getUTCDay(),
  };
}

/** "YYYY-MM-DD" of a real epoch-ms instant in Malaysia (empty when missing). */
export function dateKeyMY(ts = Date.now()) {
  if (!ts) return '';
  const { year, month, day } = myParts(ts);
  return dateKeyFromParts(year, month, day);
}

/** "5 Dec 2026" — a Malaysia calendar date for a real epoch-ms instant. */
export function formatDateMY(ts) {
  if (!ts) return '';
  return new Date(ts).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kuala_Lumpur',
  });
}

export const dateKey = (d) => dateKeyMY(d.getTime());

/** "2026-03" — the prefix shared by every day key in that month. */
export const monthKeyPrefix = (year, monthIndex) => `${year}-${pad(monthIndex + 1)}`;

/* "12 Mar 2026, 14:05" — empty string when there is no timestamp. */
export function formatDateTime(ts) {
  if (!ts) return '';
  try {
    return new Date(ts).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kuala_Lumpur' });
  } catch {
    return '';
  }
}
