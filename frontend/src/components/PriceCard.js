import React from "react";
import { Check, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/i18n";
import { formatSoum } from "@/data/demo";
import { cn } from "@/lib/utils";

export const PriceCard = ({
  name, desc, price, sub, features = [], popular = false, free = false,
  ctaLabel, onSelect, selected = false, theme = "dark", testId,
}) => {
  const { t } = useI18n();
  const isLight = theme === "light";
  return (
    <div
      data-testid={testId}
      className={cn(
        "relative flex flex-col rounded-[22px] p-6 border transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1.5",
        isLight
          ? "bg-white border-ev-ice200 text-ev-navy900 hover:shadow-ev-hover"
          : "bg-ev-navy800/80 border-white/10 text-white hover:shadow-ev-hover",
        popular && "ring-2 ring-ev-gold",
        selected && "ring-2 ring-ev-blue"
      )}
    >
      {popular && (
        <span className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full bg-ev-gold px-3 py-1 text-[11px] font-bold text-ev-navy900">
          <Star className="h-3 w-3 fill-ev-navy900" /> {t("common.popular")}
        </span>
      )}
      <div className="flex items-baseline justify-between gap-2">
        <h3 className={cn("font-display text-lg", isLight ? "text-ev-navy900" : "text-white")}>{name}</h3>
      </div>
      {desc && <p className={cn("mt-1 text-sm", isLight ? "text-ev-slate" : "text-white/60")}>{desc}</p>}

      <div className="mt-4 flex items-end gap-1.5">
        {free ? (
          <span className="font-display text-4xl text-ev-emerald">{t("common.free")}</span>
        ) : (
          <>
            <span className={cn("font-display text-4xl", isLight ? "text-ev-navy900" : "text-white")}>{formatSoum(price)}</span>
            <span className={cn("text-sm mb-1", isLight ? "text-ev-slate" : "text-white/55")}>{t("common.soum")}</span>
          </>
        )}
      </div>
      {sub && <div className={cn("text-xs mt-0.5", isLight ? "text-ev-slate" : "text-white/50")}>{sub}</div>}

      {features.length > 0 && (
        <ul className="mt-5 space-y-2.5 flex-1">
          {features.map((f, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm">
              <span className="mt-0.5 grid place-items-center h-4 w-4 shrink-0 rounded-full bg-ev-emerald/15 text-ev-emerald"><Check className="h-3 w-3" /></span>
              <span className={isLight ? "text-ev-navy900/80" : "text-white/75"}>{f}</span>
            </li>
          ))}
        </ul>
      )}

      {ctaLabel && (
        <Button
          data-testid={testId ? `${testId}-cta` : undefined}
          onClick={onSelect}
          className={cn(
            "mt-6 w-full font-semibold",
            popular
              ? "bg-ev-gold text-ev-navy900 hover:bg-ev-gold600"
              : isLight
                ? "bg-ev-navy800 text-white hover:bg-ev-navy700"
                : "bg-white/10 text-white hover:bg-white/20"
          )}
        >
          {ctaLabel}
        </Button>
      )}
    </div>
  );
};
