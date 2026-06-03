import React from "react";
import { useNavigate } from "react-router-dom";
import { Headphones, BookOpen, PenLine, Mic, ArrowRight, Star, Target, BarChart3, TrendingUp, GraduationCap, Building2, Laptop, Award, Sparkles, Quote } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MountainScene } from "@/components/MountainScene";
import { Reveal } from "@/components/Reveal";
import { SummitProgressCard } from "@/components/SummitProgressCard";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/i18n";
import { TESTIMONIALS, OFFLINE_TARIFFS, formatSoum } from "@/data/demo";

const Badge = ({ children }) => (
  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/85 backdrop-blur">
    {children}
  </span>
);

export default function Landing() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();

  const bands = [
    { icon: Headphones, name: t("bands.listening"), dur: t("bands.lDur"), color: "text-ev-blue" },
    { icon: BookOpen, name: t("bands.reading"), dur: t("bands.rDur"), color: "text-ev-emerald" },
    { icon: PenLine, name: t("bands.writing"), dur: t("bands.wDur"), color: "text-ev-gold" },
    { icon: Mic, name: t("bands.speaking"), dur: t("bands.sDur"), color: "text-ev-rose" },
  ];

  const offFeatures = [t("mock.offF1"), t("mock.offF2"), t("mock.offF3"), t("mock.offF4"), t("mock.offF5")];
  const onFeatures = [t("mock.onF1"), t("mock.onF2"), t("mock.onF3"), t("mock.onF4"), t("mock.onF5")];

  const why = [
    { icon: Target, t: t("why.f1t"), d: t("why.f1d") },
    { icon: BarChart3, t: t("why.f2t"), d: t("why.f2d") },
    { icon: TrendingUp, t: t("why.f3t"), d: t("why.f3d") },
    { icon: GraduationCap, t: t("why.f4t"), d: t("why.f4d") },
  ];

  return (
    <div className="min-h-screen bg-ev-navy900 text-white">
      <Navbar />

      {/* HERO */}
      <MountainScene variant="hero" className="min-h-[100svh] pt-16">
        <div className="ev-container px-4 sm:px-6 lg:px-8 pt-12 pb-24">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap gap-2 mb-6">
                <Badge><Star className="h-3.5 w-3.5 text-ev-gold fill-ev-gold" /> {t("hero.badge1")}</Badge>
                <Badge><Sparkles className="h-3.5 w-3.5 text-ev-gold" /> {t("hero.badge2")}</Badge>
                <Badge><Award className="h-3.5 w-3.5 text-ev-gold" /> {t("hero.badge3")}</Badge>
              </div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.7rem] leading-[1.04] text-white">
                {t("hero.titleA")}<br />
                <span className="ev-text-gradient">{t("hero.titleB")}</span>
              </h1>
              <p className="mt-6 max-w-xl text-base sm:text-lg text-white/70 leading-relaxed">{t("hero.lead")}</p>

              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <Button data-testid="hero-offline-cta" onClick={() => navigate("/offline")} className="h-12 px-6 bg-ev-gold text-white hover:bg-ev-gold600 font-semibold text-base">
                  {t("hero.ctaOffline")} <ArrowRight className="ml-1.5 h-4 w-4" />
                </Button>
                <Button data-testid="hero-online-cta" onClick={() => navigate("/online")} variant="outline" className="h-12 px-6 border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white font-semibold text-base">
                  {t("hero.ctaOnline")}
                </Button>
              </div>

              <div className="mt-10 grid grid-cols-3 gap-4 max-w-lg">
                {[{ v: "24 000+", l: t("hero.stat1") }, { v: "1000+", l: t("hero.stat2") }, { v: "25+", l: t("hero.stat3") }].map((s) => (
                  <div key={s.l}>
                    <div className="font-display text-2xl sm:text-3xl text-ev-gold">{s.v}</div>
                    <div className="text-xs text-white/55 mt-0.5">{s.l}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <SummitProgressCard />
            </div>
          </div>
        </div>
      </MountainScene>

      {/* MOCK TYPES */}
      <section id="exam-types" className="relative py-20 sm:py-24 bg-ev-navy900">
        <div className="ev-container px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center max-w-2xl mx-auto">
            <h2 className="font-display text-3xl sm:text-4xl text-white">{t("mock.heading")}</h2>
            <p className="mt-3 text-white/60">{t("mock.sub")}</p>
          </Reveal>

          <div className="mt-12 grid lg:grid-cols-2 gap-6">
            <Reveal>
              <div className="group relative h-full overflow-hidden rounded-[28px] border border-ev-gold/25 bg-gradient-to-br from-ev-navy800 to-ev-navy700 p-8 transition-transform duration-300 hover:-translate-y-1.5 hover:shadow-ev-hover">
                <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-ev-gold/10 blur-2xl" />
                <span className="inline-flex items-center gap-2 rounded-full bg-ev-gold/15 px-3 py-1 text-xs font-bold text-ev-gold"><Building2 className="h-3.5 w-3.5" /> {t("mock.offTag")}</span>
                <h3 className="mt-5 font-display text-2xl text-white">{t("mock.offTitle")}</h3>
                <p className="mt-2 text-sm text-white/65">{t("mock.offDesc")}</p>
                <ul className="mt-6 space-y-2.5">
                  {offFeatures.map((f, i) => (
                    <li key={i} className="flex items-center gap-2.5 text-sm text-white/80"><span className="h-1.5 w-1.5 rounded-full bg-ev-gold" /> {f}</li>
                  ))}
                </ul>
                <Button data-testid="landing-offline-card-cta" onClick={() => navigate("/offline")} className="mt-7 w-full h-11 bg-ev-gold text-white hover:bg-ev-gold600 font-semibold">{t("mock.offCta")} <ArrowRight className="ml-1.5 h-4 w-4" /></Button>
              </div>
            </Reveal>

            <Reveal delay={100}>
              <div className="group relative h-full overflow-hidden rounded-[28px] border border-ev-ice200 bg-ev-ice100 p-8 text-ev-navy900 transition-transform duration-300 hover:-translate-y-1.5 hover:shadow-ev-hover">
                <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-ev-blue/10 blur-2xl" />
                <span className="inline-flex items-center gap-2 rounded-full bg-ev-blue/10 px-3 py-1 text-xs font-bold text-ev-blue"><Laptop className="h-3.5 w-3.5" /> {t("mock.onTag")}</span>
                <h3 className="mt-5 font-display text-2xl text-ev-navy900">{t("mock.onTitle")}</h3>
                <p className="mt-2 text-sm text-ev-slate">{t("mock.onDesc")}</p>
                <ul className="mt-6 space-y-2.5">
                  {onFeatures.map((f, i) => (
                    <li key={i} className="flex items-center gap-2.5 text-sm text-ev-navy900/80"><span className="h-1.5 w-1.5 rounded-full bg-ev-blue" /> {f}</li>
                  ))}
                </ul>
                <Button data-testid="landing-online-card-cta" onClick={() => navigate("/online")} className="mt-7 w-full h-11 bg-ev-navy800 text-white hover:bg-ev-navy700 font-semibold">{t("mock.onCta")} <ArrowRight className="ml-1.5 h-4 w-4" /></Button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* PACKAGES & PRICING */}
      <section id="pricing" className="relative py-20 sm:py-24 bg-ev-navy900">
        <div className="absolute inset-0 ev-aurora opacity-30 pointer-events-none" aria-hidden="true" />
        <div className="relative ev-container px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-semibold uppercase tracking-wider text-ev-gold">{t("mock.offTag")} · {t("nav.prices")}</span>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl text-white">{t("offline.packagesHeading")}</h2>
            <p className="mt-3 text-white/60">{t("offline.packagesSub")}</p>
          </Reveal>

          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {OFFLINE_TARIFFS.map((tr, i) => (
              <Reveal key={tr.id} delay={i * 80} className="h-full">
                <div className={`group relative flex h-full flex-col rounded-[22px] border p-6 transition-[transform,box-shadow] duration-300 hover:-translate-y-1.5 hover:shadow-ev-hover ${tr.popular ? "border-ev-gold ring-2 ring-ev-gold bg-ev-navy800" : "border-white/10 bg-ev-navy800/70"}`}>
                  {tr.popular && (
                    <span className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full bg-ev-gold px-3 py-1 text-[11px] font-bold text-white">
                      <Star className="h-3 w-3 fill-white" /> {t("common.popular")}
                    </span>
                  )}
                  <div className="font-display text-xl text-white">{tr.sessions} {t("offline.times")}</div>
                  <div className="mt-4 flex items-end gap-1.5">
                    <span className="font-display text-4xl text-ev-gold">{formatSoum(tr.price)}</span>
                    <span className="text-sm text-white/50 mb-1">{t("common.soum")}</span>
                  </div>
                  <div className="mt-1 text-xs text-white/55">{tr.sessions} × {formatSoum(tr.per)} {t("common.soum")} / {t("common.perSession")}</div>
                  <ul className="mt-5 space-y-2 flex-1 text-sm text-white/70">
                    <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-ev-emerald" /> {t("mock.offF3")}</li>
                    <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-ev-emerald" /> {t("mock.offF4")}</li>
                    <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-ev-emerald" /> {t("mock.offF5")}</li>
                  </ul>
                  <Button
                    data-testid={`landing-package-${tr.id}`}
                    onClick={() => navigate(`/offline?tariff=${tr.id}`)}
                    className={`mt-6 w-full font-semibold ${tr.popular ? "bg-ev-gold text-white hover:bg-ev-gold600" : "bg-white/10 text-white hover:bg-ev-gold hover:text-white"}`}
                  >
                    {t("offline.select")} <ArrowRight className="ml-1.5 h-4 w-4" />
                  </Button>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* BAND STRIP */}
      <section className="relative py-16 bg-ev-navy800">
        <div className="ev-container px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center mb-10">
            <h2 className="font-display text-2xl sm:text-3xl text-white">{t("bands.heading")}</h2>
          </Reveal>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {bands.map((b, i) => (
              <Reveal key={b.name} delay={i * 80}>
                <div className="h-full rounded-2xl border border-white/10 bg-ev-navy900/60 p-5 transition-transform duration-300 hover:-translate-y-1">
                  <span className={`grid place-items-center h-11 w-11 rounded-xl bg-white/5 ${b.color}`}><b.icon className="h-5 w-5" /></span>
                  <h3 className="mt-4 font-display text-lg text-white">{b.name}</h3>
                  <p className="mt-1 text-xs text-white/55">{b.dur}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* WHY EVEREST */}
      <section className="relative py-20 sm:py-24 bg-ev-navy900">
        <div className="ev-container px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-semibold uppercase tracking-wider text-ev-gold">{t("why.sub")}</span>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl text-white">{t("why.heading")}</h2>
          </Reveal>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {why.map((w, i) => (
              <Reveal key={w.t} delay={i * 80}>
                <div className="h-full rounded-2xl border border-white/10 bg-ev-navy800/70 p-6 transition-transform duration-300 hover:-translate-y-1">
                  <span className="grid place-items-center h-12 w-12 rounded-2xl bg-ev-gold/15 text-ev-gold"><w.icon className="h-6 w-6" /></span>
                  <h3 className="mt-5 font-display text-lg text-white">{w.t}</h3>
                  <p className="mt-2 text-sm text-white/60 leading-relaxed">{w.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="relative py-20 bg-ev-navy800">
        <div className="ev-container px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-semibold uppercase tracking-wider text-ev-gold">{t("testi.sub")}</span>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl text-white">{t("testi.heading")}</h2>
          </Reveal>
          <div className="mt-12 grid md:grid-cols-3 gap-5">
            {TESTIMONIALS.map((tm, i) => (
              <Reveal key={tm.name} delay={i * 90}>
                <div className="h-full rounded-2xl border border-white/10 bg-ev-navy900/60 p-6 transition-transform duration-300 hover:-translate-y-1">
                  <Quote className="h-7 w-7 text-ev-gold/40" />
                  <p className="mt-3 text-sm text-white/80 leading-relaxed">“{tm[lang]}”</p>
                  <div className="mt-5 flex items-center gap-3">
                    <span className="grid place-items-center h-11 w-11 rounded-full bg-ev-gold/15 text-ev-gold font-display">{tm.name.charAt(0)}</span>
                    <div>
                      <div className="text-sm font-semibold text-white">{tm.name}</div>
                      <div className="text-xs text-white/50">Band {tm.band} · {tm.loc}</div>
                    </div>
                    <div className="ml-auto flex gap-0.5">
                      {Array.from({ length: tm.rating }).map((_, k) => <Star key={k} className="h-3.5 w-3.5 text-ev-gold fill-ev-gold" />)}
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA BAND */}
      <section className="relative overflow-hidden bg-ev-navy900">
        <MountainScene variant="page" className="py-20">
          <div className="ev-container px-4 sm:px-6 lg:px-8 text-center">
            <Reveal>
              <h2 className="font-display text-3xl sm:text-5xl text-white">{t("ctaBand.title")}</h2>
              <p className="mt-4 max-w-xl mx-auto text-white/70">{t("ctaBand.sub")}</p>
              <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
                <Button data-testid="cta-offline-button" onClick={() => navigate("/offline")} className="h-12 px-6 bg-ev-gold text-white hover:bg-ev-gold600 font-semibold">{t("ctaBand.btn1")}</Button>
                <Button data-testid="cta-online-button" onClick={() => navigate("/online")} variant="outline" className="h-12 px-6 border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white font-semibold">{t("ctaBand.btn2")}</Button>
              </div>
            </Reveal>
          </div>
        </MountainScene>
      </section>

      <Footer />
    </div>
  );
}
