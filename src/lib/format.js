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

export const dateKey = (d) => dateKeyFromParts(d.getFullYear(), d.getMonth(), d.getDate());

/** "2026-03" — the prefix shared by every day key in that month. */
export const monthKeyPrefix = (year, monthIndex) => `${year}-${pad(monthIndex + 1)}`;

/* "12 Mar 2026, 14:05" — empty string when there is no timestamp. */
export function formatDateTime(ts) {
  if (!ts) return '';
  try {
    return new Date(ts).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return '';
  }
}
