import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// Animated band meter for results: fills bar + counts up number.
export const BandMeter = ({ label, band, max = 9, accent = "#F4BC3B", testId }) => {
  const ref = useRef(null);
  const [val, setVal] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setVal(band); return; }
    let raf;
    const obs = new IntersectionObserver((e) => {
      if (e[0].isIntersecting) {
        const start = performance.now();
        const dur = 1200;
        const tick = (now) => {
          const p = Math.min((now - start) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          setVal(Math.round(band * eased * 10) / 10);
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        obs.disconnect();
      }
    }, { threshold: 0.4 });
    if (ref.current) obs.observe(ref.current);
    return () => { if (raf) cancelAnimationFrame(raf); obs.disconnect(); };
  }, [band]);

  const pct = (val / max) * 100;

  return (
    <div ref={ref} data-testid={testId}>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-sm font-medium text-white/80">{label}</span>
        <span className="font-display text-lg text-white">{val.toFixed(1)}</span>
      </div>
      <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
        <div className="h-full rounded-full transition-[width] duration-300" style={{ width: `${pct}%`, background: accent }} />
      </div>
    </div>
  );
};
