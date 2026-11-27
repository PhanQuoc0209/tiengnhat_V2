"use client";

import React from "react";
import { Volume2, Bookmark, BookmarkCheck, Edit, Trash2 } from "lucide-react";
import { JLPTBadge, LearningStateBadge } from "./StatusBadge";
import { cn } from "@/lib/utils";

export interface VocabularyCardData {
  id: string;
  word: string;
  readingHiragana: string;
  romaji?: string;
  hanViet?: string;
  meaningVi: string;
  partOfSpeech?: string;
  exampleJp?: string;
  exampleVi?: string;
  level?: string;
  learningState?: "UNLEARNED" | "LEARNING" | "MASTERED" | "REVIEW_NEEDED";
  isBookmarked?: boolean;
}

export interface VocabularyCardProps {
  data: VocabularyCardData;
  onToggleBookmark?: (id: string, current: boolean) => void;
  onEdit?: (data: VocabularyCardData) => void;
  onDelete?: (data: VocabularyCardData) => void;
  showActions?: boolean;
  className?: string;
}

export function VocabularyCard({
  data,
  onToggleBookmark,
  onEdit,
  onDelete,
  showActions = false,
  className,
}: VocabularyCardProps) {
  const playSpeech = (e: React.MouseEvent) => {
    e.stopPropagation();
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(data.word || data.readingHiragana);
      utterance.lang = "ja-JP";
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div
      className={cn(
        "rounded-2xl bg-white border border-[#EADBCA] p-5 shadow-2xs hover:border-[#B99B62]/80 transition-all duration-200 space-y-4 group",
        className
      )}
    >
      {/* Top Bar: Level, HanViet, Badges, Bookmark */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 flex-wrap">
          {data.level && <JLPTBadge level={data.level} size="sm" />}
          {data.partOfSpeech && (
            <span className="px-2 py-0.5 rounded-full bg-[#FCFAF6] border border-[#EADBCA] text-[10px] font-semibold text-[#725B30]">
              {data.partOfSpeech}
            </span>
          )}
          {data.hanViet && (
            <span className="px-2 py-0.5 rounded-full bg-[#B99B62]/10 border border-[#B99B62]/20 text-[10px] font-bold text-[#725B30] uppercase">
              {data.hanViet}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {data.learningState && (
            <LearningStateBadge state={data.learningState} size="sm" />
          )}

          {onToggleBookmark && (
            <button
              type="button"
              onClick={() => onToggleBookmark(data.id, !!data.isBookmarked)}
              aria-label={data.isBookmarked ? "Bỏ lưu từ vựng" : "Lưu vào sổ từ"}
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
      </div>

      {/* Main Japanese Word & Meaning */}
      <div className="space-y-1.5">
        <div className="flex items-baseline gap-2.5 flex-wrap">
          <span className="font-jp text-2xl sm:text-3xl font-bold text-[#34383D] japanese-char">
            {data.word}
          </span>

          <span className="font-jp text-sm sm:text-base text-[#725B30] font-semibold japanese-char">
            【{data.readingHiragana}】
          </span>

          {data.romaji && (
            <span className="text-xs text-[#666C73] font-mono">
              ({data.romaji})
            </span>
          )}

          <button
            type="button"
            onClick={playSpeech}
            aria-label={`Nghe phát âm ${data.word}`}
            className="p-1.5 rounded-lg text-[#725B30] hover:text-[#B99B62] hover:bg-[#F6F2E9] transition-colors cursor-pointer inline-flex items-center"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm sm:text-base font-semibold text-[#34383D]">
          {data.meaningVi}
        </p>
      </div>

      {/* Example Sentence with Japanese & Vietnamese translation */}
      {(data.exampleJp || data.exampleVi) && (
        <div className="p-3 rounded-xl bg-[#FCFAF6] border border-[#EADBCA]/80 space-y-1 text-xs">
          {data.exampleJp && (
            <p className="font-jp text-sm text-[#34383D] japanese-char leading-relaxed">
              {data.exampleJp}
            </p>
          )}
          {data.exampleVi && (
            <p className="text-[#666C73] italic">
              {data.exampleVi}
            </p>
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
              title="Sửa từ vựng"
            >
              <Edit className="w-4 h-4" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(data)}
              className="p-1.5 rounded-lg text-[#666C73] hover:text-rose-600 hover:bg-rose-50 transition-colors"
              title="Xóa từ vựng"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
