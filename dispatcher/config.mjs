// ============================================================================
// config.mjs — everything the notification server needs before it can run
// ----------------------------------------------------------------------------
//   • reads and validates .env (fails fast on missing / placeholder secrets)
//   • starts Firebase Admin (Auth + Realtime Database)
//   • creates the one shared SMTP transport
// Every other module imports from here, so nothing is configured twice.
// ============================================================================

import 'dotenv/config';
import fs from 'node:fs';
import nodemailer from 'nodemailer';
import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getDatabase } from 'firebase-admin/database';

/* ============================================================
   CONFIG — read from .env
   ============================================================ */
export const config = {
  port:        Number(process.env.RESET_PORT || 8787),
  appUrl:      (process.env.APP_URL || 'http://localhost:5173').replace(/\/+$/, ''),
  corsOrigin:  process.env.ALLOWED_ORIGIN || process.env.APP_URL || 'http://localhost:5173',
  saPath:      process.env.FIREBASE_SERVICE_ACCOUNT_PATH,

  // RTDB URL — required by the alert listener. Falls back to the legacy
  // env var name used by the old dispatcher/index.mjs.
  dbUrl:       process.env.FIREBASE_DATABASE_URL
              || process.env.FIREBASE_DB_URL
              || '',

  // How old (in seconds) an unnotified alert can be before we skip it.
  // Prevents a flood of stale emails after extended downtime.
  alertLookbackSeconds: Number(process.env.ALERT_LOOKBACK_SECONDS || 60 * 60 * 24),

  // SMTP — prefer EMAIL_USER / EMAIL_PASS per spec, fall back to legacy names
  smtpHost:    process.env.SMTP_HOST || 'smtp.gmail.com',
  smtpPort:    Number(process.env.SMTP_PORT || 587),
  smtpSecure:  (process.env.SMTP_SECURE || 'tls').toLowerCase() === 'ssl',
  emailUser:   process.env.EMAIL_USER || process.env.SMTP_USER,
  emailPass:   process.env.EMAIL_PASS || process.env.SMTP_PASS,

  fromEmail:   process.env.FROM_EMAIL || process.env.EMAIL_USER || process.env.SMTP_USER,
  fromName:    process.env.FROM_NAME || 'HydroTrack',
};

/* ---- Fail-fast: never start with a missing/placeholder secret ---- */
const REQUIRED = ['saPath', 'emailUser', 'emailPass', 'fromEmail', 'dbUrl'];
for (const key of REQUIRED) {
  const v = config[key];
  if (!v || String(v).startsWith('your-') || String(v).startsWith('paste-')) {
    console.error(`[config] missing or placeholder value for '${key}' (check .env)`);
    process.exit(1);
  }
}

/* ============================================================
   FIREBASE ADMIN  (Auth + Realtime Database)
   ============================================================ */
const serviceAccount = JSON.parse(fs.readFileSync(config.saPath, 'utf8'));
initializeApp({
  credential:  cert(serviceAccount),
  databaseURL: config.dbUrl,
});
export const adminAuth = getAuth();
export const db        = getDatabase();

/* ============================================================
   SMTP TRANSPORT  (shared by both channels)
   ============================================================ */
export const transporter = nodemailer.createTransport({
  host: config.smtpHost,
  port: config.smtpPort,
  secure: config.smtpSecure,
  auth: { user: config.emailUser, pass: config.emailPass },
  connectionTimeout: 15000,
  greetingTimeout:   10000,
  socketTimeout:     20000,
});

/* The ONE place the sender address is built (used by every email). */
export const mailFrom = `"${config.fromName}" <${config.fromEmail}>`;

/* The ESP32 stamps readings with local time shifted +8 h (Malaysia).
   Subtract this to get a real UTC timestamp (same constant as the web app's lib/device.js). */
export const DEVICE_TZ_SHIFT_MS = 8 * 60 * 60 * 1000; // 28 800 000
