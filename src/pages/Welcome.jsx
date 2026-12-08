import { Link } from 'react-router-dom';
import { FaChevronRight } from 'react-icons/fa6';
import { useAuth } from '@/context/AuthContext';
import { HeroPreview } from '@/components/welcome/HeroPreview';
import { FlowPipe } from '@/components/ui/Display';
import { Reveal } from '@/components/ui/Reveal';

const SPECS = [
  { k: '1 s',      v: 'Live flow updates' },
  { k: 'Email',    v: 'Leak and high-flow alerts' },
  { k: 'Daily',    v: 'and monthly usage history' },
  { k: 'Multi',    v: 'device support per account' },
  { k: 'ESP32',    v: 'microcontroller with Wi-Fi' },
  { k: 'YF-S401',  v: 'in-line flow sensor' },
];

const STEPS = [
  { n: '1', title: 'Install the sensor',      desc: 'A YF-S401 in-line flow meter connects to an ESP32 microcontroller.' },
  { n: '2', title: 'Connect to Wi-Fi',        desc: 'Enter your credentials once through the captive portal. It reconnects automatically.' },
  { n: '3', title: 'Link it to your account', desc: 'Enter the device ID in the dashboard and give it a friendly name.' },
  { n: '4', title: 'Watch and relax',         desc: 'Live metrics, usage history and email alerts, all in one place.' },
];

function LiveVisual() {
  return (
    <div className="rounded-2xl border border-line bg-canvas p-6 sm:p-8">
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
      <p className="mt-5 flex items-baseline gap-2">
        <span className="text-7xl font-semibold tracking-tighter text-fg">4.2</span>
        <span className="text-base text-fg-subtle">L/min</span>
      </p>
      <FlowPipe flow={5} tone="water" className="mt-8" />
    </div>
  );
}

function BarsVisual() {
  const bars = [38, 52, 31, 64, 47, 72, 58];
  return (
    <div className="rounded-2xl border border-line bg-canvas p-6 sm:p-8">
      <div className="flex h-40 items-end gap-3">
        {bars.map((h, i) => (
          <div
            key={i}
            className={`flex-1 rounded-t-md ${i === bars.length - 1 ? 'bg-teal-400' : 'bg-teal-700'}`}
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
      <div className="mt-3 flex justify-between font-mono text-[12px] text-fg-subtle">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <span key={d}>{d}</span>)}
      </div>
    </div>
  );
}

function AlertVisual() {
  const rows = [
    { chip: 'chip-leak', label: 'Leak detected', note: 'Continuous flow · 14:02' },
    { chip: 'chip-warn', label: 'High flow',     note: '11.8 L/min · 09:41' },
    { chip: 'chip-info', label: 'Off-hours use', note: '02:17' },
  ];
  return (
    <div className="space-y-2 rounded-3xl border border-line-card bg-white p-4 sm:p-5">
      {rows.map((r) => (
        <div key={r.label} className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-canvas px-4 py-3.5">
          <span className={`chip ${r.chip}`}>{r.label}</span>
          <span className="font-mono text-[12px] text-fg-subtle">{r.note}</span>
        </div>
      ))}
    </div>
  );
}

export default function Welcome() {
  const { user } = useAuth();
  const primaryTo = user ? '/dashboard' : '/register';
  const primaryLabel = user ? 'Open dashboard' : 'Get started';

  return (
    <>
      {/* ================= HERO ================= */}
      <section className="bg-white">
        <div className="mx-auto max-w-5xl px-5 pb-12 pt-20 text-center sm:pt-28">
          <p className="eyebrow animate-fade-in-up">HydroTrack</p>
          <h1 className="display-xl mx-auto mt-3 max-w-4xl animate-rise-in" style={{ animationDelay: '60ms' }}>
            Water monitoring that never blinks.
          </h1>
          <p className="lead mx-auto mt-6 max-w-2xl animate-rise-in" style={{ animationDelay: '140ms' }}>
            Live flow from a sensor on your pipe. Leaks flagged the second they start. Usage history you can actually read.
          </p>
          <div className="mt-9 flex animate-rise-in flex-wrap items-center justify-center gap-x-8 gap-y-4" style={{ animationDelay: '220ms' }}>
            <Link to={primaryTo} className="btn-primary !h-12 !px-7 !text-base">{primaryLabel}</Link>
            {!user && (
              <Link to="/login" className="link-arrow">
                Sign in <FaChevronRight size={11} />
              </Link>
            )}
          </div>
        </div>

        <div className="mx-auto max-w-5xl px-5 pb-24 sm:pb-32">
          <Reveal>
            <HeroPreview />
          </Reveal>
        </div>
      </section>

      {/* ================= FEATURES (cards) ================= */}
      <section className="bg-canvas">
        <div className="mx-auto max-w-6xl px-5 py-24 sm:py-32">
          <Reveal className="mx-auto mb-14 max-w-3xl text-center">
            <h2 className="display-lg">Everything your water line has to say.</h2>
            <p className="lead mt-5">One calm dashboard. No manuals, no guesswork.</p>
          </Reveal>

          <div className="grid gap-5 lg:grid-cols-2">
            <Reveal className="rounded-4xl border border-line-card bg-white p-8 sm:p-12">
              <p className="eyebrow">Real-time monitoring</p>
              <h3 className="display-md mt-2">Watch the water move.</h3>
              <p className="mt-4 max-w-md text-lg leading-relaxed text-fg-muted">
                Live flow readings every second from your in-line sensor. No polling, no refresh button.
              </p>
              <div className="mt-10"><LiveVisual /></div>
            </Reveal>

            <Reveal delay={100} className="rounded-4xl border border-line-card bg-white p-8 sm:p-12">
              <p className="eyebrow">Usage analytics</p>
              <h3 className="display-md mt-2">See where every litre goes.</h3>
              <p className="mt-4 max-w-md text-lg leading-relaxed text-fg-muted">
                Daily and monthly charts turn raw numbers into insights you can act on.
              </p>
              <div className="mt-10"><BarsVisual /></div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ================= LEAK ALERTS (dark) ================= */}
      <section className="bg-black text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-24 sm:py-32 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <p className="text-sm font-semibold text-[#2997ff]">Instant leak alerts</p>
            <h2 className="display-lg mt-3 !text-white">Catch it before it becomes a flood.</h2>
            <p className="mt-6 max-w-md text-xl leading-snug text-[#a1a1a6]">
              High flow, continuous leaks and off-hours usage trigger an email the moment they happen.
            </p>
          </Reveal>
          <Reveal delay={120}>
            <AlertVisual />
          </Reveal>
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-5 py-24 sm:py-32">
          <Reveal className="mb-16 max-w-2xl">
            <h2 className="display-lg">Four steps to full visibility.</h2>
            <p className="lead mt-5">From unboxing to your first live reading in minutes.</p>
          </Reveal>

          <ol className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {STEPS.map(({ n, title, desc }, i) => (
              <Reveal as="li" key={n} delay={i * 80} className="border-t border-line-strong pt-6">
                <span className="text-5xl font-semibold tracking-tighter text-teal-300">{n}</span>
                <h3 className="mt-5 text-xl font-semibold tracking-tight">{title}</h3>
                <p className="mt-2 text-base leading-relaxed text-fg-muted">{desc}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ================= SPECS ================= */}
      <section className="bg-canvas">
        <div className="mx-auto max-w-6xl px-5 py-24 sm:py-28">
          <Reveal className="mb-12 text-center">
            <h2 className="display-md">Built on hardware you can trust.</h2>
          </Reveal>
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line-card bg-line md:grid-cols-3">
            {SPECS.map((s) => (
              <div key={s.k} className="bg-white p-7 sm:p-9">
                <p className="text-3xl font-semibold tracking-tight text-fg sm:text-4xl">{s.k}</p>
                <p className="mt-2 text-base text-fg-muted">{s.v}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FINAL CTA ================= */}
      <section className="bg-white">
        <Reveal className="mx-auto max-w-3xl px-5 py-24 text-center sm:py-32">
          <h2 className="display-lg">Take control of your water usage.</h2>
          <p className="lead mt-5">Create a free account and link your first device in under two minutes.</p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
            <Link to={primaryTo} className="btn-primary !h-12 !px-7 !text-base">{primaryLabel}</Link>
            {!user && (
              <Link to="/login" className="link-arrow">
                Sign in <FaChevronRight size={11} />
              </Link>
            )}
          </div>
        </Reveal>
      </section>
    </>
  );
}
