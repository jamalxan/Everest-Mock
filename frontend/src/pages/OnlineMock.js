import React from "react";
import { useNavigate } from "react-router-dom";
import { Zap, Bot, Infinity as InfinityIcon, Send, ChevronRight, Laptop } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MountainScene } from "@/components/MountainScene";
import { Reveal } from "@/components/Reveal";
import { PriceCard } from "@/components/PriceCard";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/i18n";
import { ONLINE_PLANS } from "@/data/demo";

export default function OnlineMock() {
  const { t } = useI18n();
  const navigate = useNavigate();

  const adv = [
    { icon: Zap, t: t("online.a1"), d: t("online.a1d") },
    { icon: Bot, t: t("online.a2"), d: t("online.a2d") },
    { icon: InfinityIcon, t: t("online.a3"), d: t("online.a3d") },
    { icon: Send, t: t("online.a4"), d: t("online.a4d") },
  ];

  return (
    <div className="min-h-screen bg-ev-navy900 text-white">
      <Navbar />
      <MountainScene variant="page" className="pt-16">
        <div className="ev-container px-4 sm:px-6 lg:px-8 py-14">
          <div className="text-xs text-white/50">{t("nav.home")} <ChevronRight className="inline h-3 w-3" /> {t("online.breadcrumb")}</div>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl max-w-2xl"><Laptop className="inline h-7 w-7 text-ev-gold mr-2" />{t("online.heroTitle")}</h1>
          <p className="mt-3 text-white/65 max-w-xl">{t("online.heroSub")}</p>
          <div className="mt-7 flex flex-col sm:flex-row gap-3">
            <Button data-testid="online-trial-cta" onClick={() => navigate("/auth")} className="h-12 px-6 bg-ev-gold text-ev-navy900 hover:bg-ev-gold600 font-semibold">{t("online.ctaTrial")}</Button>
            <Button data-testid="online-login-cta" onClick={() => navigate("/auth")} variant="outline" className="h-12 px-6 border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white font-semibold">{t("online.ctaLogin")}</Button>
          </div>
        </div>
      </MountainScene>

      {/* ADVANTAGES */}
      <section className="py-20 bg-ev-navy900">
        <div className="ev-container px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display text-3xl sm:text-4xl text-white">{t("online.advHeading")}</h2>
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {adv.map((a, i) => (
              <Reveal key={a.t} delay={i * 80}>
                <div className="h-full rounded-2xl border border-white/10 bg-ev-navy800/70 p-6 transition-transform duration-300 hover:-translate-y-1">
                  <span className="grid place-items-center h-12 w-12 rounded-2xl bg-ev-emerald/15 text-ev-emerald"><a.icon className="h-6 w-6" /></span>
                  <h3 className="mt-5 font-display text-lg text-white">{a.t}</h3>
                  <p className="mt-2 text-sm text-white/60">{a.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="py-20 bg-ev-navy800">
        <div className="ev-container px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ev-emerald/15 px-3 py-1 text-xs font-semibold text-ev-emerald">{t("online.priceSub")}</span>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl text-white">{t("online.priceHeading")}</h2>
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {ONLINE_PLANS.map((p, i) => (
              <Reveal key={p.id} delay={i * 70} className="h-full">
                <PriceCard
                  testId={`online-plan-${p.id}`}
                  name={t(`online.${p.nameKey}`)}
                  desc={t(`online.${p.descKey}`)}
                  price={p.price}
                  free={p.price === 0}
                  popular={p.popular}
                  theme="dark"
                  ctaLabel={p.price === 0 ? t("online.ctaTrial") : t("common.startTest")}
                  onSelect={() => navigate("/auth")}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
