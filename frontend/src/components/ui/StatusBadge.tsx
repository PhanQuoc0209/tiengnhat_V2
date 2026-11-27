"use client";

import React from "react";
import { cn } from "@/lib/utils";

export type StatusVariant =
  | "gold"
  | "green"
  | "amber"
  | "red"
  | "neutral"
  | "blue"
  | "purple";

export type StatusSize = "sm" | "md" | "lg";

export interface StatusBadgeProps {
  label: string;
  variant?: StatusVariant;
  size?: StatusSize;
  pulse?: boolean;
  icon?: React.ReactNode;
  className?: string;
}

const variantStyles: Record<StatusVariant, { badge: string; dot: string }> = {
  gold: {
    badge: "bg-[#B99B62]/10 text-[#725B30] border-[#B99B62]/30",
    dot: "bg-[#B99B62]",
  },
  green: {
    badge: "bg-emerald-50 text-emerald-800 border-emerald-200",
    dot: "bg-emerald-500",
  },
  amber: {
    badge: "bg-amber-50 text-amber-800 border-amber-200",
    dot: "bg-amber-500",
  },
  red: {
    badge: "bg-rose-50 text-rose-800 border-rose-200",
    dot: "bg-rose-500",
  },
  neutral: {
    badge: "bg-[#FCFAF6] text-[#666C73] border-[#EADBCA]",
    dot: "bg-[#666C73]",
  },
  blue: {
    badge: "bg-sky-50 text-sky-800 border-sky-200",
    dot: "bg-sky-500",
  },
  purple: {
    badge: "bg-purple-50 text-purple-800 border-purple-200",
    dot: "bg-purple-500",
  },
};

const sizeStyles: Record<StatusSize, string> = {
  sm: "px-2 py-0.5 text-[10px]",
  md: "px-2.5 py-1 text-xs",
  lg: "px-3.5 py-1.5 text-sm",
};

export function StatusBadge({
  label,
  variant = "gold",
  size = "md",
  pulse = false,
  icon,
  className,
}: StatusBadgeProps) {
  const styles = variantStyles[variant];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-semibold rounded-none border transition-colors select-none",
        styles.badge,
        sizeStyles[size],
        className
      )}
    >
      {pulse && (
        <span className="relative flex h-2 w-2 shrink-0">
          <span
            className={cn(
              "animate-ping absolute inline-flex h-full w-full rounded-full opacity-75",
              styles.dot
            )}
          />
          <span
            className={cn(
              "relative inline-flex rounded-full h-2 w-2",
              styles.dot
            )}
          />
        </span>
      )}
      {!pulse && icon && <span className="shrink-0">{icon}</span>}
      <span className="truncate">{label}</span>
    </span>
  );
}

/**
 * Pre-configured status helper for common domain entities
 */
export function JLPTBadge({
  level,
  size = "sm",
  className,
}: {
  level: "N5" | "N4" | "N3" | "N2" | "N1" | "BOTHU" | string;
  size?: StatusSize;
  className?: string;
}) {
  const label = level === "BOTHU" ? "Bộ Thủ" : `JLPT ${level}`;
  return (
    <StatusBadge
      label={label}
      variant="gold"
      size={size}
      className={cn("font-bold tracking-wide", className)}
    />
  );
}

export function LearningStateBadge({
  state,
  size = "sm",
}: {
  state: "UNLEARNED" | "LEARNING" | "MASTERED" | "REVIEW_NEEDED" | string;
  size?: StatusSize;
}) {
  switch (state) {
    case "MASTERED":
      return <StatusBadge label="Đã thuộc" variant="green" size={size} />;
    case "LEARNING":
      return <StatusBadge label="Đang học" variant="amber" size={size} pulse />;
    case "REVIEW_NEEDED":
      return <StatusBadge label="Cần ôn tập" variant="purple" size={size} />;
    case "UNLEARNED":
    default:
      return <StatusBadge label="Chưa học" variant="neutral" size={size} />;
  }
}

export function EnrollmentStatusBadge({
  status,
  size = "sm",
}: {
  status: "PENDING" | "APPROVED" | "REJECTED" | string;
  size?: StatusSize;
}) {
  switch (status) {
    case "APPROVED":
      return <StatusBadge label="Đã duyệt" variant="green" size={size} />;
    case "REJECTED":
      return <StatusBadge label="Từ chối" variant="red" size={size} />;
    case "PENDING":
    default:
      return (
        <StatusBadge
          label="Chờ duyệt"
          variant="amber"
          size={size}
          pulse
        />
      );
  }
}

export function RoleBadge({
  role,
  size = "md",
}: {
  role: "TEACHER" | "STUDENT" | string;
  size?: StatusSize;
}) {
  if (role === "TEACHER") {
    return (
      <StatusBadge
        label="Thầy Hậu Huỳnh (Sensei)"
        variant="gold"
        size={size}
        className="font-bold border-[#B99B62]/50 bg-[#FCFAF6] shadow-2xs"
      />
    );
  }
  return (
    <StatusBadge
      label="Học viên"
      variant="neutral"
      size={size}
      className="font-semibold"
    />
  );
}
