// ============================================================================
// alert-watcher.mjs — channel 2: Realtime Database alert listener
// ----------------------------------------------------------------------------
//   new alert in /users/{uid}/devices/{id}/alerts  (notified: false)
//        ──► branded email via SMTP  ──► set notified: true
// ============================================================================

import { config, db, transporter, mailFrom, DEVICE_TZ_SHIFT_MS } from './config.mjs';
import { buildAlertEmailHtml, buildAlertEmailText } from './email-templates.mjs';

/* ============================================================
   RTDB ALERT LISTENER
   ============================================================ */
/*
   We attach `child_added` and `child_changed` listeners on `users`:

    • `child_added`   fires once for every existing user at startup (this is
      the initial scan) and again for each newly registered user.
    • `child_changed` fires whenever anything inside ONE user's subtree changes
      (new alert, notified-flag write, history write, settings change) and
      delivers only that user's data, instead of re-reading every user.

   Two safeguards prevent duplicate emails:

    • `inFlightAlerts` — a synchronous Set keyed by `uid/deviceId/alertId`.
      Once we start sending an alert, no other callback invocation can
      dispatch the same alert again, even if the snapshot re-fires before
      our `.set(notified, true)` round-trip completes.

    • `alert.notified` in RTDB — once we've successfully sent, we flip this
      to `true`, so the next snapshot naturally skips the alert.
*/
const inFlightAlerts = new Set();
const alertDedupeKey = (uid, deviceId, alertKey) => `${uid}/${deviceId}/${alertKey}`;

async function sendAlertEmail({ uid, deviceId, alertKey, alert, recipientEmail, displayName }) {
  const type     = String(alert.type || 'Leak Alert').replace(/[\r\n]+/g, ' ').trim();
  const date     = String(alert.date || '—');
  const time     = String(alert.time || '—');
  const flowRate = Number(alert.flow_rate || 0).toFixed(1);

  try {
    await transporter.sendMail({
      from:    mailFrom,
      to:      `"${displayName}" <${recipientEmail}>`,
      subject: `HydroTrack Alert: ${type} on ${deviceId}`,
      text:    buildAlertEmailText({ name: displayName, deviceId, type, date, time, flowRate }),
      html:    buildAlertEmailHtml({ name: displayName, deviceId, type, date, time, flowRate }),
    });

    /* Mark as notified only AFTER a successful send — if the send fails,
       `notified` stays `false` and the next snapshot will retry. */
    await db.ref(`users/${uid}/devices/${deviceId}/alerts/${alertKey}/notified`).set(true);

    console.log(`[alert] sent ${uid}/${deviceId}/${alertKey} -> ${recipientEmail}`);
  } catch (err) {
    console.error(`[alert-error] ${uid}/${deviceId}/${alertKey}:`, err?.message || err);
  }
}

/* Scan ONE user's subtree for alerts that still need emailing. */
export function processUserAlerts(uid, user) {
  if (!user || typeof user !== 'object') return;

  /* Dynamically read the recipient address */
  const recipientEmail = user.email;
  if (!recipientEmail) return;

  /* Respect the user's email-notification preference. Missing setting
     defaults to "on" so existing users keep receiving alerts. */
  if ((user?.settings?.email_notifications ?? true) === false) return;

  const now         = Date.now();
  const lookbackMs  = config.alertLookbackSeconds * 1000;
  const displayName = user.displayName || 'HydroTrack User';
  const devices     = user.devices || {};

  for (const [deviceId, deviceData] of Object.entries(devices)) {
    const alerts = deviceData?.alerts;
    if (!alerts || typeof alerts !== 'object') continue;

    for (const [alertKey, alert] of Object.entries(alerts)) {
      if (!alert || alert.notified) continue;

      /* Skip alerts older than the lookback window to avoid flooding
         users after extended downtime. */
      const rawTs = Number(alert.timestamp || 0);
      const alertTs = rawTs > 0 ? rawTs - DEVICE_TZ_SHIFT_MS : 0; // Reverse the 8-hour shift
      if (alertTs > 0 && (now - alertTs) > lookbackMs) continue;

      const key = alertDedupeKey(uid, deviceId, alertKey);
      if (inFlightAlerts.has(key)) continue;

      inFlightAlerts.add(key);
      sendAlertEmail({
        uid,
        deviceId,
        alertKey,
        alert,
        recipientEmail,
        displayName,
      }).finally(() => inFlightAlerts.delete(key));
    }
  }
}

export function attachAlertListener() {
  const usersRef = db.ref('users');

  const onUser  = (snapshot) => processUserAlerts(snapshot.key, snapshot.val());
  const onError = (err) => console.error('[rtdb] listener error:', err?.message || err);

  usersRef.on('child_added',   onUser, onError);
  usersRef.on('child_changed', onUser, onError);

  console.log('[rtdb] alert listener attached to /users (child_added + child_changed)');
}

/** Stop listening (used on shutdown). */
export async function detachAlertListener() {
  await db.ref('users').off();
}
