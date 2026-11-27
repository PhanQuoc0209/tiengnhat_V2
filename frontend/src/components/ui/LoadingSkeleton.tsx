"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

export function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-none bg-[var(--line-2)]/40 transition-colors",
        className
      )}
      {...props}
    />
  );
}

export const LoadingSkeleton = Skeleton;

export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "p-5 rounded-none bg-[var(--surface)] border border-[var(--line)] shadow-2xs space-y-4",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-20 rounded-none" />
        <Skeleton className="h-6 w-14 rounded-none" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-6 w-3/4 rounded-none" />
        <Skeleton className="h-4 w-full rounded-none" />
        <Skeleton className="h-4 w-5/6 rounded-none" />
      </div>
      <div className="pt-2 border-t border-[var(--line)] flex items-center justify-between">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-8 w-24 rounded-none" />
      </div>
    </div>
  );
}

export function KanjiCardSkeleton() {
  return (
    <div className="p-4 rounded-none bg-[var(--surface)] border border-[var(--line)] shadow-2xs flex flex-col items-center text-center space-y-3">
      <div className="flex items-center justify-between w-full">
        <Skeleton className="h-4 w-10 rounded-none" />
        <Skeleton className="h-4 w-12 rounded-none" />
      </div>
      <Skeleton className="w-16 h-16 rounded-none" />
      <Skeleton className="h-5 w-20 rounded-none" />
      <Skeleton className="h-3 w-28 rounded-none" />
      <div className="w-full pt-2 border-t border-[var(--line)] flex justify-between">
        <Skeleton className="h-3 w-12 rounded-none" />
        <Skeleton className="h-3 w-12 rounded-none" />
      </div>
    </div>
  );
}

export function TableRowSkeleton({ columns = 5 }: { columns?: number }) {
  return (
    <tr className="border-b border-[var(--line)]/60 animate-pulse">
      {Array.from({ length: columns }).map((_, idx) => (
        <td key={idx} className="p-4">
          <Skeleton
            className={cn("h-4 rounded-none", idx === 0 ? "w-12" : idx === 1 ? "w-36" : "w-24")}
          />
        </td>
      ))}
    </tr>
  );
}
