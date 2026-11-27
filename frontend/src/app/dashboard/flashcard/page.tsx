"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  RotateCcw,
  Volume2,
  Shuffle,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  HelpCircle,
} from "lucide-react";
import { fetchApi } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import {
  PageHeader,
  ProgressBar,
  JLPTBadge,
} from "@/components/ui";

export interface FlashcardItem {
  id: string;
  word: string;
  readingHiragana: string;
  hanViet?: string;
  meaningVi: string;
  exampleJp?: string;
  exampleVi?: string;
}

const FALLBACK_CARDS: FlashcardItem[] = [
  {
    id: "v-1",
    word: "私",
    readingHiragana: "わたし",
    hanViet: "TƯ",
    meaningVi: "Tôi, bản thân tôi",
    exampleJp: "私[わたし]はベトナム人[じん]です。",
    exampleVi: "Tôi là người Việt Nam.",
  },
  {
    id: "v-2",
    word: "学生",
    readingHiragana: "がくせい",
    hanViet: "HỌC SINH",
    meaningVi: "Học sinh, sinh viên",
    exampleJp: "アンさんは学生[がくせい]です。",
    exampleVi: "Bạn An là học sinh.",
  },
  {
    id: "v-3",
    word: "先生",
    readingHiragana: "せんせい",
    hanViet: "TIÊN SINH",
    meaningVi: "Thầy giáo, cô giáo, bác sĩ",
    exampleJp: "ホウ先生[せんせい]は優しいです。",
    exampleVi: "Thầy giáo Hậu rất hiền từ.",
  },
  {
    id: "v-4",
    word: "日本",
    readingHiragana: "にほん",
    hanViet: "NHẬT BẢN",
    meaningVi: "Nước Nhật, Nhật Bản",
    exampleJp: "日本[にほん]へ行[い]きたいです。",
    exampleVi: "Tôi muốn đi Nhật Bản.",
  },
  {
    id: "v-5",
    word: "友達",
    readingHiragana: "ともだち",
    hanViet: "HỮU ĐẠT",
    meaningVi: "Bạn bè",
    exampleJp: "田中[たなか]さんは友達[ともだち]です。",
    exampleVi: "Anh Tanaka là bạn tôi.",
  },
];

export default function FlashcardPage() {
  const { user } = useAuth();
  const level = (user?.profile?.targetLevel as "N5" | "N4" | "N3" | "N2") || "N5";
  const [cards, setCards] = useState<FlashcardItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [stats, setStats] = useState({ mastered: 0, hard: 0, again: 0 });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadCards() {
      setLoading(true);
      try {
        const res = await fetchApi<FlashcardItem[]>(`/learning/vocabulary/my?level=${level}`);
        if (Array.isArray(res) && res.length > 0) {
          setCards(res);
        } else {
          setCards(FALLBACK_CARDS);
        }
      } catch {
        setCards(FALLBACK_CARDS);
      } finally {
        setLoading(false);
      }
    }

    loadCards();
  }, [level]);

  const currentCard = cards[currentIndex];

  const speakText = (text: string) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "ja-JP";
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleNext = () => {
    setIsFlipped(false);
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  const handlePrev = () => {
    setIsFlipped(false);
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    } else {
      setCurrentIndex(cards.length - 1);
    }
  };

  const handleAction = async (action: "AGAIN" | "HARD" | "GOOD") => {
    if (action === "GOOD") setStats((prev) => ({ ...prev, mastered: prev.mastered + 1 }));
    else if (action === "HARD") setStats((prev) => ({ ...prev, hard: prev.hard + 1 }));
    else setStats((prev) => ({ ...prev, again: prev.again + 1 }));

    // Update in backend
    if (currentCard?.id) {
      try {
        await fetchApi("/learning/vocabulary/status", {
          method: "POST",
          body: JSON.stringify({ vocabularyId: currentCard.id, action }),
        });
      } catch {
        // ignore offline
      }
    }

    handleNext();
  };

  const handleShuffle = () => {
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      {/* PAGE HEADER */}
      <PageHeader
        tag="FLASHCARD SRS"
        role="STUDENT"
        title="Luyện Thẻ Ghi Nhớ Flashcard"
        subtitle="Thuật toán lặp lại ngắt quãng (Spaced Repetition System) giúp khắc sâu từ vựng vào trí nhớ dài hạn"
        breadcrumbs={[
          { label: "Bàn học", href: "/dashboard" },
          { label: "Từ vựng", href: "/dashboard/vocabulary" },
          { label: "Flashcard" },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={handleShuffle}
              className="px-3.5 py-2 rounded-xl bg-white border border-[#EADBCA] text-xs font-semibold text-[#34383D] hover:bg-[#FCFAF6] hover:border-[#B99B62] flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all"
            >
              <Shuffle className="w-3.5 h-3.5 text-[#B99B62]" />
              Xáo trộn
            </button>
            <JLPTBadge level={level} size="md" />
          </div>
        }
      />

      {loading ? (
        <div className="text-center py-20 text-xs text-[#666C73]">
          Đang chuẩn bị bộ thẻ Flashcard...
        </div>
      ) : (
        <>
          {/* Progress Counter & Bar */}
          <div className="bg-white p-4 rounded-2xl border border-[#EADBCA] shadow-2xs space-y-2">
            <div className="flex items-center justify-between text-xs text-[#666C73]">
              <span className="font-semibold text-[#725B30]">Tiến độ thẻ ôn tập</span>
              <span className="font-bold text-[#34383D]">
                Thẻ {currentIndex + 1} / {cards.length}
              </span>
            </div>
            <ProgressBar value={currentIndex + 1} max={cards.length || 1} size="md" />
          </div>

          {/* ========================================================================= */}
          {/* 3D FLASHCARD                                                              */}
          {/* ========================================================================= */}
          <div
            onClick={() => setIsFlipped(!isFlipped)}
            className="w-full min-h-[340px] sm:min-h-[380px] bg-white rounded-3xl p-8 sm:p-12 border-2 border-[#EADBCA] shadow-md hover:border-[#B99B62] transition-all flex flex-col justify-between cursor-pointer select-none relative group"
          >
            {/* Card Header Hint */}
            <div className="flex items-center justify-between text-xs text-[#666C73]">
              <span className="font-semibold uppercase tracking-wider text-[#725B30] bg-[#F6F2E9] border border-[#D8C7A8] px-3 py-1 rounded-full">
                {isFlipped ? "Mặt Sau: Ý Nghĩa & Ví Dụ" : "Mặt Trước: Tiếng Nhật"}
              </span>
              <span className="text-[11px] text-[#666C73] group-hover:text-[#B99B62] transition-colors">
                Bấm thẻ để lật (Flip) ↻
              </span>
            </div>

            {/* Center Content */}
            {!isFlipped ? (
              /* FRONT SIDE */
              <div className="text-center space-y-4 my-auto py-6">
                <div className="font-jp text-5xl sm:text-7xl font-extrabold text-[#34383D] japanese-char tracking-wide">
                  {currentCard?.word}
                </div>
                <div className="font-jp text-lg sm:text-xl font-bold text-[#B99B62] japanese-char">
                  【{currentCard?.readingHiragana}】
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    speakText(currentCard?.word || currentCard?.readingHiragana);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FCFAF6] border border-[#EADBCA] text-[#725B30] hover:bg-[#F6F2E9] hover:border-[#B99B62] text-xs font-semibold transition-all mt-2 cursor-pointer shadow-2xs"
                  aria-label={`Nghe phát âm ${currentCard?.word}`}
                >
                  <Volume2 className="w-4 h-4 text-[#B99B62]" />
                  Nghe phát âm chuẩn
                </button>
              </div>
            ) : (
              /* BACK SIDE */
              <div className="text-center space-y-5 my-auto py-6">
                <div className="space-y-1">
                  <span className="text-xs font-bold text-[#725B30] uppercase bg-[#D8C7A8]/30 px-3 py-1 rounded-full border border-[#D8C7A8]">
                    Hán Việt: {currentCard?.hanViet || "—"}
                  </span>
                  <div className="text-2xl sm:text-3xl font-bold text-[#34383D] pt-2">
                    {currentCard?.meaningVi}
                  </div>
                </div>

                {currentCard?.exampleJp && (
                  <div className="p-4 rounded-2xl bg-[#FCFAF6] border border-[#EADBCA] text-xs space-y-1.5 max-w-lg mx-auto">
                    <div className="font-jp text-sm text-[#34383D] font-medium japanese-char">
                      {currentCard.exampleJp}
                    </div>
                    <div className="text-xs text-[#666C73]">
                      {currentCard.exampleVi}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Card Footer Navigation */}
            <div className="flex items-center justify-between pt-4 border-t border-[#EADBCA]">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrev();
                }}
                className="p-2 rounded-xl text-[#666C73] hover:text-[#34383D] hover:bg-[#F6F2E9] flex items-center gap-1 text-xs font-semibold cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                Thẻ trước
              </button>
              <span className="text-xs text-[#725B30] font-medium">
                Thuật toán lặp lại ngắt quãng SRS
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                className="p-2 rounded-xl text-[#666C73] hover:text-[#34383D] hover:bg-[#F6F2E9] flex items-center gap-1 text-xs font-semibold cursor-pointer transition-colors"
              >
                Thẻ tiếp theo
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* 3 SRS ACTION BUTTONS                                                      */}
          {/* ========================================================================= */}
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => handleAction("AGAIN")}
              className="py-3 px-4 rounded-2xl bg-white border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Chưa nhớ (Ôn lại)
            </button>

            <button
              onClick={() => handleAction("HARD")}
              className="py-3 px-4 rounded-2xl bg-white border border-amber-200 text-amber-800 hover:bg-amber-50 text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              Khó nhớ (+1 ngày)
            </button>

            <button
              onClick={() => handleAction("GOOD")}
              className="py-3 px-4 rounded-2xl bg-[#B99B62] text-white hover:bg-[#A5874E] text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              Đã thuộc (+3 ngày)
            </button>
          </div>

          {/* Session Score Summary */}
          <div className="p-4 bg-white rounded-2xl border border-[#EADBCA] text-xs flex items-center justify-around text-center shadow-2xs">
            <div>
              <span className="text-[#666C73] block text-[11px] mb-0.5">Đã thuộc</span>
              <span className="font-extrabold text-emerald-700 text-base">{stats.mastered}</span>
            </div>
            <div className="h-6 w-px bg-[#EADBCA]" />
            <div>
              <span className="text-[#666C73] block text-[11px] mb-0.5">Khó nhớ</span>
              <span className="font-extrabold text-amber-700 text-base">{stats.hard}</span>
            </div>
            <div className="h-6 w-px bg-[#EADBCA]" />
            <div>
              <span className="text-[#666C73] block text-[11px] mb-0.5">Chưa nhớ</span>
              <span className="font-extrabold text-rose-600 text-base">{stats.again}</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
