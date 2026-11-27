"use client";

import React, { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SearchInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  value: string;
  onChange: (value: string) => void;
  onDebounce?: (value: string) => void;
  debounceMs?: number;
  placeholder?: string;
  className?: string;
  sizeVariant?: "sm" | "md" | "lg";
}

export function SearchInput({
  value,
  onChange,
  onDebounce,
  debounceMs = 300,
  placeholder = "Tìm kiếm...",
  className,
  sizeVariant = "md",
  disabled = false,
  ...props
}: SearchInputProps) {
  const [localValue, setLocalValue] = useState(value);
  const [prevValue, setPrevValue] = useState(value);

  // Sync internal state with external value during render
  if (value !== prevValue) {
    setPrevValue(value);
    setLocalValue(value);
  }

  // Debounced callback
  useEffect(() => {
    if (!onDebounce) return;
    const timer = setTimeout(() => {
      onDebounce(localValue);
    }, debounceMs);
    return () => clearTimeout(timer);
  }, [localValue, onDebounce, debounceMs]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVal = e.target.value;
    setLocalValue(newVal);
    onChange(newVal);
  };

  const handleClear = () => {
    setLocalValue("");
    onChange("");
    if (onDebounce) onDebounce("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      handleClear();
    }
  };

  const sizeClasses = {
    sm: "py-1.5 pl-8 pr-7 text-xs",
    md: "py-2 pl-9 pr-8 text-xs sm:text-sm",
    lg: "py-2.5 pl-10 pr-9 text-sm",
  };

  const iconSizes = {
    sm: "w-3.5 h-3.5 left-2.5",
    md: "w-4 h-4 left-3",
    lg: "w-4 h-4 left-3.5",
  };

  return (
    <div className={cn("relative flex items-center w-full", className)}>
      <Search
        className={cn(
          "absolute text-[#B99B62] pointer-events-none transition-colors",
          iconSizes[sizeVariant],
          disabled && "text-[#666C73]/40"
        )}
      />

      <input
        type="text"
        role="searchbox"
        aria-label={placeholder}
        value={localValue}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        placeholder={placeholder}
        className={cn(
          "w-full rounded-xl bg-white border border-[#EADBCA] text-[#34383D] placeholder-[#666C73]/60",
          "transition-all duration-200 outline-hidden shadow-2xs",
          "focus:border-[#B99B62] focus:ring-2 focus:ring-[#B99B62]/20 focus:bg-[#FCFAF6]",
          "hover:border-[#D8C7A8]",
          "disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-slate-50",
          sizeClasses[sizeVariant]
        )}
        {...props}
      />

      {localValue && !disabled && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Xóa nội dung tìm kiếm"
          className="absolute right-2.5 p-1 rounded-md text-[#666C73] hover:text-[#34383D] hover:bg-[#F6F2E9] transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
