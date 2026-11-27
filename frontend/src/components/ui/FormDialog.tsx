"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FormDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit?: (e: React.FormEvent) => void | Promise<void>;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  submitLabel?: string;
  cancelLabel?: string;
  isLoading?: boolean;
  maxWidth?: "sm" | "md" | "lg" | "xl";
  footerActions?: React.ReactNode;
  showFooter?: boolean;
}

export function FormDialog({
  isOpen,
  onClose,
  onSubmit,
  title,
  subtitle,
  children,
  submitLabel = "Lưu thông tin",
  cancelLabel = "Hủy",
  isLoading = false,
  maxWidth = "lg",
  footerActions,
  showFooter = true,
}: FormDialogProps) {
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

  const maxWidthClasses = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (onSubmit) {
      await onSubmit(e);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="form-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200"
    >
      {/* Backdrop */}
      <div
        onClick={!isLoading ? onClose : undefined}
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
      />

      {/* Modal Surface */}
      <div
        className={cn(
          "relative w-full rounded-3xl bg-white border border-[#EADBCA] shadow-2xl z-10 my-auto flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-200",
          maxWidthClasses[maxWidth]
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 sm:p-6 border-b border-[#EADBCA] bg-[#FCFAF6] shrink-0">
          <div>
            <h2
              id="form-dialog-title"
              className="text-lg sm:text-xl font-bold font-serif text-[#34383D]"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-sm text-[#666C73] mt-0.5">
                {subtitle}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            aria-label="Đóng hộp thoại"
            className="p-1.5 rounded-xl text-[#666C73] hover:text-[#34383D] hover:bg-[#F6F2E9] transition-colors disabled:opacity-50 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        {onSubmit ? (
          <form
            onSubmit={handleFormSubmit}
            className="flex flex-col flex-1 overflow-hidden"
          >
            <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4">
              {children}
            </div>

            {/* Footer */}
            {showFooter && (
              <div className="p-4 sm:p-5 border-t border-[#EADBCA] bg-[#FCFAF6] flex items-center justify-end gap-3 shrink-0">
                {footerActions ? (
                  footerActions
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={onClose}
                      disabled={isLoading}
                      className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#666C73] hover:text-[#34383D] hover:bg-[#F6F2E9] transition-colors border border-[#E2E3E4] disabled:opacity-50 cursor-pointer"
                    >
                      {cancelLabel}
                    </button>

                    <button
                      type="submit"
                      disabled={isLoading}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-[#B99B62] hover:bg-[#A5874E] text-white text-xs sm:text-sm font-bold shadow-xs hover:shadow-sm transition-all disabled:opacity-50 cursor-pointer"
                    >
                      {isLoading && (
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      )}
                      <span>{submitLabel}</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </form>
        ) : (
          <>
            <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4">
              {children}
            </div>

            {showFooter && footerActions && (
              <div className="p-4 sm:p-5 border-t border-[#EADBCA] bg-[#FCFAF6] flex items-center justify-end gap-3 shrink-0">
                {footerActions}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
