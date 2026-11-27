"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { RoleBadge } from "./StatusBadge";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  tag?: string;
  icon?: React.ReactNode;
  breadcrumbs?: BreadcrumbItem[];
  role?: "TEACHER" | "STUDENT";
  actions?: React.ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  subtitle,
  tag,
  icon,
  breadcrumbs,
  role,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "p-6 sm:p-7 rounded-none bg-[var(--surface)] border border-[var(--line)] shadow-2xs space-y-4",
        className
      )}
    >
      {/* Top Bar: Breadcrumbs & Role Badge */}
      {(breadcrumbs || role) && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          {breadcrumbs && breadcrumbs.length > 0 ? (
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-[var(--ink-2)] flex-wrap"
            >
              <Link
                href="/"
                className="hover:text-[var(--ai)] transition-colors flex items-center gap-1"
                title="Trang chủ"
              >
                <Home className="w-3.5 h-3.5" />
              </Link>

              {breadcrumbs.map((crumb, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <React.Fragment key={crumb.label}>
                    <ChevronRight className="w-3.5 h-3.5 text-[var(--line-2)] shrink-0" />
                    {crumb.href && !isLast ? (
                      <Link
                        href={crumb.href}
                        className="hover:text-[var(--ai)] transition-colors"
                      >
                        {crumb.label}
                      </Link>
                    ) : (
                      <span className="font-semibold text-[var(--ink)] truncate">
                        {crumb.label}
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          ) : (
            <div />
          )}

          {role && (
            <div className="shrink-0">
              <RoleBadge role={role} size="sm" />
            </div>
          )}
        </div>
      )}

      {/* Main Title & Action Area */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-1">
        <div className="space-y-1.5 max-w-3xl">
          {tag && (
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[var(--ai)] uppercase tracking-wider">
              {icon && <span className="shrink-0">{icon}</span>}
              <span>{tag}</span>
            </div>
          )}

          <h1 className="text-2xl sm:text-3xl font-extrabold font-serif text-[var(--ink)] tracking-tight leading-tight">
            {title}
          </h1>

          {subtitle && (
            <p className="text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        {actions && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0 pt-2 lg:pt-0">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}
