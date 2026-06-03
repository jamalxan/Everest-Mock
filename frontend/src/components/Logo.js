import React from "react";
import { Mountain } from "lucide-react";
import { cn } from "@/lib/utils";

export const Logo = ({ className = "", onDark = true, compact = false }) => {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span className="relative grid place-items-center h-9 w-9 rounded-xl bg-ev-gold text-ev-navy900 shadow-ev-1">
        <Mountain className="h-5 w-5" strokeWidth={2.5} />
      </span>
      {!compact && (
        <span className="leading-none">
          <span className={cn("block font-display text-base tracking-tight", onDark ? "text-white" : "text-ev-navy900")}>EVEREST</span>
          <span className="block text-[10px] font-semibold tracking-[0.28em] text-ev-gold">MOCK</span>
        </span>
      )}
    </div>
  );
};
