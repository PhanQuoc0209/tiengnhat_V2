"use client";

import React, { useState } from "react";
import { Volume2, Sparkles, BookOpen, Layers, Edit, Trash2 } from "lucide-react";
import { StatusBadge, LearningStateBadge, JLPTBadge } from "./StatusBadge";
import { cn } from "@/lib/utils";

export interface KanjiCardData {
  id: string;
  character: string;
  hanViet: string;
  meaningVi: string;
  onyomi?: string;
  kunyomi?: string;
  strokeCount?: number;
  radical?: string;
  mnemonic?: string;
  level?: string;
  learningState?: "UNLEARNED" | "LEARNING" | "MASTERED" | "REVIEW_NEEDED";
  sampleWords?: { word: string; reading: string; meaning: string }[];
}

export interface KanjiCardProps {
  data: KanjiCardData;
  onClick?: () => void;
  onEdit?: (data: KanjiCardData) => void;
  onDelete?: (data: KanjiCardData) => void;
  showActions?: boolean;
  compact?: boolean;
  className?: string;
}

export function KanjiCard({
  data,
  onClick,
  onEdit,
  onDelete,
  showActions = false,
  compact = false,
  className,
}: KanjiCardProps) {
  const [showMnemonic, setShowMnemonic] = useState(false);

  const playSpeech = (e: React.MouseEvent) => {
    e.stopPropagation();
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(data.character);
      utterance.lang = "ja-JP";
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div
      onClick={onClick}
      className={cn(
        "rounded-2xl bg-white border border-[#EADBCA] p-5 shadow-2xs transition-all duration-200 flex flex-col justify-between group",
        onClick && "cursor-pointer hover:border-[#B99B62] hover:shadow-md hover:-translate-y-0.5",
        compact ? "p-3.5 space-y-2.5" : "space-y-4",
        className
      )}
    >
      {/* Top Header: Level / Stroke Count / Status Badge */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 flex-wrap">
          {data.level && <JLPTBadge level={data.level} size="sm" />}
          {data.strokeCount !== undefined && (
            <span className="px-2 py-0.5 rounded-full bg-[#FCFAF6] border border-[#EADBCA] text-[10px] font-semibold text-[#725B30]">
              {data.strokeCount} nét
            </span>
          )}
          {data.radical && (
            <span className="px-2 py-0.5 rounded-full bg-[#FCFAF6] border border-[#EADBCA] text-[10px] font-medium text-[#666C73]">
              Bộ: {data.radical}
            </span>
          )}
        </div>

        {data.learningState && (
          <LearningStateBadge state={data.learningState} size="sm" />
        )}
      </div>

      {/* Main Kanji Character & Han-Viet */}
      <div className="flex flex-col items-center text-center space-y-2 py-1">
        <div className="relative group/char">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-[#FCFAF6] border border-[#EADBCA] flex items-center justify-center shadow-2xs group-hover:border-[#B99B62] transition-colors">
            <span className="font-jp text-4xl sm:text-5xl font-extrabold text-[#34383D] japanese-char select-none group-hover:scale-105 transition-transform duration-200">
              {data.character}
            </span>
          </div>

          <button
            type="button"
            onClick={playSpeech}
            aria-label={`Nghe phát âm chữ ${data.character}`}
            className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-white border border-[#EADBCA] text-[#725B30] hover:text-[#B99B62] hover:scale-110 shadow-2xs transition-all cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-0.5">
          <h3 className="text-base sm:text-lg font-bold font-serif text-[#725B30] tracking-wide uppercase">
            {data.hanViet}
          </h3>
          <p className="text-xs sm:text-sm font-medium text-[#34383D] line-clamp-1">
            {data.meaningVi}
          </p>
        </div>
      </div>

      {/* Readings Grid: Onyomi & Kunyomi */}
      {!compact && (data.onyomi || data.kunyomi) && (
        <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-[#FCFAF6] border border-[#EADBCA]/80 text-[11px]">
          <div>
            <span className="text-[#666C73] block font-semibold text-[10px] uppercase">
              On (Âm On)
            </span>
            <span className="font-jp font-bold text-[#34383D] japanese-char break-words">
              {data.onyomi || "—"}
            </span>
          </div>
          <div>
            <span className="text-[#666C73] block font-semibold text-[10px] uppercase">
              Kun (Âm Kun)
            </span>
            <span className="font-jp font-bold text-[#B99B62] japanese-char break-words">
              {data.kunyomi || "—"}
            </span>
          </div>
        </div>
      )}

      {/* Mnemonic Story Section */}
      {!compact && data.mnemonic && (
        <div className="space-y-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowMnemonic(!showMnemonic);
            }}
            className="text-[11px] font-semibold text-[#725B30] hover:text-[#B99B62] inline-flex items-center gap-1 transition-colors"
          >
            <Sparkles className="w-3 h-3 text-[#B99B62]" />
            <span>{showMnemonic ? "Ẩn mẹo nhớ" : "Xem mẹo nhớ liên tưởng"}</span>
          </button>
          {showMnemonic && (
            <p className="p-2.5 rounded-xl bg-[#FEF9C3]/40 border border-[#FEF08A] text-[11px] text-[#725B30] leading-relaxed animate-in fade-in-50 duration-200">
              💡 {data.mnemonic}
            </p>
          )}
        </div>
      )}

      {/* Teacher Actions Footer (if showActions is true) */}
      {showActions && (onEdit || onDelete) && (
        <div className="pt-3 border-t border-[#E2E3E4] flex items-center justify-end gap-2">
          {onEdit && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(data);
              }}
              className="p-1.5 rounded-lg text-[#666C73] hover:text-[#B99B62] hover:bg-[#F6F2E9] transition-colors"
              title="Chỉnh sửa Hán tự"
            >
              <Edit className="w-4 h-4" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(data);
              }}
              className="p-1.5 rounded-lg text-[#666C73] hover:text-rose-600 hover:bg-rose-50 transition-colors"
              title="Xóa Hán tự"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
