import React from "react";
import { useI18n } from "@/i18n/i18n";
import { cn } from "@/lib/utils";

export const LanguageToggle = ({ className = "", dark = true }) => {
  const { lang, setLang, langs } = useI18n();
  return (
    <div
      data-testid="language-toggle"
      className={cn(
        "inline-flex items-center rounded-full p-1 border",
        dark ? "border-white/15 bg-white/5" : "border-ev-navy900/10 bg-ev-navy900/5",
        className
      )}
      role="group"
      aria-label="Language"
    >
      {langs.map((l) => {
        const active = lang === l.code;
        return (
          <button
            key={l.code}
            type="button"
            data-testid={`language-option-${l.code}`}
            aria-pressed={active}
            aria-label={l.code}
            onClick={() => setLang(l.code)}
            className={cn(
              "px-2.5 py-1 text-xs font-semibold rounded-full transition-colors duration-200",
              active
                ? "bg-ev-gold text-ev-navy900 shadow-sm"
                : dark ? "text-white/70 hover:text-white" : "text-ev-navy900/60 hover:text-ev-navy900"
            )}
          >
            {l.label}
          </button>
        );
      })}
    </div>
  );
};
