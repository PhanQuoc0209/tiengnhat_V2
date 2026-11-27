"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface ProgressBarProps {
  value: number; // 0 to 100
  max?: number;
  label?: string;
  showPercent?: boolean;
  size?: "sm" | "md" | "lg";
  variant?: "gold" | "green" | "amber" | "neutral";
  shimmer?: boolean;
  className?: string;
}

const sizeStyles = {
  sm: "h-1.5",
  md: "h-2.5",
  lg: "h-4",
};

const barVariants = {
  gold: "bg-gradient-to-r from-[#D8C7A8] to-[#B99B62]",
  green: "bg-gradient-to-r from-emerald-400 to-emerald-600",
  amber: "bg-gradient-to-r from-amber-300 to-amber-500",
  neutral: "bg-gradient-to-r from-slate-300 to-slate-500",
};

export function ProgressBar({
  value,
  max = 100,
  label,
  showPercent = false,
  size = "md",
  variant = "gold",
  shimmer = true,
  className,
}: ProgressBarProps) {
  const clampedValue = Math.min(Math.max(0, value), max);
  const percent = Math.round((clampedValue / max) * 100);

  return (
    <div className={cn("w-full space-y-1.5", className)}>
      {(label || showPercent) && (
        <div className="flex items-center justify-between text-xs">
          {label && (
            <span className="font-semibold text-[#34383D] truncate">{label}</span>
          )}
          {showPercent && (
            <span className="font-bold text-[#725B30] tabular-nums shrink-0 ml-2">
              {percent}%
            </span>
          )}
        </div>
      )}

      <div
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className={cn(
          "w-full bg-[#EADBCA]/40 rounded-full overflow-hidden p-0.5 border border-[#EADBCA]/60",
          sizeStyles[size]
        )}
      >
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500 ease-out relative overflow-hidden",
            barVariants[variant]
          )}
          style={{ width: `${percent}%` }}
        >
          {shimmer && percent > 0 && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
          )}
        </div>
      </div>
    </div>
  );
}
