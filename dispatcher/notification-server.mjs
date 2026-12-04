// ============================================================================
// HydroTrack — Notification Server (entry point)
// ----------------------------------------------------------------------------
// One process, two notification channels, one shared config:
//
//   config.mjs          .env + Firebase Admin + SMTP transport (shared)
//   password-reset.mjs  HTTP  POST /api/password-reset  -> reset email
//   alert-watcher.mjs   RTDB  alerts with notified:false -> alert email
//   email-templates.mjs the HTML / text of every email
//
// This file only boots them in the right order and shuts them down cleanly.
// Run with:  npm start
// ============================================================================

import { config, transporter } from './config.mjs';
import { server } from './password-reset.mjs';
import { attachAlertListener, detachAlertListener } from './alert-watcher.mjs';

/* 1. Verify SMTP once up front — catches bad credentials before we attach the
      RTDB listener or accept HTTP traffic. */
try {
  await transporter.verify();
  console.log(`[smtp] connected to ${config.smtpHost}:${config.smtpPort}`);
} catch (err) {
  console.error(`[smtp] verification failed: ${err.message}`);
  process.exit(1);
}

/* 2. Start watching for new alerts (fires once with the current snapshot,
      then again on every change). */
attachAlertListener();

/* 3. Start the HTTP server for password resets. */
server.listen(config.port, '0.0.0.0', () => {
  console.log(`[notification-server] listening on http://localhost:${config.port}`);
  console.log(`[notification-server] alert lookback window: ${config.alertLookbackSeconds}s`);
});

/* 4. Graceful shutdown — detach the RTDB listener and close the HTTP server. */
async function shutdown(signal) {
  console.log(`[shutdown] received ${signal}, closing…`);
  try { await detachAlertListener(); } catch { /* ignore */ }
  server.close(() => {
    console.log('[shutdown] http server closed');
    process.exit(0);
  });
  /* Fallback if the server is stuck */
  setTimeout(() => process.exit(1), 5000).unref();
}

process.on('SIGINT',  () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
