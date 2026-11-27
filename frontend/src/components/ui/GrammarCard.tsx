"use client";

import React, { useState } from "react";
import { GraduationCap, Bookmark, BookmarkCheck, ChevronDown, Sparkles, Edit, Trash2 } from "lucide-react";
import { JLPTBadge } from "./StatusBadge";
import { cn } from "@/lib/utils";

export interface GrammarExample {
  sentenceJp: string;
  sentenceVi: string;
  furigana?: string;
}

export interface GrammarCardData {
  id: string;
  titlePattern: string;
  meaningVi: string;
  structure: string;
  explanation: string;
  usageRules?: string;
  level?: string;
  examples?: GrammarExample[];
  isBookmarked?: boolean;
}

export interface GrammarCardProps {
  data: GrammarCardData;
  onToggleBookmark?: (id: string, current: boolean) => void;
  onEdit?: (data: GrammarCardData) => void;
  onDelete?: (data: GrammarCardData) => void;
  showActions?: boolean;
  className?: string;
}

export function GrammarCard({
  data,
  onToggleBookmark,
  onEdit,
  onDelete,
  showActions = false,
  className,
}: GrammarCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className={cn(
        "rounded-2xl bg-white border border-[#EADBCA] p-5 sm:p-6 shadow-2xs hover:border-[#B99B62]/80 transition-all duration-200 space-y-4 group",
        className
      )}
    >
      {/* Top Header: Level Badge & Bookmark */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          {data.level && <JLPTBadge level={data.level} size="sm" />}
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#725B30]">
            <GraduationCap className="w-3.5 h-3.5 text-[#B99B62]" />
            <span>Ngữ pháp trọng điểm</span>
          </span>
        </div>

        {onToggleBookmark && (
          <button
            type="button"
            onClick={() => onToggleBookmark(data.id, !!data.isBookmarked)}
            aria-label={data.isBookmarked ? "Bỏ lưu mẫu câu" : "Lưu mẫu câu"}
            className={cn(
              "p-1.5 rounded-lg transition-colors cursor-pointer",
              data.isBookmarked
                ? "text-[#B99B62] bg-[#B99B62]/10"
                : "text-[#666C73] hover:text-[#B99B62] hover:bg-[#F6F2E9]"
            )}
          >
            {data.isBookmarked ? (
              <BookmarkCheck className="w-4 h-4 fill-current" />
            ) : (
              <Bookmark className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      {/* Title & Core Meaning */}
      <div className="space-y-1">
        <h3 className="text-lg sm:text-xl font-bold font-serif text-[#34383D] tracking-tight">
          {data.titlePattern}
        </h3>
        <p className="text-sm font-semibold text-[#725B30]">
          Ý nghĩa: {data.meaningVi}
        </p>
      </div>

      {/* Boxed Structure Formula */}
      <div className="p-3.5 rounded-xl bg-[#FCFAF6] border border-[#EADBCA] space-y-1">
        <span className="text-[10px] uppercase font-bold text-[#666C73] tracking-wider block">
          Công thức cấu trúc
        </span>
        <p className="font-jp text-xs sm:text-sm font-bold text-[#34383D] japanese-char select-all">
          {data.structure}
        </p>
      </div>

      {/* Explanation */}
      <p className="text-xs sm:text-sm text-[#666C73] leading-relaxed">
        {data.explanation}
      </p>

      {/* Examples & Accordion */}
      {data.examples && data.examples.length > 0 && (
        <div className="space-y-2 pt-1 border-t border-[#E2E3E4]/60">
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="w-full flex items-center justify-between text-xs font-semibold text-[#725B30] hover:text-[#B99B62] transition-colors py-1 cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#B99B62]" />
              <span>Ví dụ thực tế ({data.examples.length} câu)</span>
            </span>
            <ChevronDown
              className={cn(
                "w-4 h-4 transition-transform duration-200",
                expanded && "rotate-180 text-[#B99B62]"
              )}
            />
          </button>

          {expanded && (
            <div className="space-y-2 pt-1 animate-in fade-in-50 duration-200">
              {data.examples.map((ex, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-[#FCFAF6] border border-[#EADBCA]/70 space-y-1 text-xs"
                >
                  <p className="font-jp text-xs sm:text-sm text-[#34383D] japanese-char font-medium">
                    {ex.sentenceJp}
                  </p>
                  <p className="text-[#666C73] italic">
                    {ex.sentenceVi}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Teacher Actions Footer */}
      {showActions && (onEdit || onDelete) && (
        <div className="pt-3 border-t border-[#E2E3E4] flex items-center justify-end gap-2">
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(data)}
              className="p-1.5 rounded-lg text-[#666C73] hover:text-[#B99B62] hover:bg-[#F6F2E9] transition-colors"
              title="Sửa ngữ pháp"
            >
              <Edit className="w-4 h-4" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(data)}
              className="p-1.5 rounded-lg text-[#666C73] hover:text-rose-600 hover:bg-rose-50 transition-colors"
              title="Xóa ngữ pháp"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
