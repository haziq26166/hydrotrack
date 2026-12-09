<div align="center">

# HydroTrack

### IoT-Based Household Water Flow Monitoring and Leak Alerts

*Detect leaks early. Reduce water waste. Avoid higher water bills.*

![Final Year Project](https://img.shields.io/badge/Final%20Year%20Project-UiTM%202026-6a0dad?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Completed-2ea44f?style=for-the-badge)

![ESP32](https://img.shields.io/badge/ESP32-Arduino-E7352C?logo=espressif&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Realtime%20Database-FFCA28?logo=firebase&logoColor=black)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A518-339933?logo=nodedotjs&logoColor=white)
![Methodology](https://img.shields.io/badge/Methodology-Agile-0052CC)

**Author:** Muhammad Haziq bin Mokhtar &nbsp;|&nbsp; **Institution:** Universiti Teknologi MARA (UiTM) &nbsp;|&nbsp; **Year:** 2026

</div>

---

## Table of Contents

1. [Abstract](#abstract)
2. [Problem Statement](#problem-statement)
3. [Key Features](#key-features)
4. [System Architecture](#system-architecture)
5. [Leak Detection Rules](#leak-detection-rules)
6. [Technology Stack](#technology-stack)
7. [Repository Structure](#repository-structure)
8. [Hardware](#hardware)
9. [Installation and Setup](#installation-and-setup)
10. [Usage](#usage)
11. [Database Structure and Security](#database-structure-and-security)
12. [Development Methodology](#development-methodology)
13. [Author](#author)
14. [License and Copyright](#license-and-copyright)

---

## Abstract

Many households in Malaysia still use mechanical water meters. These meters only show the total water used over a month, so a hidden leak can run for weeks before the homeowner sees a higher bill. This project developed **HydroTrack: IoT-Based Household Water Flow Monitoring and Leak Alerts** to solve this problem.

The system uses a **YF-S401 flow sensor** to measure how much water is flowing and an **ESP32** microcontroller to read the sensor and send the readings through Wi-Fi to the **Firebase Realtime Database**. A web dashboard shows the current flow, the daily usage and the usage history. The system checks the flow against four simple rules: **high flow**, **continuous flow**, **flow during off-hours**, and **sudden flow spikes**. When one of the rules is broken, an alert is saved and an email is sent to the homeowner immediately. The limits of the rules change with the household size, so that the alerts suit each home.

The project followed the **Agile methodology**, which has four phases: planning, design, development and testing. HydroTrack can help homeowners to find leaks earlier, to reduce water waste and to avoid higher water bills.

---

## Problem Statement

| Conventional mechanical meter | HydroTrack |
| --- | --- |
| Shows only a cumulative monthly total | Shows live flow, daily usage and full usage history |
| Leaks are discovered when the bill arrives | Leaks are detected within minutes and reported by email |
| One reading for every household | Alert limits adapt to the number of occupants |
| Requires manual reading | Fully automated, wireless and always on |

---

## Key Features

- **Real-time flow monitoring.** The ESP32 publishes the current flow rate (litres per minute) to Firebase every second.
- **Daily usage and history.** Today's consumption is accumulated on the device and saved every minute; the dashboard presents daily totals and historical trends using Chart.js.
- **Four-rule leak detection.** High flow, continuous flow, off-hours flow and sudden spikes are evaluated directly on the microcontroller.
- **Household-aware thresholds.** Alert limits are derived automatically from the number of occupants (1 to 20).
- **Instant email alerts.** A Node.js dispatcher listens to the database and sends a branded email as soon as an alert is recorded.
- **Alert management.** Alerts are stored with date, time and flow rate, and can be filtered and acknowledged from the dashboard.
- **Multi-device support.** Several sensors can be linked to one account, with online/offline status for each.
- **Simple device onboarding.** Wi-Fi is configured through a captive portal (WiFiManager); a device is linked to an account by entering its Device ID.
- **Secure accounts.** Firebase Authentication with a custom password-reset email flow and per-user database rules.

---

## System Architecture

```mermaid
flowchart LR
    A["YF-S401<br/>Flow Sensor"] -->|pulses| B["ESP32<br/>Firmware"]
    B -->|"live_data (1 s)<br/>history (1 min)<br/>alerts"| C[("Firebase<br/>Realtime Database")]
    C <-->|real-time sync| D["React Web<br/>Dashboard"]
    C -->|"new alert<br/>notified: false"| E["Node.js<br/>Dispatcher"]
    E -->|SMTP| F["Homeowner<br/>Email"]
    D -->|"household size,<br/>off-hours settings"| C
    C -->|"settings sync (30 s)"| B
```

**Data flow**

1. The flow sensor emits pulses proportional to the water flowing through the pipe.
2. The ESP32 counts the pulses with an interrupt service routine, converts them to litres per minute, and evaluates the leak rules locally.
3. Live readings, daily history and alerts are written to the Firebase Realtime Database over Wi-Fi.
4. The web dashboard subscribes to the database and renders the data in real time.
5. The dispatcher detects alerts flagged `notified: false`, sends the email, and then marks the alert as `notified: true` (with safeguards against duplicate emails).
6. Settings changed on the dashboard are written to the database and picked up by the ESP32, which adjusts its thresholds without being reflashed.

---

## Leak Detection Rules

Detection is performed on the ESP32 so that alerts continue to work independently of the browser. Sensor noise is filtered by pulse debouncing, and flow below 0.5 LPM is treated as zero.

| # | Rule | Condition for alert |
| --- | --- | --- |
| 1 | **High flow** | Flow stays at or above the high-flow limit for 3 consecutive seconds |
| 2 | **Continuous flow** | Water flows without interruption for longer than the continuous-flow limit |
| 3 | **Off-hours flow** | Flow persists beyond the minimum duration inside the quiet window (default 00:00 to 06:00, configurable; windows that cross midnight are supported) |
| 4 | **Sudden spike** | Flow was at or above the spike limit within the last 3 seconds and then abruptly drops to 2 LPM or less (water-hammer signature) |

### Household-based limits

The user supplies only the **number of occupants**. All limits are then computed automatically:

| Limit | Formula | Cap |
| --- | --- | --- |
| High flow (LPM) | `10 + 3 × n` | 45 |
| Continuous flow (minutes) | `30 + 10 × n` | 120 |
| Sudden spike (LPM) | `5 + 0.5 × n` | 15 |
| Off-hours minimum duration (minutes) | `1 + floor(n / 4)` | 5 |

where `n` is the household size (1 to 20; default 4).

| Occupants (n) | High flow (LPM) | Continuous flow (min) | Spike (LPM) | Off-hours duration (min) |
| :---: | :---: | :---: | :---: | :---: |
| 1 | 13 | 40 | 5.5 | 1 |
| 2 | 16 | 50 | 6.0 | 1 |
| 3 | 19 | 60 | 6.5 | 1 |
| **4 (default)** | **22** | **70** | **7.0** | **2** |
| 5 | 25 | 80 | 7.5 | 2 |
| 6 | 28 | 90 | 8.0 | 2 |
| 8 | 34 | 110 | 9.0 | 3 |
| 10 | 40 | 120 | 10.0 | 3 |
| 12 | 45 | 120 | 11.0 | 4 |
| 20 | 45 | 120 | 15.0 | 5 |

The calibration factor of the YF-S401 is fixed at **1.1** (flow in LPM = pulse frequency in Hz / 1.1).

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Hardware** | ESP32, YF-S401 Hall-effect water flow sensor, push button |
| **Firmware** | Arduino framework (C++), `WiFiManager`, `Firebase_ESP_Client`, `NTPClient` |
| **Cloud** | Firebase Realtime Database, Firebase Authentication |
| **Web dashboard** | React 18, Vite 5, React Router 6, Tailwind CSS 3, Chart.js 4 (`react-chartjs-2`), `react-icons`, `lucide-react` |
| **Notification service** | Node.js (18 or later), `firebase-admin`, `nodemailer` (Gmail SMTP) |

---

## Repository Structure

```text
hydrotrack/
├── firmware/
│   └── project-1.0/
│       ├── project-1.0.ino        # ESP32 firmware (sensing, detection, sync)
│       └── secrets.example.h      # Template for Wi-Fi/Firebase credentials
├── dispatcher/                    # Email notification service (Node.js)
│   ├── notification-server.mjs    # Entry point
│   ├── alert-watcher.mjs          # Listens for new alerts, sends emails
│   ├── password-reset.mjs         # POST /api/password-reset endpoint
│   ├── email-templates.mjs        # HTML and text email templates
│   ├── config.mjs                 # Environment, Firebase Admin, SMTP
│   └── .env.example
├── src/                           # React web dashboard
│   ├── components/                # alerts, dashboard, devices, layout, ui ...
│   ├── context/                   # Authentication context
│   ├── hooks/                     # useAlerts, useDevices, useUsageHistory ...
│   ├── lib/                       # alerts, auth, device (thresholds), format
│   ├── pages/                     # Welcome, Dashboard, Devices, Alerts, History,
│   │                              # Settings, Profile, Login, Register, ...
│   ├── routes/                    # Protected routes
│   └── services/firebase.js
├── database.rules.json            # Firebase Realtime Database security rules
├── .env.example                   # Web app environment template
├── index.html
├── package.json
├── tailwind.config.js
└── vite.config.js
```

---

## Hardware

| Component | Purpose |
| --- | --- |
| ESP32 development board | Reads the sensor, runs leak detection, connects to Wi-Fi |
| YF-S401 water flow sensor | Generates pulses proportional to flow rate |
| Push button | Hold for 5 seconds to clear stored Wi-Fi credentials |

**Pin assignment (firmware defaults)**

| Signal | ESP32 GPIO |
| --- | --- |
| Flow sensor signal | `GPIO 32` (interrupt, internal pull-up) |
| Reset button | `GPIO 4` (internal pull-up) |

The sensor is installed inline on the household water supply pipe, and its VCC and GND are connected to the ESP32 supply rail.

---

## Installation and Setup

### Prerequisites

- Node.js 18 or later and npm
- Arduino IDE (or PlatformIO) with ESP32 board support
- A Firebase project with **Realtime Database** and **Email/Password Authentication** enabled
- A Gmail account with an App Password for SMTP (or another SMTP provider)

### 1. Clone the repository

```bash
git clone https://github.com/haziq26166/hydrotrack.git
cd hydrotrack
```

### 2. Configure Firebase

1. Create a Firebase project and a Realtime Database.
2. Enable **Authentication > Email/Password**.
3. Create a dedicated Firebase user for the device firmware (for example `device@hydrotrack.com`).
4. Open `database.rules.json`, replace the `FIRMWARE_UID` placeholder with the UID of the firmware user, and deploy the rules.
5. Generate a service-account key (**Project settings > Service accounts**) for the dispatcher.

### 3. Web dashboard

```bash
cp .env.example .env        # then fill in your Firebase values
npm install
npm run dev                 # http://localhost:5173
```

| Variable | Description |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | Firebase Web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase auth domain |
| `VITE_FIREBASE_DATABASE_URL` | Realtime Database URL |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Messaging sender ID |
| `VITE_FIREBASE_APP_ID` | Firebase app ID |
| `VITE_RESET_API_URL` | URL of the dispatcher (default `http://localhost:8787`) |

Build for production with `npm run build`.

### 4. Notification dispatcher

```bash
cd dispatcher
cp .env.example .env        # fill in SMTP and Firebase Admin settings
# place your service-account JSON at ./service-account.json
npm install
npm start
```

| Variable | Description |
| --- | --- |
| `EMAIL_USER`, `EMAIL_PASS` | SMTP username and password (Gmail App Password) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE` | SMTP server settings (default `smtp.gmail.com`, `587`, `tls`) |
| `FROM_EMAIL`, `FROM_NAME` | Sender address and display name |
| `RESET_PORT` | Port of the HTTP server (default `8787`) |
| `APP_URL`, `ALLOWED_ORIGIN` | URL of the web dashboard (used in links and CORS) |
| `FIREBASE_SERVICE_ACCOUNT_PATH` | Path to the service-account JSON file |
| `FIREBASE_DATABASE_URL` | Realtime Database URL |

The dispatcher verifies the SMTP connection on start-up, then watches for new alerts and serves the password-reset endpoint.

### 5. ESP32 firmware

1. Install the following libraries in the Arduino IDE: **WiFiManager**, **Firebase ESP Client** (Mobizt), and **NTPClient**.
2. Copy `firmware/project-1.0/secrets.example.h` to `secrets.h` and set:
   - `FIREBASE_API_KEY` and `FIREBASE_DATABASE_URL`
   - `FIREBASE_EMAIL` and `FIREBASE_PASSWORD` (the firmware user)
   - `DEVICE_ID` (a unique identifier for the unit, e.g. `WFS-A1B2`)
3. Select the ESP32 board, then compile and upload `project-1.0.ino`.
4. On first boot, connect to the `HydroTrack_Setup` Wi-Fi access point from a phone or laptop and choose the home Wi-Fi network in the captive portal.

> **Security note.** `secrets.h`, `.env` files and `service-account.json` contain credentials and must never be committed to version control.

---

## Usage

1. **Register** an account on the web dashboard and sign in.
2. **Link a device** on the *Devices* page by entering the Device ID defined in the firmware, and specify the **household size**.
3. Open the **Dashboard** to view the live flow, today's usage, the device status and recent alerts.
4. Review **History** for daily consumption charts.
5. Open **Settings** to enable or disable alerts, adjust the household size and set the **off-hours window**.
6. When a rule is violated, an entry appears on the **Alerts** page, a banner is shown on the dashboard, and an **email** is sent to the registered address. Alerts can then be acknowledged individually or in bulk.

| Dashboard status | Meaning |
| --- | --- |
| Idle / Flowing | Normal operation |
| Unusual flow | An irregular pattern was detected (for example a sudden spike) |
| Leak detected | A leak rule has been triggered |
| Offline | No data received from the device for more than 60 seconds |

---

## Database Structure and Security

```text
devices/{deviceId}/
├── claimed_by            # UID of the owner
├── live_data/            # current flow, daily usage, status, timestamp
└── settings/             # household size and derived thresholds

users/{uid}/devices/{deviceId}/
├── alerts/{alertId}      # type, flow_rate, date, time, notified, acknowledged
└── history/...           # daily usage records
```

Security rules enforce that:

- only authenticated users can read device data;
- a device can be claimed once and only released by its owner;
- only the firmware account can write `live_data`;
- only the owner of a device can change its `settings`, and `household_size` must be an integer from 1 to 20;
- each user can only read and write their own `users/{uid}` subtree.

---

## Development Methodology

The project followed the **Agile methodology** and was delivered iteratively through four phases:

| Phase | Activities |
| --- | --- |
| **1. Planning** | Problem identification, requirements gathering, selection of hardware and cloud platform |
| **2. Design** | System architecture, database structure, detection rules, dashboard and email design |
| **3. Development** | Firmware, web dashboard and notification service implementation |
| **4. Testing** | Sensor calibration, rule verification, end-to-end alert and email testing |

---

## Author

**Muhammad Haziq bin Mokhtar**
Universiti Teknologi MARA (UiTM), 2026
GitHub: [@haziq26166](https://github.com/haziq26166)

---

## License and Copyright

Copyright &copy; 2026 Muhammad Haziq bin Mokhtar, Universiti Teknologi MARA (UiTM). All rights reserved.

This repository was developed as a Final Year Project at UiTM and is shared for academic and educational reference. Reuse, redistribution or commercial use requires prior written permission from the author.
