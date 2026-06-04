import React, { useEffect, useRef, useState } from "react";
import { Flag, TrendingUp, TrendingDown } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useI18n } from "@/i18n/i18n";

const BANDS = [4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0];

function load(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v !== null ? parseFloat(v) : fallback;
  } catch {
    return fallback;
  }
}

// Floating hero card: user picks their start & target IELTS band; everything updates live.
export const SummitProgressCard = () => {
  const { t } = useI18n();
  const [start, setStart] = useState(() => load("ev_band_start", 5.5));
  const [target, setTarget] = useState(() => load("ev_band_target", 7.5));
  const [display, setDisplay] = useState(target);
  const ref = useRef(null);
  const tiltRef = useRef(null);
  const mountedRef = useRef(false);

  // Interactive 3D tilt that follows the cursor.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const card = tiltRef.current;
    if (reduce || !card) return;
    let raf = null;
    const onMove = (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        card.style.transform = `perspective(900px) rotateX(${py * -8}deg) rotateY(${px * 10}deg) translateZ(0)`;
      });
    };
    const reset = () => {
      if (raf) cancelAnimationFrame(raf);
      card.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
    };
    card.addEventListener("mousemove", onMove);
    card.addEventListener("mouseleave", reset);
    return () => {
      card.removeEventListener("mousemove", onMove);
      card.removeEventListener("mouseleave", reset);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Persist selections
  useEffect(() => { try { localStorage.setItem("ev_band_start", String(start)); } catch { /* noop */ } }, [start]);
  useEffect(() => { try { localStorage.setItem("ev_band_target", String(target)); } catch { /* noop */ } }, [target]);

  // Count-up animation: initial reveal + on every target change
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setDisplay(target); return; }
    let raf;
    const from = mountedRef.current ? display : Math.max(4, target - 2);
    const to = target;
    const dur = 900;
    const startT = performance.now();
    const tick = (now) => {
      const p = Math.min((now - startT) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round((from + (to - from) * eased) * 10) / 10);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    mountedRef.current = true;
    return () => { if (raf) cancelAnimationFrame(raf); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  const pct = Math.max(0, Math.min(100, ((display - 4) / (9 - 4)) * 100));
  const startPct = Math.max(0, Math.min(100, ((start - 4) / (9 - 4)) * 100));
  const growth = Math.round((target - start) * 10) / 10;
  const positive = growth >= 0;

  // Suggested section sub-scores scale gently with the chosen target.
  const sub = [
    { k: "L", v: Math.min(9, target + 1) },
    { k: "R", v: target },
    { k: "W", v: Math.max(4, target - 0.5) },
    { k: "S", v: Math.max(4, target - 0.5) },
  ];

  const BandSelect = ({ value, onChange, testId, min = 4.0 }) => (
    <Select value={String(value)} onValueChange={(v) => onChange(parseFloat(v))}>
      <SelectTrigger data-testid={testId} className="h-7 w-[72px] px-2.5 bg-white/8 border-white/15 text-white text-xs font-semibold focus:ring-ev-blue">
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="min-w-[72px]">
        {BANDS.filter((b) => b >= min).map((b) => (
          <SelectItem key={b} value={String(b)} className="text-sm">{b.toFixed(1)}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  return (
    <div ref={ref} className="ev-float w-full max-w-sm">
      <div ref={tiltRef} className="ev-card-lg ev-glass ev-shine ev-tilt relative overflow-hidden p-6">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-white/60">{t("hero.summitTitle")}</span>
          <span className={`inline-flex items-center gap-1 text-xs font-semibold ${positive ? "text-ev-emerald" : "text-ev-rose"}`}>
            {positive ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
            {positive ? "+" : ""}{growth.toFixed(1)}
          </span>
        </div>

        <div className="mt-5 flex items-end justify-between">
          <div>
            <div className="text-xs text-white/50">{t("hero.summitTarget")}</div>
            <div className="font-display text-6xl ev-text-gradient leading-none" data-testid="hero-target-band">{display.toFixed(1)}</div>
          </div>
          <div className="grid place-items-center h-12 w-12 rounded-2xl bg-ev-gold/15 text-ev-gold">
            <Flag className="h-6 w-6" />
          </div>
        </div>

        {/* User-selectable start & target */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-white/5 px-3 py-2 flex items-center justify-between gap-2">
            <span className="text-[11px] text-white/55 shrink-0">{t("hero.summitFrom")}</span>
            <BandSelect value={start} onChange={setStart} testId="summit-start-select" />
          </div>
          <div className="rounded-xl bg-white/5 px-3 py-2 flex items-center justify-between gap-2">
            <span className="text-[11px] text-white/55 shrink-0">{t("hero.summitTo")}</span>
            <BandSelect value={target} onChange={setTarget} testId="summit-target-select" />
          </div>
        </div>

        <div className="mt-4">
          <div className="relative h-2.5 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full rounded-full transition-[width] duration-300" style={{ width: `${pct}%`, background: "linear-gradient(90deg,#3457D5,#1DB879,#E8202A)" }} />
            {/* start marker */}
            <span className="absolute top-1/2 -translate-y-1/2 h-3.5 w-0.5 rounded-full bg-white/70" style={{ left: `${startPct}%` }} aria-hidden="true" />
          </div>
          <div className="mt-1.5 flex justify-between text-[11px] text-white/50">
            <span>{t("hero.summitFrom")} {start.toFixed(1)}</span>
            <span>{t("hero.summitTo")} {target.toFixed(1)}</span>
          </div>

          <div className="mt-4 grid grid-cols-4 gap-2 text-center">
            {sub.map((s) => (
              <div key={s.k} className="rounded-xl bg-white/5 py-2">
                <div className="text-[10px] text-white/50">{s.k}</div>
                <div className="font-display text-sm text-white">{s.v.toFixed(1)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
