import React, { useEffect, useMemo, useRef } from "react";

// Premium alpine background: layered mountain ridges with atmospheric perspective,
// drifting clouds, aurora ribbons, a glowing moon, twinkling stars, falling snow
// and a smooth mouse-driven 3D parallax.
// variant: 'hero' | 'page' | 'minimal'
export const MountainScene = ({ variant = "page", className = "", children }) => {
  const ref = useRef(null);
  const layersRef = useRef([]);
  const rootRef = useRef(null);

  const isHero = variant === "hero";

  // Pre-compute snowflakes once (count scales with variant).
  const snow = useMemo(() => {
    if (variant === "minimal") return [];
    const count = isHero ? 46 : 24;
    return Array.from({ length: count }, (_, i) => {
      const size = 1.5 + Math.random() * 3.5;
      return {
        id: i,
        left: Math.random() * 100,
        size,
        dur: 9 + Math.random() * 12,
        delay: -Math.random() * 18,
        drift: (Math.random() * 60 - 30).toFixed(0),
        opacity: (0.35 + Math.random() * 0.5).toFixed(2),
      };
    });
  }, [variant, isHero]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || variant === "minimal") return;
    const el = ref.current;
    if (!el) return;
    let raf = null;
    let tx = 0, ty = 0;
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const cx = (e.clientX - r.left) / r.width - 0.5;
      const cy = (e.clientY - r.top) / r.height - 0.5;
      tx = cx; ty = cy;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const apply = () => {
      raf = null;
      // Subtle whole-scene 3D tilt for depth.
      if (rootRef.current) {
        rootRef.current.style.transform =
          `perspective(1200px) rotateX(${ty * -2.2}deg) rotateY(${tx * 2.6}deg)`;
      }
      layersRef.current.forEach((layer, i) => {
        if (!layer) return;
        const depth = (i + 1) * 7;
        layer.style.transform = `translate3d(${tx * depth}px, ${ty * depth * 0.5}px, 0)`;
      });
    };
    const onLeave = () => {
      tx = 0; ty = 0;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [variant]);

  const setLayer = (i) => (node) => { layersRef.current[i] = node; };

  return (
    <div ref={ref} className={`relative overflow-hidden bg-ev-navy900 ${className}`}>
      <div ref={rootRef} className="absolute inset-0 transition-transform duration-300 ease-out" style={{ willChange: "transform" }}>
        {/* Deep sky gradient — dusk over the Himalaya (lighter indigo, matches logo) */}
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, #0B1030 0%, #131A45 38%, #1E2A6B 68%, #324093 100%)" }} />

        {/* Stars */}
        <div ref={setLayer(0)} className="absolute inset-0 ev-stars ev-twinkle ev-drift" aria-hidden="true" />

        {/* Aurora ribbons */}
        {variant !== "minimal" && (
          <>
            <div ref={setLayer(1)} className="absolute -top-10 left-0 right-0 h-[55%] ev-aurora-ribbon ev-aurora-wave" aria-hidden="true" />
            <div className="absolute inset-0 ev-aurora opacity-60 ev-drift" aria-hidden="true" />
          </>
        )}

        {/* Glowing moon (hero only) */}
        {isHero && (
          <div className="absolute right-[14%] top-[12%] ev-float-slow" aria-hidden="true">
            <div className="relative h-28 w-28">
              <div className="absolute -inset-10 rounded-full ev-glow" style={{ background: "radial-gradient(circle, rgba(244,247,255,0.55) 0%, rgba(140,170,255,0.18) 40%, transparent 70%)" }} />
              <div className="absolute inset-0 rounded-full" style={{ background: "radial-gradient(circle at 38% 34%, #FBFDFF 0%, #DCE6FF 45%, #AFC0EE 100%)", boxShadow: "inset -10px -8px 24px rgba(70,90,150,0.55), 0 0 40px rgba(200,215,255,0.45)" }} />
              {/* craters */}
              <span className="absolute left-[30%] top-[34%] h-3 w-3 rounded-full bg-[#b9c6e6]/50" />
              <span className="absolute left-[55%] top-[55%] h-4 w-4 rounded-full bg-[#b9c6e6]/40" />
              <span className="absolute left-[60%] top-[28%] h-2 w-2 rounded-full bg-[#b9c6e6]/45" />
            </div>
          </div>
        )}

        {/* Shooting star (hero only) */}
        {isHero && <span className="ev-shoot" style={{ left: "8%", top: "16%" }} aria-hidden="true" />}

        {/* Far clouds */}
        {variant !== "minimal" && (
          <div ref={setLayer(2)} className="absolute left-0 right-0 top-[22%] h-40 ev-cloud-b opacity-50" aria-hidden="true" style={{ background: "radial-gradient(140px 50px at 20% 50%, rgba(180,200,255,0.25), transparent 70%), radial-gradient(180px 60px at 62% 40%, rgba(180,200,255,0.2), transparent 70%), radial-gradient(120px 44px at 88% 60%, rgba(180,200,255,0.18), transparent 70%)", filter: "blur(6px)" }} />
        )}

        {/* ===== Mountain ridges (back → front) with atmospheric perspective =====
            Hero is tall, so "slice" fills it nicely. Short page sections are wide
            and short, where "slice" would crop the silhouette into detached
            triangles — so they stretch with "none" to keep one continuous ridge. */}
        <svg className="absolute bottom-0 left-0 w-full" viewBox="0 0 1440 600" preserveAspectRatio={isHero ? "xMidYMax slice" : "none"} aria-hidden="true" style={{ height: isHero ? "78%" : "70%" }}>
          <defs>
            {/* Atmospheric haze: distant ridges blur more, so edges melt into the sky. */}
            <filter id="haze-far" x="-10%" y="-15%" width="120%" height="135%"><feGaussianBlur stdDeviation="3.2" /></filter>
            <filter id="haze-mid" x="-10%" y="-15%" width="120%" height="135%"><feGaussianBlur stdDeviation="1.4" /></filter>
            <linearGradient id="ridge-far" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5660A4" />
              <stop offset="100%" stopColor="#374288" />
            </linearGradient>
            <linearGradient id="ridge-mid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#343E86" />
              <stop offset="100%" stopColor="#202A6A" />
            </linearGradient>
            <linearGradient id="ridge-near" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1A2456" />
              <stop offset="100%" stopColor="#0C1233" />
            </linearGradient>
            <linearGradient id="snow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="55%" stopColor="#EAF1FF" />
              <stop offset="100%" stopColor="#EAF1FF" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="snow-soft" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F4F7FF" />
              <stop offset="100%" stopColor="#C9D6F5" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Layer 4 — farthest, hazy */}
          <g ref={setLayer(3)} filter="url(#haze-far)">
            <path fill="url(#ridge-far)" opacity="0.85" d="M0,600 L0,300 L150,230 L300,310 L470,180 L640,300 L820,210 L1010,320 L1200,230 L1360,300 L1440,260 L1440,600 Z" />
          </g>

          {/* Layer 3 — mid ridge with light snow */}
          <g ref={setLayer(4)} filter="url(#haze-mid)">
            <path fill="url(#ridge-mid)" d="M0,600 L0,360 L180,250 L360,360 L540,230 L760,380 L980,250 L1180,380 L1340,280 L1440,340 L1440,600 Z" />
            <path fill="url(#snow-soft)" d="M540,230 L585,288 L560,294 L540,268 L520,294 L495,288 Z" />
            <path fill="url(#snow-soft)" d="M980,250 L1024,306 L1000,312 L980,288 L960,312 L936,306 Z" />
          </g>

          {/* Layer 2 — near ridge */}
          <g ref={setLayer(5)}>
            <path fill="url(#ridge-near)" opacity="0.96" d="M0,600 L0,430 L220,330 L420,440 L640,320 L760,400 L900,300 L1120,440 L1300,340 L1440,420 L1440,600 Z" />
            {/* snow on its high points */}
            <path fill="url(#snow)" d="M640,320 L690,396 L660,402 L640,372 L618,402 L590,396 Z" opacity="0.9" />
            <path fill="url(#snow)" d="M900,300 L952,382 L922,388 L900,356 L876,388 L848,382 Z" opacity="0.9" />
          </g>

          {/* Foreground — the mountain centerpiece (hero) */}
          {isHero && (
            <g ref={setLayer(6)}>
              <path fill="url(#ridge-near)" d="M0,600 L0,520 L260,470 L520,300 L760,140 L1000,330 L1240,470 L1440,500 L1440,600 Z" />
              {/* main summit snow cap with streaks (gravity) */}
              <path fill="url(#snow)" d="M760,140 L832,250 L800,256 L760,196 L724,262 L690,250 Z" />
              <path fill="#FFFFFF" opacity="0.5" d="M760,196 L778,232 L760,250 L744,232 Z" />
              {/* snow streaks down the flanks */}
              <path fill="url(#snow-soft)" opacity="0.6" d="M760,140 L778,240 L770,360 L760,300 L750,360 L742,240 Z" />
              {/* secondary peak cap */}
              <path fill="url(#snow)" opacity="0.85" d="M520,300 L560,358 L536,364 L520,338 L502,364 L478,358 Z" />
              {/* highlight ridge edge catching moonlight */}
              <path fill="none" stroke="#9FB4E8" strokeOpacity="0.4" strokeWidth="2" d="M520,300 L760,140 L1000,330" />
            </g>
          )}
        </svg>

        {/* Mid clouds rolling between ridges */}
        {variant !== "minimal" && (
          <div ref={setLayer(7)} className="absolute left-0 right-0 bottom-[26%] h-32 ev-cloud-a opacity-60" aria-hidden="true" style={{ background: "radial-gradient(220px 64px at 25% 50%, rgba(214,226,255,0.3), transparent 70%), radial-gradient(260px 70px at 68% 45%, rgba(214,226,255,0.26), transparent 72%), radial-gradient(160px 54px at 92% 60%, rgba(214,226,255,0.22), transparent 70%)", filter: "blur(8px)" }} />
        )}

        {/* Valley fog */}
        <div className="absolute bottom-0 left-0 right-0 h-2/5" style={{ background: "linear-gradient(180deg, transparent 0%, rgba(12,18,51,0.55) 60%, rgba(12,18,51,0.92) 100%)" }} aria-hidden="true" />

        {/* Falling snow */}
        {snow.length > 0 && (
          <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
            {snow.map((f) => (
              <span
                key={f.id}
                className="ev-snowflake"
                style={{
                  left: `${f.left}%`,
                  width: `${f.size}px`,
                  height: `${f.size}px`,
                  "--snow-dur": `${f.dur}s`,
                  "--snow-delay": `${f.delay}s`,
                  "--snow-drift": `${f.drift}px`,
                  "--snow-opacity": f.opacity,
                }}
              />
            ))}
          </div>
        )}

        {/* Cinematic vignette + film grain */}
        <div className="absolute inset-0 ev-vignette" aria-hidden="true" />
        <div className="absolute inset-0 ev-noise opacity-30" aria-hidden="true" />
      </div>

      {/* Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
};
