import { Link } from 'react-router-dom';
import {
  FaBell,
  FaChartColumn,
  FaArrowRight,
  FaCircleCheck,
  FaGaugeHigh,
} from 'react-icons/fa6';
import { useAuth } from '@/context/AuthContext';
import { HeroPreview } from '@/components/welcome/HeroPreview';
import { FlowPipe } from '@/components/ui/Display';
import { Reveal } from '@/components/ui/Reveal';

const CAPABILITIES = [
  'Live flow',
  'Leak alerts',
  'Email notifications',
  'Usage history',
  'Multiple devices',
  'ESP32 + YF-S401',
];

const STEPS = [
  { n: '01', title: 'Install the sensor',      desc: 'A YF-S401 in-line flow meter connects to an ESP32 microcontroller.' },
  { n: '02', title: 'Connect to Wi-Fi',        desc: 'Enter your credentials once via the captive portal — it reconnects automatically.' },
  { n: '03', title: 'Link it to your account', desc: 'Enter the device ID in the dashboard and give it a friendly name.' },
  { n: '04', title: 'Watch and relax',         desc: 'Live metrics, usage history, and email alerts — all from one place.' },
];

/* ---------- small illustrative visuals for the feature rows ---------- */

function LiveVisual() {
  return (
    <div className="rounded-2xl border border-line bg-surface p-6">
      <div className="flex items-center justify-between">
        <span className="kpi-label">Live flow</span>
        <span className="chip chip-ok">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inset-0 animate-live-ping rounded-full bg-ok" />
            <span className="relative h-1.5 w-1.5 rounded-full bg-ok" />
          </span>
          Normal
        </span>
      </div>
      <p className="mt-4 flex items-baseline gap-2">
        <span className="text-6xl font-semibold tracking-tight text-fg">4.2</span>
        <span className="text-sm text-fg-subtle">LPM</span>
      </p>
      <FlowPipe flow={5} tone="water" className="mt-6" />
    </div>
  );
}

function AlertVisual() {
  const rows = [
    { chip: 'chip-leak', label: 'Leak detected', note: 'Continuous flow · 14:02' },
    { chip: 'chip-warn', label: 'High flow',     note: '11.8 LPM · 09:41' },
    { chip: 'chip-info', label: 'Off-hours use', note: '02:17' },
  ];
  return (
    <div className="space-y-2.5 rounded-2xl border border-line bg-surface p-4">
      {rows.map((r, i) => (
        <div
          key={r.label}
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
            i === 0 ? 'border-leak-line bg-leak-soft animate-leak-glow' : 'border-line bg-fill-1'
          }`}
        >
          <span className={`chip ${r.chip}`}>{r.label}</span>
          <span className="font-mono text-[11px] text-fg-subtle">{r.note}</span>
        </div>
      ))}
    </div>
  );
}

function BarsVisual() {
  const bars = [38, 52, 31, 64, 47, 72, 58];
  return (
    <div className="rounded-2xl border border-line bg-surface p-6">
      <div className="flex h-36 items-end gap-3">
        {bars.map((h, i) => (
          <div
            key={i}
            className={`flex-1 rounded-t-md ${
              i === bars.length - 1
                ? 'bg-teal-400 shadow-[0_0_24px_-4px_rgba(34,191,208,0.6)]'
                : 'bg-teal-700/70'
            }`}
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
      <div className="mt-3 flex justify-between font-mono text-[11px] text-fg-subtle">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <span key={d}>{d}</span>)}
      </div>
    </div>
  );
}

const FEATURES = [
  {
    Icon: FaGaugeHigh,
    title: 'Real-time monitoring',
    desc: 'Live flow readings every second from your in-line sensor — no polling, no refresh button. Watch the water move as it happens.',
    Visual: LiveVisual,
  },
  {
    Icon: FaBell,
    title: 'Instant leak alerts',
    desc: 'High flow, continuous leaks, and off-hours usage trigger email alerts the moment they happen, before a drip becomes a flood.',
    Visual: AlertVisual,
  },
  {
    Icon: FaChartColumn,
    title: 'Usage analytics',
    desc: 'Daily and monthly charts turn raw numbers into insights you can act on, so you can see where every litre goes.',
    Visual: BarsVisual,
  },
];

export default function Welcome() {
  const { user } = useAuth();
  const primaryTo = user ? '/dashboard' : '/register';
  const primaryLabel = user ? 'Open dashboard' : 'Get started';

  return (
    <>
      {/* ================= HERO ================= */}
      <section className="relative isolate overflow-hidden">
        <div className="hero-glow" aria-hidden="true" />
        <div className="grid-fade absolute inset-0 -z-10" aria-hidden="true" />

        <div className="mx-auto max-w-6xl px-4 pb-10 pt-20 text-center sm:px-6 sm:pt-28">
          <span className="chip chip-info mb-8 animate-fade-in-up !px-3 !py-1 !text-xs">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inset-0 animate-live-ping rounded-full bg-teal-400" />
              <span className="relative h-1.5 w-1.5 rounded-full bg-teal-400" />
            </span>
            Real-time IoT water monitoring
          </span>

          <h1
            className="mx-auto max-w-4xl animate-rise-in text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl"
            style={{ animationDelay: '60ms' }}
          >
            <span className="text-gradient">Water monitoring</span>
            <br />
            <span className="text-gradient-teal">that never blinks.</span>
          </h1>

          <p
            className="mx-auto mt-7 max-w-2xl animate-rise-in text-lg leading-relaxed text-fg-muted sm:text-xl"
            style={{ animationDelay: '140ms' }}
          >
            HydroTrack streams live flow from a sensor on your pipe, flags leaks the second
            they start, and turns daily usage into history you can actually read.
          </p>

          <div
            className="mt-10 flex animate-rise-in flex-wrap items-center justify-center gap-3"
            style={{ animationDelay: '220ms' }}
          >
            <Link to={primaryTo} className="btn-primary !h-12 !px-7 !text-base">
              {primaryLabel} <FaArrowRight size={13} />
            </Link>
            {!user && (
              <Link to="/login" className="btn-outline !h-12 !px-7 !text-base">
                Sign In
              </Link>
            )}
          </div>

          <div
            className="mt-8 flex animate-rise-in flex-wrap items-center justify-center gap-x-7 gap-y-2 text-sm text-fg-subtle"
            style={{ animationDelay: '280ms' }}
          >
            {['No credit card', 'Free to use', 'Setup in 2 minutes'].map((t) => (
              <span key={t} className="inline-flex items-center gap-2">
                <FaCircleCheck className="text-ok" size={13} />
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* product preview */}
        <div className="mx-auto max-w-5xl px-4 pb-24 sm:px-6">
          <Reveal>
            <HeroPreview />
          </Reveal>
        </div>
      </section>

      {/* ================= CAPABILITIES STRIP ================= */}
      <section className="border-y border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-10 gap-y-3 px-4 py-8 text-sm text-fg-subtle sm:px-6">
          <span className="text-fg-muted">Everything you need to stay dry:</span>
          {CAPABILITIES.map((c) => (
            <span key={c} className="inline-flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-teal-400" />
              {c}
            </span>
          ))}
        </div>
      </section>

      {/* ================= FEATURES ================= */}
      <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6 lg:py-32">
        <Reveal className="mx-auto mb-20 max-w-2xl text-center">
          <h2 className="text-gradient text-4xl font-semibold tracking-tight sm:text-5xl">
            Unmatched clarity
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-fg-muted">
            Three core capabilities. Zero complexity. Everything your water line has to say,
            in one calm dashboard.
          </p>
        </Reveal>

        <div className="space-y-24 lg:space-y-32">
          {FEATURES.map(({ Icon, title, desc, Visual }, i) => (
            <div
              key={title}
              className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20"
            >
              <Reveal className={i % 2 === 1 ? 'lg:order-2' : ''}>
                <span className="grid h-11 w-11 place-items-center rounded-xl border border-teal-line bg-teal-soft text-teal-300">
                  <Icon size={18} />
                </span>
                <h3 className="mt-6 text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
                  {title}
                </h3>
                <p className="mt-4 max-w-md text-lg leading-relaxed text-fg-muted">{desc}</p>
              </Reveal>

              <Reveal delay={120}>
                <Visual />
              </Reveal>
            </div>
          ))}
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 lg:py-32">
          <Reveal className="mb-16 max-w-2xl">
            <h2 className="text-gradient text-4xl font-semibold tracking-tight sm:text-5xl">
              How it works
            </h2>
            <p className="mt-5 text-lg text-fg-muted">
              Four steps from unboxing to full visibility.
            </p>
          </Reveal>

          <ol className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {/* flowing pipe connecting the steps (desktop) */}
            <div className="pointer-events-none absolute left-0 right-0 top-[11px] hidden lg:block" aria-hidden="true">
              <FlowPipe flow={5} tone="water" />
            </div>

            {STEPS.map(({ n, title, desc }, i) => (
              <Reveal as="li" key={n} delay={i * 90} className="relative">
                <span className="relative z-10 inline-grid h-6 place-items-center bg-canvas pr-3 font-mono text-xs text-teal-300">
                  {n}
                </span>
                <h3 className="mt-6 text-lg font-semibold text-fg">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-fg-muted">{desc}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ================= FINAL CTA ================= */}
      <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6 lg:pb-32">
        <Reveal className="relative isolate overflow-hidden rounded-4xl border border-line-strong bg-surface px-6 py-20 text-center sm:px-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 -top-36 -z-10 -ml-80 h-72 w-[40rem] animate-glow-drift rounded-full bg-teal-400/25 blur-3xl"
          />
          <div className="grid-fade absolute inset-0 -z-10 opacity-60" aria-hidden="true" />

          <h2 className="text-gradient mx-auto max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
            Ready to take control of your water usage?
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-fg-muted">
            Create a free account and link your first device in under two minutes.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link to={primaryTo} className="btn-primary !h-12 !px-7 !text-base">
              {primaryLabel} <FaArrowRight size={13} />
            </Link>
            {!user && (
              <Link to="/login" className="btn-outline !h-12 !px-7 !text-base">
                Sign In
              </Link>
            )}
          </div>
        </Reveal>
      </section>
    </>
  );
}
