/**
 * Alert helpers (no React state): classification, normalising a database
 * record, and acknowledging alerts.
 */
import { FaBell, FaTriangleExclamation, FaClock, FaMoon, FaWater } from 'react-icons/fa6';
import { database, ref, update, serverTimestamp } from '@/services/firebase';

/* ============================================================
   CLASSIFICATION — single source of truth for colour + icon
   (used by the Alerts page and the dashboard's Recent Alerts card)
   ============================================================ */
export function getAlertTone(type = '') {
  const t = type.toLowerCase();
  if (t.includes('hammer'))     return 'violet';
  if (t.includes('high'))       return 'red';
  if (t.includes('continuous')) return 'amber';
  if (t.includes('off-hours'))  return 'aqua';
  return 'slate';
}

export function getAlertIcon(type = '') {
  const t = type.toLowerCase();
  if (t.includes('hammer'))     return FaWater;
  if (t.includes('high'))       return FaTriangleExclamation;
  if (t.includes('continuous')) return FaClock;
  if (t.includes('off-hours'))  return FaMoon;
  return FaBell;
}

/* ============================================================
   NORMALISING a record from users/{uid}/devices/{id}/alerts/{key}
   ============================================================ */

/** Stable identity of an alert across devices. */
export const alertKey = (alert) => `${alert.deviceId}:${alert.id}`;

/** RTDB path of a single alert record. */
export const alertPath = (uid, deviceId, alertId) =>
  `users/${uid}/devices/${deviceId}/alerts/${alertId}`;

/** Raw database record → the shape every screen uses. */
export function normalizeAlert(deviceId, deviceName, key, val) {
  return {
    key: `${deviceId}:${key}`,
    id: key,
    deviceId,
    deviceName,
    type: val.type || 'Leak Alert',
    flowRate: Number(val.flow_rate || 0),
    date: val.date || '',
    time: val.time || '',
    timestamp: Number(val.timestamp || 0),
    acknowledged: val.acknowledged === true,
    acknowledgedAt: Number(val.acknowledged_at || 0),
  };
}

/* ============================================================
   ACKNOWLEDGING
   ============================================================ */

/* Realtime Database multi-path updates are atomic per call; keep each call a
   sensible size so "acknowledge all" on a long history can't build a huge payload. */
const CHUNK_SIZE = 200;

/**
 * Mark alerts as acknowledged (or revert them).
 *
 * Writes three fields on each alert record:
 *   acknowledged        boolean
 *   acknowledged_at     server timestamp (null when reverted)
 *   acknowledged_by     uid              (null when reverted)
 *
 * Alerts already in the requested state are skipped, so calling this twice is
 * harmless. Resolves with the number of alerts actually written.
 */
export async function setAlertsAcknowledged(uid, alerts, acknowledged = true) {
  if (!uid) throw new Error('You must be signed in to acknowledge alerts.');

  const targets = alerts.filter(
    (a) => a && a.id && a.deviceId && Boolean(a.acknowledged) !== acknowledged,
  );
  if (targets.length === 0) return 0;

  for (let i = 0; i < targets.length; i += CHUNK_SIZE) {
    const updates = {};

    for (const a of targets.slice(i, i + CHUNK_SIZE)) {
      const base = alertPath(uid, a.deviceId, a.id);
      updates[`${base}/acknowledged`]    = acknowledged;
      updates[`${base}/acknowledged_at`] = acknowledged ? serverTimestamp() : null;
      updates[`${base}/acknowledged_by`] = acknowledged ? uid : null;
    }

    await update(ref(database), updates);
  }

  return targets.length;
}
