import React, { useEffect, useRef } from "react";

// Reusable alpine background: parallax mountain silhouettes + stars + aurora + noise.
// variant: 'hero' | 'page' | 'minimal'
export const MountainScene = ({ variant = "page", className = "", children }) => {
  const ref = useRef(null);
  const layersRef = useRef([]);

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
      layersRef.current.forEach((layer, i) => {
        if (!layer) return;
        const depth = (i + 1) * 6;
        layer.style.transform = `translate3d(${tx * depth}px, ${ty * depth * 0.5}px, 0)`;
      });
    };
    el.addEventListener("mousemove", onMove);
    return () => {
      el.removeEventListener("mousemove", onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [variant]);

  const setLayer = (i) => (node) => { layersRef.current[i] = node; };

  return (
    <div ref={ref} className={`relative overflow-hidden bg-ev-navy900 ${className}`}>
      {/* Sky gradient */}
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, #06101F 0%, #0B1F3A 55%, #122D51 100%)" }} />
      {/* Stars */}
      <div ref={setLayer(0)} className="absolute inset-0 ev-stars ev-twinkle" aria-hidden="true" />
      {/* Aurora mesh */}
      <div ref={setLayer(1)} className="absolute inset-0 ev-aurora ev-drift" aria-hidden="true" />
      {/* Sun / moon glow for hero */}
      {variant === "hero" && (
        <div className="absolute right-[12%] top-[14%] h-40 w-40 rounded-full ev-float-slow" style={{ background: "radial-gradient(circle, rgba(244,188,59,0.55) 0%, rgba(244,188,59,0.12) 45%, transparent 70%)" }} aria-hidden="true" />
      )}
      {/* Mountain layers */}
      <svg ref={setLayer(2)} className="absolute bottom-0 left-0 w-full" viewBox="0 0 1440 320" preserveAspectRatio="none" aria-hidden="true" style={{ height: "45%" }}>
        <path fill="#0B1F3A" opacity="0.7" d="M0,320 L0,170 L260,60 L420,150 L640,40 L860,160 L1080,70 L1280,150 L1440,90 L1440,320 Z" />
      </svg>
      <svg ref={setLayer(3)} className="absolute bottom-0 left-0 w-full" viewBox="0 0 1440 280" preserveAspectRatio="none" aria-hidden="true" style={{ height: "38%" }}>
        <path fill="#122D51" d="M0,280 L0,180 L200,90 L360,170 L520,70 L720,180 L900,90 L1120,180 L1320,100 L1440,160 L1440,280 Z" />
        {/* snow caps */}
        <path fill="#F3F8FF" opacity="0.92" d="M520,70 L560,108 L540,112 L520,98 L500,112 L480,108 Z" />
        <path fill="#F3F8FF" opacity="0.92" d="M900,90 L936,124 L918,128 L900,116 L882,128 L864,124 Z" />
      </svg>
      <svg ref={setLayer(4)} className="absolute bottom-0 left-0 w-full" viewBox="0 0 1440 200" preserveAspectRatio="none" aria-hidden="true" style={{ height: "26%" }}>
        <path fill="#06101F" d="M0,200 L0,150 L240,80 L480,160 L760,70 L1040,160 L1280,90 L1440,150 L1440,200 Z" />
      </svg>
      {/* Fog */}
      <div className="absolute bottom-0 left-0 right-0 h-1/3" style={{ background: "linear-gradient(180deg, transparent 0%, rgba(6,16,31,0.65) 100%)" }} aria-hidden="true" />
      {/* Noise */}
      <div className="absolute inset-0 ev-noise opacity-40" aria-hidden="true" />
      {/* Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
};
