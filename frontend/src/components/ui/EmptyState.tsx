"use client";

import React from "react";
import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  compact?: boolean;
  className?: string;
}

export function EmptyState({
  title = "Chưa có dữ liệu",
  description = "Hiện tại chưa có nội dung nào trong danh mục này.",
  icon,
  action,
  compact = false,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "w-full flex flex-col items-center justify-center text-center rounded-none border border-dashed border-[var(--line)] bg-[var(--surface-2)]/60 transition-all",
        compact ? "py-8 px-4 space-y-3" : "py-16 px-6 space-y-4",
        className
      )}
    >
      <div className="relative flex items-center justify-center">
        <div className="w-14 h-14 rounded-none bg-[var(--surface)] border border-[var(--line)] shadow-2xs flex items-center justify-center text-[var(--ai)]">
          {icon || <BookOpen className="w-7 h-7 stroke-[1.5]" />}
        </div>
        <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-none bg-[var(--ai)]/20 border-2 border-[var(--surface)]" />
      </div>

      <div className="max-w-md space-y-1.5">
        <h3 className="text-base sm:text-lg font-bold font-serif text-[var(--ink)]">
          {title}
        </h3>
        <p className="text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed">
          {description}
        </p>
      </div>

      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
