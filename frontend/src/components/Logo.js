import React from "react";
import { cn } from "@/lib/utils";
import logo from "@/assets/everest-logo.png";

export const Logo = ({ className = "", onDark = true, compact = false }) => {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span className="relative grid place-items-center h-10 w-10 rounded-full bg-white shadow-ev-1 ring-1 ring-black/5 overflow-hidden shrink-0">
        <img src={logo} alt="EVEREST" className="h-9 w-9 object-contain" />
      </span>
      {!compact && (
        <span className="leading-none">
          <span className={cn("block font-display text-base tracking-tight", onDark ? "text-white" : "text-ev-navy900")}>EVEREST</span>
          <span className="block text-[10px] font-semibold tracking-[0.3em] text-ev-gold mt-0.5">MOCK</span>
        </span>
      )}
    </div>
  );
};
