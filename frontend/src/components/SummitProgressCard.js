import React, { useEffect, useRef, useState } from "react";
import { Flag, TrendingUp } from "lucide-react";
import { useI18n } from "@/i18n/i18n";

// Floating hero card showing the IELTS band journey 5.5 -> 7.5 with count-up.
export const SummitProgressCard = () => {
  const { t } = useI18n();
  const [band, setBand] = useState(5.5);
  const ref = useRef(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setBand(7.5); return; }
    let raf;
    const start = performance.now();
    const from = 5.5, to = 7.5, dur = 1600;
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setBand(Math.round((from + (to - from) * eased) * 10) / 10);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    const obs = new IntersectionObserver((e) => {
      if (e[0].isIntersecting) { raf = requestAnimationFrame(tick); obs.disconnect(); }
    }, { threshold: 0.4 });
    if (ref.current) obs.observe(ref.current);
    return () => { if (raf) cancelAnimationFrame(raf); obs.disconnect(); };
  }, []);

  const pct = ((band - 4) / (9 - 4)) * 100;

  return (
    <div ref={ref} className="ev-float w-full max-w-sm">
      <div className="ev-card-lg ev-shadow-2 bg-ev-navy800/90 backdrop-blur-xl border border-white/10 p-6">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-white/60">{t("hero.summitTitle")}</span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-ev-emerald"><TrendingUp className="h-3.5 w-3.5" /> +2.0</span>
        </div>

        <div className="mt-5 flex items-end justify-between">
          <div>
            <div className="text-xs text-white/50">{t("hero.summitTarget")}</div>
            <div className="font-display text-6xl ev-text-gradient leading-none" data-testid="hero-target-band">{band.toFixed(1)}</div>
          </div>
          <div className="grid place-items-center h-12 w-12 rounded-2xl bg-ev-gold/15 text-ev-gold">
            <Flag className="h-6 w-6" />
          </div>
        </div>

        <div className="mt-5">
          <div className="flex justify-between text-[11px] text-white/50 mb-1.5">
            <span>{t("hero.summitFrom")} 5.5</span>
            <span>{t("hero.summitTo")} 7.5</span>
          </div>
          <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${pct}%`, background: "linear-gradient(90deg,#3457D5,#1DB879,#E8202A)" }} />
          </div>
          <div className="mt-4 grid grid-cols-4 gap-2 text-center">
            {[{ k: "L", v: "8.5" }, { k: "R", v: "7.0" }, { k: "W", v: "7.0" }, { k: "S", v: "7.0" }].map((s) => (
              <div key={s.k} className="rounded-xl bg-white/5 py-2">
                <div className="text-[10px] text-white/50">{s.k}</div>
                <div className="font-display text-sm text-white">{s.v}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
