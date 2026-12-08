import { useEffect, useState } from 'react';
import { FaDroplet } from 'react-icons/fa6';
import { LiveFlowCard } from '@/components/dashboard/LiveFlowCard';
import { prefersReducedMotion } from '@/hooks/useMediaQuery';

/* ---------- Hero preview: two illustrative devices (not real data) ---------- */
function useDemoFlow() {
  const [flow, setFlow] = useState(4.2);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const id = setInterval(() => {
      setFlow(Number((3.4 + Math.random() * 3.6).toFixed(1)));
    }, 2200);
    return () => clearInterval(id);
  }, []);

  return flow;
}

const demo = (over) => ({
  loading: false, isOnline: true, secondsAgo: 1, peak: 9.1, ...over,
});

const NAV = ['Dashboard', 'Devices', 'Alerts', 'History'];

/**
 * A miniature of the real dashboard inside a window frame. Built from the
 * actual LiveFlowCard so the landing page never drifts from the product.
 */
export function HeroPreview() {
  const flow = useDemoFlow();

  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden rounded-3xl border border-line-card bg-canvas shadow-e3"
    >
      {/* window chrome */}
      <div className="flex items-center gap-2 border-b border-line bg-white px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-fill-3" />
        <span className="h-2.5 w-2.5 rounded-full bg-fill-3" />
        <span className="h-2.5 w-2.5 rounded-full bg-fill-3" />
        <span className="mx-auto rounded-md bg-fill-1 px-3 py-1 text-xs font-medium text-fg-subtle">
          hydrotrack / dashboard
        </span>
        <span className="w-10" />
      </div>

      <div className="flex">
        {/* mini rail */}
        <div className="hidden w-44 shrink-0 border-r border-line bg-white p-3 sm:block">
          <div className="mb-4 flex items-center gap-2 px-1">
            <span className="grid h-6 w-6 place-items-center rounded-md bg-teal-400 text-white">
              <FaDroplet size={10} />
            </span>
            <span className="text-xs font-semibold text-fg">HydroTrack</span>
          </div>
          {NAV.map((n, i) => (
            <div
              key={n}
              className={`mb-0.5 rounded-md px-2.5 py-1.5 text-xs ${
                i === 0 ? 'bg-teal-soft text-teal-300' : 'text-fg-subtle'
              }`}
            >
              {n}
            </div>
          ))}
        </div>

        {/* content */}
        <div className="grid min-w-0 flex-1 gap-4 p-4 md:grid-cols-2 md:p-5">
          <LiveFlowCard
            device={demo({ id: 'WFS-A1B2', name: 'Kitchen line', status: 'ok', flow, usage: 128.4 })}
          />
          <LiveFlowCard
            device={demo({ id: 'WFS-C3D4', name: 'Garden line', status: 'leak', flow: 11.8, usage: 342.7, peak: 12.4 })}
          />
        </div>
      </div>
    </div>
  );
}
