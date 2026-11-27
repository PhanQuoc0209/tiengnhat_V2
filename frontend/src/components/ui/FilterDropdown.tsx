"use client";

import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check, Filter } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FilterOption<T = string> {
  value: T;
  label: string;
  badge?: string;
  icon?: React.ReactNode;
}

export interface FilterDropdownProps<T = string> {
  options: FilterOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label?: string;
  icon?: React.ReactNode;
  className?: string;
  sizeVariant?: "sm" | "md";
}

export function FilterDropdown<T = string>({
  options,
  value,
  onChange,
  label,
  icon,
  className,
  sizeVariant = "md",
}: FilterDropdownProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value) || options[0];

  // Close on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setIsOpen(false);
    } else if (e.key === "ArrowDown" || e.key === "Enter") {
      if (!isOpen) setIsOpen(true);
    }
  };

  const sizeClasses = {
    sm: "py-1.5 px-3 text-xs",
    md: "py-2 px-3.5 text-xs sm:text-sm",
  };

  return (
    <div
      ref={containerRef}
      className={cn("relative inline-block text-left", className)}
      onKeyDown={handleKeyDown}
    >
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "inline-flex items-center justify-between gap-2 rounded-xl bg-white border border-[#EADBCA] text-[#34383D] font-medium shadow-2xs transition-all cursor-pointer",
          "hover:border-[#B99B62] hover:bg-[#FCFAF6] focus:outline-hidden focus:ring-2 focus:ring-[#B99B62]/20 focus:border-[#B99B62]",
          sizeClasses[sizeVariant]
        )}
      >
        <span className="flex items-center gap-1.5 truncate">
          {icon || <Filter className="w-3.5 h-3.5 text-[#B99B62] shrink-0" />}
          {label && <span className="text-[#666C73]">{label}:</span>}
          <span className="font-semibold text-[#725B30]">
            {selectedOption?.label}
          </span>
        </span>
        <ChevronDown
          className={cn(
            "w-3.5 h-3.5 text-[#666C73] transition-transform duration-200 shrink-0",
            isOpen && "rotate-180 text-[#B99B62]"
          )}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          tabIndex={-1}
          className="absolute z-50 mt-1.5 min-w-[160px] w-full rounded-2xl bg-[#FCFAF6] border border-[#EADBCA] p-1.5 shadow-lg backdrop-blur-md animate-in fade-in-50 zoom-in-95 space-y-0.5"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={String(opt.value)}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                className={cn(
                  "w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all text-left cursor-pointer",
                  isSelected
                    ? "bg-[#B99B62] text-white shadow-2xs font-semibold"
                    : "text-[#34383D] hover:bg-[#F6F2E9] hover:text-[#725B30]"
                )}
              >
                <div className="flex items-center gap-2 truncate">
                  {opt.icon && <span className="shrink-0">{opt.icon}</span>}
                  <span className="truncate">{opt.label}</span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {opt.badge && (
                    <span
                      className={cn(
                        "text-[10px] px-1.5 py-0.5 rounded font-bold",
                        isSelected
                          ? "bg-white/20 text-white"
                          : "bg-[#D8C7A8]/30 text-[#725B30]"
                      )}
                    >
                      {opt.badge}
                    </span>
                  )}
                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/**
 * Common JLPT Level Filter Dropdown
 */
export function JLPTLevelFilter({
  value,
  onChange,
  includeAll = true,
  className,
}: {
  value: string;
  onChange: (val: string) => void;
  includeAll?: boolean;
  className?: string;
}) {
  const options: FilterOption<string>[] = [
    ...(includeAll ? [{ value: "ALL", label: "Tất cả cấp độ" }] : []),
    { value: "N5", label: "JLPT N5 (Sơ cấp 1)" },
    { value: "N4", label: "JLPT N4 (Sơ cấp 2)" },
    { value: "N3", label: "JLPT N3 (Trung cấp)" },
    { value: "N2", label: "JLPT N2 (Thượng cấp)" },
  ];

  return (
    <FilterDropdown
      label="Cấp độ"
      options={options}
      value={value}
      onChange={onChange}
      className={className}
    />
  );
}
