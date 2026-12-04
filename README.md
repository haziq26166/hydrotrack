# HydroTrack

Smart household water monitoring: an **ESP32 flow-sensor device**, a **React web app**, and a small **Node notification server** that e-mails alerts. All three talk through **Firebase** (Authentication + Realtime Database).

---

## 1. The big picture

```
 ┌────────────────┐   live_data (every 1 s)      ┌────────────────────┐
 │  ESP32 device  │ ───────────────────────────► │ Firebase Realtime  │
 │  (firmware/)   │   alerts (notified:false)    │ Database           │
 │                │ ───────────────────────────► │                    │
 │                │ ◄─────────────────────────── │                    │
 └────────────────┘   settings (thresholds)      └─────┬────────┬─────┘
                                                       │        │
                                  realtime listeners   │        │  child_added / child_changed
                                                       ▼        ▼
                                          ┌──────────────┐  ┌────────────────────────┐
                                          │  React web   │  │  Notification server   │
                                          │  app (src/)  │  │  (dispatcher/)         │
                                          └──────┬───────┘  └──────────┬─────────────┘
                                                 │ POST /api/password-reset │ SMTP
                                                 └─────────────────────────►│──► user's inbox
```

| Part | Folder | Job |
|------|--------|-----|
| Device | `firmware/` | Measures flow, detects leaks locally, uploads readings and alerts, downloads settings |
| Web app | `src/` | Dashboard, device management, alert history, usage history, settings |
| Notification server | `dispatcher/` | E-mails each new alert once; sends password-reset e-mails |
| Security rules | `database.rules.json` | Who may read/write which database path |

---

## 2. Web app structure (`src/`)

The app is organised **by type of file**. Rule of thumb: *pages assemble, components draw, hooks fetch, lib decides.*

```
src/
├── main.jsx · App.jsx · index.css     entry point, routes, global styles
├── services/firebase.js               the ONLY place Firebase is initialised
├── context/AuthContext.jsx            "who is signed in" for the whole app
├── routes/ProtectedRoute.jsx          redirects signed-out users to /login
│
├── pages/                  one file per screen (thin: layout + wiring)
│     Welcome · Login · Register · ForgotPassword · ResetPassword
│     Dashboard · Devices · Alerts · History · Settings · Profile
│
├── components/             reusable pieces of UI
│   ├── ui/                 design system (5 files, see below)
│   ├── layout/             DashboardLayout, Navigation, PublicLayout, AuthShell
│   ├── dashboard/          LiveFlowCard, LeakAlertBanner, RecentAlertsCard, UsageTrendCard
│   ├── devices/            DeviceTable, DeviceCombobox, DeviceModals (add + edit)
│   ├── alerts/             AlertParts   (pieces used only by the Alerts page)
│   ├── settings/           SettingsParts (pieces used only by Settings)
│   ├── profile/            ProfileModals (edit name + change password)
│   └── welcome/            HeroPreview
│
├── hooks/                  React hooks that read live data
│     useDevices.js         device list, default device, fleet (live + online/offline), leak status
│     useAlerts.js          all alerts, recent alerts, acknowledge/undo
│     useUsageHistory.js    last-7-days usage for the dashboard chart
│     useMediaQuery.js      responsive helper + reduced-motion check
│
└── lib/                    plain JavaScript, no React state (easy to test)
      device.js             online/offline rule, alert limits, default settings, display labels
      alerts.js             alert type → colour/icon, normalising records, acknowledging
      auth.js               profile record, Google sign-in, ONE table of error messages, email check
      format.js             "5m ago", plurals, YYYY-MM-DD date keys
```

### UI kit (`components/ui/`)

| File | Contains |
|------|----------|
| `Glass.jsx` | `GlassButton`, `GlassCard` (every button and panel) |
| `Form.jsx` | `FloatingInput`, `NumberStepper`, `Switch`, `SegmentedControl`, `PasswordStrength`, `usePasswordRules` |
| `Feedback.jsx` | `Notice`, `FieldError`, `Toast`, `Spinner` |
| `Modal.jsx` | `Modal`, `ConfirmDialog` |
| `Display.jsx` | `AnimatedNumber`, `StatTile`, `StatusChip`, `StepProgress`, `WaterFill`, `EmptyState` |

### How data reaches the screen

```
Firebase path ──onValue──► hook ──► page ──► components
users/{uid}/user_devices           useDevices ─┐
devices/{id}/live_data             useDeviceFleet ──► Dashboard, Devices
devices/{id}/live_data/leak_status useLeakStatus  ──► DashboardLayout (red dot)
users/{uid}/devices/{id}/alerts    useAllAlerts / useRecentAlerts ──► Alerts, Dashboard
users/{uid}/devices/{id}/history   useUsageHistory ──► Dashboard chart,  History page
```

Every "one listener per device" hook is built on **one** generic helper, `useDeviceSubscriptions` (in `hooks/useDevices.js`). It subscribes, cleans up, drops unlinked devices and handles errors, so the rest of the code only says *which path* to read.

### Key rules (each lives in exactly one place)

| Rule | Where |
|------|-------|
| Device is **offline** after 60 s without a reading | `lib/device.js` → `STALE_THRESHOLD_MS`, `getConnection()` |
| Firmware timestamps are shifted +8 h | `lib/device.js` → `DEVICE_TZ_SHIFT_MS` |
| Alert limits come from **household size** | `lib/device.js` → `computeThresholds()` |
| Alert colour and icon by type | `lib/alerts.js` → `getAlertTone()`, `getAlertIcon()` |
| Friendly sign-in / reset error texts | `lib/auth.js` → `authErrorMessage()` + per-screen override tables |
| Password rules | `components/ui/Form.jsx` → `usePasswordRules()` |

---

## 3. Notification server (`dispatcher/`)

| File | Job |
|------|-----|
| `notification-server.mjs` | Entry point: verify SMTP → start alert watcher → start HTTP server → clean shutdown |
| `config.mjs` | Reads `.env`, fails fast on missing secrets, starts Firebase Admin, creates the shared SMTP transport |
| `alert-watcher.mjs` | Watches the database; e-mails each alert **once** (in-flight set + `notified` flag) and respects the user's e-mail preference |
| `password-reset.mjs` | `POST /api/password-reset` with rate limiting; replies identically whether or not the account exists |
| `email-templates.mjs` | HTML and plain-text bodies for both e-mail types |

## 4. Firmware (`firmware/project-1.0/`)

One Arduino sketch. A map of its sections is at the top of `project-1.0.ino`. Copy `secrets.example.h` to `secrets.h` and fill it in before flashing.

---

## 5. Running it

```bash
# Web app
cp .env.example .env          # fill in the Firebase values
npm install
npm run dev                   # http://localhost:5173
npm run build                 # production build -> dist/

# Notification server
cd dispatcher
cp .env.example .env          # SMTP + service-account path
npm install
npm start
```

---

## 6. What changed in the restructure

Behaviour is intentionally unchanged. Only the organisation changed.

**Merged duplicates**

| Before | After |
|--------|-------|
| Four hooks (`useDeviceFleet`, `useLeakStatus`, `useRecentAlerts`, `useUsageHistory`) + the History and Alerts pages each had their own ~20-line "listen to one path per device" block | one `useDeviceSubscriptions` helper |
| Offline rule and the `28800000` shift written in 3 places (two hooks + dispatcher) | `lib/device.js` (web) and `config.mjs` (server), each defined once |
| Auth error text hand-written in Login, Register, Reset, Change-password | `lib/auth.js` tables |
| Google sign-in copied in Login and Register | `signInWithGoogle()` |
| Password-rule `useMemo` block copied three times | `usePasswordRules()` |
| `EmptyState` re-defined in Dashboard, Devices, Alerts | one `EmptyState` in `ui/Display.jsx` |
| Alert record mapping duplicated (Alerts page + recent alerts hook) | `normalizeAlert()` |
| Date-key padding in `useUsageHistory` and `History` | `lib/format.js` |
| `prefers-reduced-motion` check copied twice | `prefersReducedMotion()` |
| `esc()` copied in both e-mail templates; sender string built twice | `email-templates.mjs`, `mailFrom` |

**Removed (unused)**: `useLiveData` and `useDeviceStatus` were never imported by any screen; a repeated `return validateEmail(...)` line in Register.

**Fewer files**: 69 → 45 source files in `src/` (components `ui/`: 17 → 5, `layout/`: 9 → 4, hooks: 10 → 4, lib: 6 → 4).

**Small intentional differences** (text only): sign-in screens now show the friendly message for `invalid-email`, `too-many-requests` and `network-request-failed` everywhere instead of the raw Firebase text in a few places.

### Old → new file map

| Old | New |
|-----|-----|
| `ui/GlassButton`, `GlassCard` | `ui/Glass` |
| `ui/Notice`, `Toast`, `Spinner` | `ui/Feedback` |
| `ui/FloatingInput`, `NumberStepper`, `Switch`, `SegmentedControl`, `PasswordStrength` | `ui/Form` |
| `ui/ConfirmDialog` | `ui/Modal` |
| `ui/AnimatedNumber`, `StatTile`, `StatusChip`, `StepProgress`, `WaterFill` | `ui/Display` |
| `layout/navConfig`, `Sidebar`, `SidebarContent`, `MobileNav`, `TopBar` | `layout/Navigation` |
| `layout/PublicNavbar` | `layout/PublicLayout` |
| `profile/EditNameModal`, `ChangePasswordModal` | `profile/ProfileModals` |
| `devices/AddDeviceModal`, `EditDeviceModal` | `devices/DeviceModals` |
| `hooks/useDevices`, `useDefaultDevice`, `useDeviceFleet`, `useLeakStatus` (+ dead `useLiveData`, `useDeviceStatus`) | `hooks/useDevices` |
| `hooks/useRecentAlerts`, `useAlertAcknowledge` | `hooks/useAlerts` |
| `lib/deviceInfo`, `deviceDefaults`, `thresholds` | `lib/device` |
| `lib/alertAcknowledge` (+ helpers inside `pages/Alerts`) | `lib/alerts` |
| `lib/userMirror` (+ error text in 5 screens) | `lib/auth` |
| helpers inside `pages/Alerts`, `Settings`, `Welcome` | `components/alerts`, `settings`, `welcome` |
| `dispatcher/alert-template`, `password-reset-template` | `dispatcher/email-templates` |

---

## 7. Manual test checklist (after any change)

1. Register with e-mail, sign out, sign in; try wrong password (generic message); try Google.
2. Forgot password → e-mail arrives → link opens Reset page → new password works.
3. Add a device (3-step wizard); rename it; set it as default.
4. Dashboard shows live flow; unplug the device → it shows **Offline** within ~1 minute.
5. Trigger an alert → appears in **Alerts** and the dashboard card, one e-mail arrives, **Acknowledge** and **Undo** work.
6. **History** month view and **Dashboard** 7-day chart show usage.
7. **Settings**: change household size / off-hours; the device picks it up within ~30 s.
8. Change password and edit name in **Profile**.
