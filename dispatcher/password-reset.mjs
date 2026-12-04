// ============================================================================
// password-reset.mjs — channel 1: POST /api/password-reset
// ----------------------------------------------------------------------------
//   request ──► validate + rate-limit ──► reply 200 immediately
//                                    └──► (background) Firebase reset link
//                                          ──► branded email via SMTP
// Always answers the same way whether or not the account exists, so the
// endpoint can't be used to discover registered emails.
// ============================================================================

import http from 'node:http';
import { config, adminAuth, transporter, mailFrom } from './config.mjs';
import { buildPasswordResetHtml, buildPasswordResetText } from './email-templates.mjs';

/* ============================================================
   RATE LIMITER — password reset
   ============================================================ */
const WINDOW_MS = 15 * 60 * 1000;
const hits = new Map();

function tooMany(key, max) {
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > max;
}

setInterval(() => {
  const now = Date.now();
  for (const [k, arr] of hits) {
    const recent = arr.filter((t) => now - t < WINDOW_MS);
    if (recent.length) hits.set(k, recent); else hits.delete(k);
  }
}, WINDOW_MS).unref();

/* ============================================================
   PASSWORD RESET — core logic
   ============================================================ */
async function sendResetEmail(email) {
  try {
    /* -------- 1. Generate the raw Firebase link --------
       We do NOT pass actionCodeSettings here. We just want the oobCode. */
    const link = await adminAuth.generatePasswordResetLink(email);

    /* -------- 2. Extract the oobCode -------- */
    const oobCode = new URL(link).searchParams.get('oobCode');
    if (!oobCode) throw new Error('oobCode missing from generated link');

    /* -------- 3. Build the direct link to YOUR React app -------- */
    const resetUrl = `${config.appUrl}/reset-password?mode=resetPassword&oobCode=${encodeURIComponent(oobCode)}`;

    /* -------- 4. Send the email via Gmail SMTP -------- */
    await transporter.sendMail({
      from:    mailFrom,
      to:      email,
      subject: 'Reset your HydroTrack password',
      text:    buildPasswordResetText(resetUrl),
      html:    buildPasswordResetHtml(resetUrl),
    });

    console.log(`[reset] email sent to ${email} with direct URL`);
    return { ok: true };
  } catch (err) {
    /* Never leak account existence — but DO log for ops. */
    if (err?.code === 'auth/user-not-found') {
      console.log('[reset] no account for requested email (silently ignored)');
      return { ok: true, ignored: true };
    }
    if (err?.code === 'auth/invalid-email') {
      console.warn('[reset] rejected: invalid-email');
      return { ok: false, error: 'invalid_email' };
    }
    console.error('[reset] failed:', err?.code || err?.message || err);
    return { ok: false, error: 'send_failed' };
  }
}

/* ============================================================
   HTTP SERVER — password reset endpoint
   ============================================================ */
function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', config.corsOrigin);
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Vary', 'Origin');
}

function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

function readBody(req, limit = 2048) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) { reject(new Error('payload too large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* Structured responses so the frontend can branch on them. */
const RESP = {
  OK:           { status: 200, body: { ok: true,  message: 'If an account exists, a reset email has been sent.' } },
  INVALID:      { status: 400, body: { ok: false, error: 'invalid_email',  message: 'Please enter a valid email address.' } },
  RATE_LIMITED: { status: 429, body: { ok: false, error: 'rate_limited',   message: 'Too many requests. Please try again in 15 minutes.' } },
  BAD_BODY:     { status: 400, body: { ok: false, error: 'bad_request',    message: 'Malformed request body.' } },
};

export const server = http.createServer(async (req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }

  if (req.method !== 'POST' || req.url !== '/api/password-reset') {
    return json(res, 404, { ok: false, error: 'not_found' });
  }

  let email;
  try {
    const ip = req.socket.remoteAddress || 'unknown';
    const raw = await readBody(req);
    let parsed;
    try { parsed = JSON.parse(raw || '{}'); }
    catch { return json(res, RESP.BAD_BODY.status, RESP.BAD_BODY.body); }

    email = String(parsed.email || '').trim().toLowerCase();

    if (!EMAIL_RE.test(email) || email.length > 254) {
      return json(res, RESP.INVALID.status, RESP.INVALID.body);
    }
    if (tooMany(`ip:${ip}`, 10) || tooMany(`email:${email}`, 3)) {
      return json(res, RESP.RATE_LIMITED.status, RESP.RATE_LIMITED.body);
    }

    /* Respond immediately — hide timing so account existence can't be probed. */
    json(res, RESP.OK.status, RESP.OK.body);

    /* Fire-and-forget: send in the background; failures are logged. */
    sendResetEmail(email).catch((e) => console.error('[reset] unhandled:', e));
  } catch (err) {
    if (!res.headersSent) json(res, 400, { ok: false, error: 'bad_request' });
    console.error('[reset] handler error:', err?.message || err);
  }
});
