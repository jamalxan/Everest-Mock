import React from "react";
import { useNavigate } from "react-router-dom";
import { Gauge, TrendingUp, ClipboardCheck, Flame, Play, ChevronRight, Mountain, Headphones, BookOpen, PenLine, Layers } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MountainScene } from "@/components/MountainScene";
import { Reveal } from "@/components/Reveal";
import { StatCard } from "@/components/StatCard";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/i18n";
import { DASH_STATS, AVAILABLE_MOCKS, RECENT_RESULTS } from "@/data/demo";
import { cn } from "@/lib/utils";

const MOCK_ICONS = { 4: Layers, 1: BookOpen };

export default function Dashboard() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const remaining = (DASH_STATS.targetBand - DASH_STATS.lastOverall).toFixed(1);

  const iconFor = (m) => {
    if (m.sections >= 4) return Mountain;
    if (m.title.toLowerCase().includes("read")) return BookOpen;
    if (m.title.toLowerCase().includes("writ")) return PenLine;
    if (m.title.toLowerCase().includes("listen")) return Headphones;
    return Layers;
  };

  return (
    <div className="min-h-screen bg-ev-navy900 text-white">
      <Navbar />
      <MountainScene variant="page" className="pt-16">
        <div className="ev-container px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl sm:text-4xl">{t("dash.greeting")}, Aziz! <Mountain className="inline h-7 w-7 text-ev-gold" /></h1>
              <p className="mt-2 text-white/65">{t("dash.subtitle")} <span className="text-ev-gold font-semibold">{remaining}</span> {t("dash.subtitle2")}</p>
            </div>
            <Button data-testid="dashboard-start-new" onClick={() => navigate("/test")} className="h-12 px-6 bg-ev-gold text-ev-navy900 hover:bg-ev-gold600 font-semibold">
              <Play className="mr-1.5 h-4 w-4 fill-ev-navy900" /> {t("dash.startNew")}
            </Button>
          </div>
        </div>
      </MountainScene>

      <div className="ev-container px-4 sm:px-6 lg:px-8 py-10">
        {/* STATS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Reveal><StatCard testId="stat-last-overall" icon={Gauge} label={t("dash.statLast")} value={DASH_STATS.lastOverall.toFixed(1)} /></Reveal>
          <Reveal delay={70}><StatCard testId="stat-growth" icon={TrendingUp} label={t("dash.statGrowth")} value={`+${DASH_STATS.growth.toFixed(1)}`} sub="↑" accent="text-ev-emerald" /></Reveal>
          <Reveal delay={140}><StatCard testId="stat-mocks" icon={ClipboardCheck} label={t("dash.statMocks")} value={DASH_STATS.mocksTaken} accent="text-ev-blue" /></Reveal>
          <Reveal delay={210}><StatCard testId="stat-streak" icon={Flame} label={t("dash.statStreak")} value={`${DASH_STATS.streak} 🔥`} accent="text-ev-rose" /></Reveal>
        </div>

        <div className="mt-8 grid lg:grid-cols-3 gap-6">
          {/* AVAILABLE MOCKS */}
          <div className="lg:col-span-2">
            <h2 className="font-display text-xl text-white mb-4">{t("dash.available")}</h2>
            <div className="space-y-3">
              {AVAILABLE_MOCKS.map((m, i) => {
                const Icon = iconFor(m);
                return (
                  <Reveal key={m.id} delay={i * 60}>
                    <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-ev-navy800/70 p-4 transition-transform duration-300 hover:-translate-y-0.5">
                      <span className="grid place-items-center h-12 w-12 rounded-xl bg-ev-gold/15 text-ev-gold shrink-0"><Icon className="h-6 w-6" /></span>
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-white truncate">{m.title}</div>
                        <div className="text-xs text-white/55">{m.type} · {m.duration}</div>
                      </div>
                      <Button data-testid={`dashboard-start-${m.id}`} onClick={() => navigate("/test")} className="bg-white/10 text-white hover:bg-ev-gold hover:text-ev-navy900 font-semibold shrink-0">
                        {t("dash.start")} <ChevronRight className="ml-1 h-4 w-4" />
                      </Button>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>

          {/* RECENT RESULTS */}
          <div>
            <h2 className="font-display text-xl text-white mb-4">{t("dash.recent")}</h2>
            <div className="rounded-2xl border border-white/10 bg-ev-navy800/70 p-4 space-y-2">
              {RECENT_RESULTS.map((r) => (
                <button key={r.id} data-testid={`dashboard-result-${r.id}`} onClick={() => navigate("/result")} className="w-full flex items-center gap-3 rounded-xl p-3 hover:bg-white/5 transition-colors text-left">
                  <span className={cn("grid place-items-center h-11 w-11 rounded-xl font-display text-sm",
                    r.overall >= 7 ? "bg-ev-emerald/15 text-ev-emerald" : r.overall >= 6 ? "bg-ev-gold/15 text-ev-gold" : "bg-ev-blue/15 text-ev-blue")}>{r.overall.toFixed(1)}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-white truncate">{r.title}</div>
                    <div className="text-xs text-white/50">{r.date}</div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-white/40" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
