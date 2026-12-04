import { useEffect, useState } from 'react';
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

export function HeroPreview() {
  const flow = useDemoFlow();

  return (
    <div className="relative mx-auto w-full max-w-md" aria-hidden="true">
      <div className="relative space-y-4">
        <LiveFlowCard
          device={demo({ id: 'WFS-A1B2', name: 'Device A01', status: 'ok', flow, usage: 128.4 })}
        />
        <LiveFlowCard
          device={demo({ id: 'WFS-C3D4', name: 'Device B22', status: 'leak', flow: 11.8, usage: 342.7, peak: 12.4 })}
        />
      </div>
    </div>
  );
}
