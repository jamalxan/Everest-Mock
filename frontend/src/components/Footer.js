import React from "react";
import { Link } from "react-router-dom";
import { Phone, Send, MapPin } from "lucide-react";
import { Logo } from "@/components/Logo";
import { useI18n } from "@/i18n/i18n";
import { CONTACT } from "@/data/demo";

export const Footer = () => {
  const { t } = useI18n();
  return (
    <footer className="relative bg-ev-navy900 border-t border-white/10">
      <div className="absolute inset-0 ev-aurora opacity-30 pointer-events-none" aria-hidden="true" />
      <div className="relative ev-container px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo />
            <p className="mt-4 text-sm text-white/60 leading-relaxed max-w-xs">{t("footer.desc")}</p>
          </div>
          <div>
            <h4 className="font-display text-sm text-white mb-4">{t("footer.platform")}</h4>
            <ul className="space-y-2.5 text-sm text-white/60">
              <li><Link to="/offline" className="hover:text-ev-gold transition-colors">{t("nav.register")}</Link></li>
              <li><Link to="/online" className="hover:text-ev-gold transition-colors">{t("nav.online")}</Link></li>
              <li><Link to="/dashboard" className="hover:text-ev-gold transition-colors">{t("nav.dashboard")}</Link></li>
              <li><Link to="/result" className="hover:text-ev-gold transition-colors">{t("nav.sample")}</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-display text-sm text-white mb-4">{t("footer.everest")}</h4>
            <ul className="space-y-2.5 text-sm text-white/60">
              <li>11x IELTS 9.0</li>
              <li>{t("hero.badge3")}</li>
              <li>24 000+ {t("hero.stat1")}</li>
              <li>25+ {t("hero.stat3")}</li>
            </ul>
          </div>
          <div>
            <h4 className="font-display text-sm text-white mb-4">{t("footer.contact")}</h4>
            <ul className="space-y-3 text-sm text-white/70">
              <li>
                <a href={CONTACT.phoneHref} className="flex items-center gap-2.5 hover:text-ev-gold transition-colors">
                  <Phone className="h-4 w-4 text-ev-gold shrink-0" /> {CONTACT.phone}
                </a>
              </li>
              <li>
                <a href={CONTACT.telegram1Href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 hover:text-ev-gold transition-colors">
                  <Send className="h-4 w-4 text-ev-gold shrink-0" /> {CONTACT.telegram1}
                </a>
              </li>
              <li>
                <a href={CONTACT.telegram2Href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 hover:text-ev-gold transition-colors">
                  <Send className="h-4 w-4 text-ev-gold shrink-0" /> {CONTACT.telegram2}
                </a>
              </li>
              <li>
                <a href={CONTACT.mapHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 hover:text-ev-gold transition-colors">
                  <MapPin className="h-4 w-4 text-ev-gold shrink-0" /> {t("footer.addresses")}
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/45">
          <span>© {new Date().getFullYear()} EVEREST MOCK. {t("footer.rights")}</span>
          <span className="font-semibold tracking-wide">Climb to your peak — ↑</span>
        </div>
      </div>
    </footer>
  );
};
