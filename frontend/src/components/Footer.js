import React from "react";
import { Link } from "react-router-dom";
import { Send, Globe, Mail } from "lucide-react";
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
            <h4 className="font-display text-sm text-white mb-4">{t("footer.brand")}</h4>
            <ul className="space-y-2.5 text-sm text-white/60">
              <li>{t("footer.f1")}</li>
              <li>{t("footer.f2")}</li>
              <li>{t("footer.f3")}</li>
              <li>{t("footer.f4")}</li>
            </ul>
          </div>
          <div>
            <h4 className="font-display text-sm text-white mb-4">{t("footer.contact")}</h4>
            <ul className="space-y-3 text-sm text-white/70">
              <li>
                <a href={CONTACT.websiteHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 hover:text-ev-gold transition-colors">
                  <Globe className="h-4 w-4 text-ev-gold shrink-0" /> {CONTACT.website}
                </a>
              </li>
              <li>
                <a href={CONTACT.telegramHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 hover:text-ev-gold transition-colors">
                  <Send className="h-4 w-4 text-ev-gold shrink-0" /> {CONTACT.telegram}
                </a>
              </li>
              <li>
                <a href={CONTACT.emailHref} className="flex items-center gap-2.5 hover:text-ev-gold transition-colors">
                  <Mail className="h-4 w-4 text-ev-gold shrink-0" /> {CONTACT.email}
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/45">
          <span>© {new Date().getFullYear()} VOCABLY MOCK. {t("footer.rights")}</span>
          <a href={CONTACT.websiteHref} target="_blank" rel="noopener noreferrer" className="font-semibold tracking-wide hover:text-ev-gold transition-colors">vocably.uz ↗</a>
        </div>
      </div>
    </footer>
  );
};
