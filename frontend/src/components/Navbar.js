import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import { LanguageToggle } from "@/components/LanguageToggle";
import { useI18n } from "@/i18n/i18n";
import { cn } from "@/lib/utils";

export const Navbar = () => {
  const { t } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { to: "/", label: t("nav.home") },
    { to: "/#exam-types", label: t("nav.examTypes") },
    { to: "/offline", label: t("nav.prices") },
    { to: "/online", label: t("nav.online") },
    { to: "/result", label: t("nav.sample") },
  ];

  const go = (to) => {
    if (to.startsWith("/#")) {
      const id = to.slice(2);
      if (location.pathname !== "/") {
        navigate("/");
        setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 120);
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      navigate(to);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-[background-color,backdrop-filter,border-color,box-shadow] duration-300 border-b",
        scrolled
          ? "bg-[rgba(6,16,31,0.72)] backdrop-blur-xl border-white/10 shadow-ev-1"
          : "bg-transparent border-transparent"
      )}
    >
      <nav className="ev-container px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <button onClick={() => go("/")} data-testid="navbar-logo" className="shrink-0" aria-label="EVEREST MOCK home">
            <Logo />
          </button>

          <div className="hidden lg:flex items-center gap-1">
            {links.map((l) => (
              <button
                key={l.label}
                onClick={() => go(l.to)}
                data-testid={`navbar-link-${l.label}`}
                className="px-3 py-2 text-sm font-medium text-white/75 hover:text-white rounded-lg hover:bg-white/5 transition-colors duration-200"
              >
                {l.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <LanguageToggle className="hidden sm:inline-flex" />
            <Button
              data-testid="navbar-login-button"
              variant="ghost"
              onClick={() => go("/auth")}
              className="hidden md:inline-flex text-white hover:bg-white/10 hover:text-white"
            >
              {t("nav.login")}
            </Button>
            <Button
              data-testid="navbar-register-button"
              onClick={() => go("/offline")}
              className="hidden sm:inline-flex bg-ev-gold text-ev-navy900 hover:bg-ev-gold600 font-semibold"
            >
              {t("nav.register")}
            </Button>

            {/* Mobile */}
            <Sheet>
              <SheetTrigger asChild>
                <Button data-testid="navbar-mobile-trigger" variant="ghost" size="icon" className="lg:hidden text-white hover:bg-white/10">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="bg-ev-navy800 border-white/10 text-white w-[300px]">
                <div className="mt-6 flex flex-col gap-1">
                  <div className="mb-4"><Logo /></div>
                  {links.map((l) => (
                    <SheetClose asChild key={l.label}>
                      <button
                        onClick={() => go(l.to)}
                        data-testid={`navbar-mobile-link-${l.label}`}
                        className="text-left px-3 py-3 text-base font-medium text-white/80 hover:text-white rounded-lg hover:bg-white/5"
                      >
                        {l.label}
                      </button>
                    </SheetClose>
                  ))}
                  <div className="my-3"><LanguageToggle /></div>
                  <SheetClose asChild>
                    <Button onClick={() => go("/auth")} variant="outline" className="w-full border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white">{t("nav.login")}</Button>
                  </SheetClose>
                  <SheetClose asChild>
                    <Button onClick={() => go("/offline")} className="w-full mt-2 bg-ev-gold text-ev-navy900 hover:bg-ev-gold600 font-semibold">{t("nav.register")}</Button>
                  </SheetClose>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </nav>
    </header>
  );
};
