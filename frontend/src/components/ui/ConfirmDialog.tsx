"use client";

import React, { useEffect } from "react";
import { AlertTriangle, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title?: string;
  description: string;
  itemName?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "gold" | "primary";
  isLoading?: boolean;
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = "Xác nhận thao tác",
  description,
  itemName,
  confirmLabel = "Xác nhận",
  cancelLabel = "Hủy bỏ",
  variant = "danger",
  isLoading = false,
}: ConfirmDialogProps) {
  // Handle ESC key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && isOpen && !isLoading) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isLoading, onClose]);

  if (!isOpen) return null;

  const variantStyles = {
    danger: {
      iconBg: "bg-rose-50 text-rose-600 border-rose-200",
      button:
        "bg-rose-600 hover:bg-rose-700 text-white shadow-xs focus:ring-rose-500",
      icon: <Trash2 className="w-6 h-6 stroke-[1.75]" />,
    },
    gold: {
      iconBg: "bg-[#B99B62]/10 text-[#725B30] border-[#B99B62]/30",
      button:
        "bg-[#B99B62] hover:bg-[#A5874E] text-white shadow-xs focus:ring-[#B99B62]",
      icon: <AlertTriangle className="w-6 h-6 stroke-[1.75]" />,
    },
    primary: {
      iconBg: "bg-sky-50 text-sky-600 border-sky-200",
      button:
        "bg-sky-600 hover:bg-sky-700 text-white shadow-xs focus:ring-sky-500",
      icon: <AlertTriangle className="w-6 h-6 stroke-[1.75]" />,
    },
  };

  const style = variantStyles[variant];

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-desc"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200"
    >
      {/* Backdrop with blur */}
      <div
        onClick={!isLoading ? onClose : undefined}
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
      />

      {/* Dialog Card */}
      <div className="relative w-full max-w-md rounded-3xl bg-white border border-[#EADBCA] p-6 sm:p-7 shadow-2xl z-10 space-y-5 animate-in zoom-in-95 duration-200">
        <button
          type="button"
          onClick={onClose}
          disabled={isLoading}
          aria-label="Đóng hộp thoại"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-[#666C73] hover:text-[#34383D] hover:bg-[#F6F2E9] transition-colors disabled:opacity-50"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-4">
          <div
            className={cn(
              "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border",
              style.iconBg
            )}
          >
            {style.icon}
          </div>

          <div className="space-y-1.5 pt-0.5">
            <h3
              id="confirm-dialog-title"
              className="text-lg font-bold font-serif text-[#34383D]"
            >
              {title}
            </h3>
            <p
              id="confirm-dialog-desc"
              className="text-xs sm:text-sm text-[#666C73] leading-relaxed"
            >
              {description}
            </p>
            {itemName && (
              <div className="mt-2 p-2.5 rounded-xl bg-[#FCFAF6] border border-[#EADBCA] text-xs font-semibold text-[#725B30] truncate">
                {itemName}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E2E3E4]">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#666C73] hover:text-[#34383D] hover:bg-[#F6F2E9] transition-colors border border-[#E2E3E4] disabled:opacity-50 cursor-pointer"
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={cn(
              "inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all disabled:opacity-50 cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-offset-2",
              style.button
            )}
          >
            {isLoading && (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            )}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
