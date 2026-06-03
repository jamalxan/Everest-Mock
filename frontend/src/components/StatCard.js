import React from "react";
import { cn } from "@/lib/utils";

export const StatCard = ({ icon: Icon, label, value, accent = "text-ev-gold", sub, testId, light = false }) => {
  return (
    <div
      data-testid={testId}
      className={cn(
        "rounded-[20px] p-5 border transition-[transform,box-shadow] duration-300 hover:-translate-y-1",
        light ? "bg-white border-ev-ice200 hover:shadow-ev-hover" : "bg-ev-navy800/70 border-white/10 hover:shadow-ev-hover"
      )}
    >
      <div className="flex items-center justify-between">
        <span className={cn("grid place-items-center h-10 w-10 rounded-xl", light ? "bg-ev-ice100" : "bg-white/5", accent)}>
          {Icon && <Icon className="h-5 w-5" />}
        </span>
        {sub && <span className="text-xs font-semibold text-ev-emerald">{sub}</span>}
      </div>
      <div className={cn("mt-4 font-display text-3xl", light ? "text-ev-navy900" : "text-white")}>{value}</div>
      <div className={cn("text-xs mt-1", light ? "text-ev-slate" : "text-white/55")}>{label}</div>
    </div>
  );
};
