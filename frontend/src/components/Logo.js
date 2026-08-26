import React from "react";
import { cn } from "@/lib/utils";

export const Logo = ({ className = "", onDark = true, compact = false }) => {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span className="relative grid place-items-center h-10 w-10 rounded-full bg-white shadow-ev-1 ring-1 ring-black/5 overflow-hidden shrink-0">
        <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
          <circle cx="20" cy="20" r="20" fill="#E8202A" />
          <path d="M11 12l9 17 9-17" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      </span>
      {!compact && (
        <span className="leading-none">
          <span className={cn("block font-display text-base tracking-tight", onDark ? "text-white" : "text-ev-navy900")}>VOCABLY</span>
          <span className="block text-[10px] font-semibold tracking-[0.3em] text-ev-gold mt-0.5">MOCK</span>
        </span>
      )}
    </div>
  );
};
