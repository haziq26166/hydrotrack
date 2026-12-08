// ============================================================================
// email-templates.mjs — every email the dispatcher sends
// Styled with Prussian Blue, Space Indigo, Dusk Blue, Tropical Teal & Neon Ice
// while keeping distinct semantic status accents (leak red / ok green).
// ============================================================================

export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));
}

export function buildAlertEmailHtml({ name, deviceId, type, date, time, flowRate }) {
  const n  = esc(name);
  const id = esc(deviceId);
  const t  = esc(type);
  const d  = esc(date);
  const tm = esc(time);
  const fr = esc(flowRate);

  return `<!DOCTYPE html>
<html>
<body style="font-family:Inter,Arial,sans-serif;background:#0b0e19;padding:24px;margin:0;color:#edf0f7;">
  <div style="max-width:560px;margin:0 auto;background:#0f1424;border:1px solid rgba(184,194,224,0.18);
              border-radius:16px;padding:32px;box-shadow:0 18px 38px -14px rgba(7,13,28,0.85);">
    <p style="color:#33ffe0;font-size:13px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;margin:0 0 8px 0;">
      HydroTrack Monitoring
    </p>
    <h2 style="color:#edf0f7;margin:0 0 12px 0;font-size:20px;">HydroTrack Alert</h2>
    <p style="color:#b8c2e0;margin:0 0 16px 0;">Hi ${n},</p>
    <p style="color:#b8c2e0;margin:0 0 20px 0;line-height:1.5;">
      A <strong style="color:#FF8F86;">${t}</strong> was detected on device
      <code style="background:#152451;color:#99fff0;padding:2px 6px;border-radius:4px;font-size:14px;">${id}</code>.
    </p>

    <table style="width:100%;border-collapse:collapse;margin:20px 0;border-top:1px solid rgba(184,194,224,0.12);border-bottom:1px solid rgba(184,194,224,0.12);">
      <tr>
        <td style="padding:10px 0;color:#9fb0dc;font-size:15px;">Date</td>
        <td style="padding:10px 0;color:#edf0f7;font-weight:600;font-size:15px;text-align:right;">${d}</td>
      </tr>
      <tr>
        <td style="padding:10px 0;color:#9fb0dc;font-size:15px;">Time</td>
        <td style="padding:10px 0;color:#edf0f7;font-weight:600;font-size:15px;text-align:right;">${tm}</td>
      </tr>
      <tr>
        <td style="padding:10px 0;color:#9fb0dc;font-size:15px;">Flow Rate</td>
        <td style="padding:10px 0;color:#00ffd9;font-weight:600;font-size:15px;text-align:right;">${fr} LPM</td>
      </tr>
    </table>

    <p style="color:#b8c2e0;font-size:14px;margin:20px 0 0 0;line-height:1.5;">
      Open your HydroTrack dashboard to view the full alert history.
    </p>

    <hr style="border:none;border-top:1px solid rgba(184,194,224,0.14);margin:28px 0 16px 0;"/>

    <p style="color:#8fa2d8;font-size:13px;margin:0;line-height:1.5;">
      You are receiving this because email notifications are enabled in your
      HydroTrack settings. You can turn them off on the Settings page.
    </p>
  </div>
</body>
</html>`;
}

export function buildAlertEmailText({ name, deviceId, type, date, time, flowRate }) {
  return `HydroTrack Alert

Hi ${name},

A ${type} was detected on device ${deviceId}.

Date:      ${date}
Time:      ${time}
Flow Rate: ${flowRate} LPM

Open your HydroTrack dashboard to view the full alert history.
`;
}

export function buildPasswordResetHtml(resetUrl) {
  const url = esc(resetUrl);
  return `<!DOCTYPE html>
<html>
<body style="font-family:Inter,Arial,sans-serif;background:#0b0e19;padding:24px;margin:0;color:#edf0f7;">
  <div style="max-width:560px;margin:0 auto;background:#0f1424;border:1px solid rgba(184,194,224,0.18);
              border-radius:16px;padding:32px;box-shadow:0 18px 38px -14px rgba(7,13,28,0.85);">
    <p style="color:#33ffe0;font-size:13px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;margin:0 0 8px 0;">
      HydroTrack Account Security
    </p>
    <h2 style="color:#edf0f7;margin:0 0 12px 0;font-size:20px;">Reset your HydroTrack password</h2>
    <p style="color:#b8c2e0;margin:0 0 20px 0;line-height:1.5;">
      We received a request to reset the password for your account. Click the button below to choose a new one.
    </p>
    <p style="margin:24px 0;">
      <a href="${url}" style="display:inline-block;background:#00ffd9;color:#00241e;text-decoration:none;
      font-weight:700;padding:12px 24px;border-radius:12px;">
        Reset password
      </a>
    </p>
    <p style="color:#9fb0dc;font-size:14px;margin:0 0 8px 0;line-height:1.5;">
      Or paste this link into your browser:
    </p>
    <p style="color:#33ffe0;font-size:13px;word-break:break-all;margin:0 0 20px 0;">${url}</p>
    <hr style="border:none;border-top:1px solid rgba(184,194,224,0.14);margin:24px 0 16px 0;"/>
    <p style="color:#8fa2d8;font-size:13px;margin:0;line-height:1.5;">
      This link can be used once and expires soon. If you didn't request this, you can safely ignore this email.
    </p>
  </div>
</body>
</html>`;
}

export function buildPasswordResetText(resetUrl) {
  return `Reset your HydroTrack password

We received a request to reset the password for your account.
Open this link to choose a new password:

${resetUrl}

This link can be used once and expires soon.
If you didn't request this, you can safely ignore this email.
`;
}
