"use client";

import React, { useState, useEffect } from "react";
import {
  Keyboard,
  Play,
  RotateCcw,
  Volume2,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Sparkles,
  ArrowRight,
  Send,
  AlertCircle,
  Trophy,
} from "lucide-react";
import { fetchApi } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

export interface DictationItem {
  id: string;
  exerciseId: string;
  questionText: string; // The expected Japanese sentence
  meaningVi: string;
  hint?: string;
  level: "N5" | "N4" | "N3" | "N2";
}

interface DiffResult {
  char: string;
  status: "CORRECT" | "WRONG" | "MISSING";
}

const FALLBACK_DICTATIONS: Record<string, DictationItem[]> = {
  N5: [
    {
      id: "dic-n5-q1",
      exerciseId: "dic-n5-ex1",
      questionText: "はじめまして、どうぞよろしくおねがいします。",
      meaningVi: "Rất vui được gặp bạn, xin nhờ bạn giúp đỡ.",
      hint: "Câu chào kinh điển khi gặp mặt lần đầu trong tiếng Nhật.",
      level: "N5",
    },
    {
      id: "dic-n5-q2",
      exerciseId: "dic-n5-ex1",
      questionText: "きょうはとてもいい天気ですね。",
      meaningVi: "Hôm nay thời tiết đẹp quá nhỉ.",
      hint: "Gõ hiragana hoặc kanji 天気 (てんき).",
      level: "N5",
    },
    {
      id: "dic-n5-q3",
      exerciseId: "dic-n5-ex1",
      questionText: "まいにちにほんごをべんきょうします。",
      meaningVi: "Mỗi ngày tôi đều học tiếng Nhật.",
      hint: "Chính tả hiragana hoàn toàn.",
      level: "N5",
    },
  ],
  N4: [
    {
      id: "dic-n4-q1",
      exerciseId: "dic-n4-ex1",
      questionText: "じかんがあるとき、ほんをよみます。",
      meaningVi: "Khi có thời gian rảnh, tôi thường đọc sách.",
      hint: "Cấu trúc ~とき",
      level: "N4",
    },
  ],
  N3: [
    {
      id: "dic-n3-q1",
      exerciseId: "dic-n3-ex1",
      questionText: "しけんのためにまいにちどりょくしています。",
      meaningVi: "Vì kỳ thi nên mỗi ngày tôi đều nỗ lực không ngừng.",
      hint: "努力 (どりょく) - nỗ lực",
      level: "N3",
    },
  ],
  N2: [
    {
      id: "dic-n2-q1",
      exerciseId: "dic-n2-ex1",
      questionText: "これいじょうじょうきょうがわるかすることはさけなければならない。",
      meaningVi: "Cần phải tránh để tình hình trở nên tồi tệ hơn mức này.",
      hint: "Ngữ pháp ~なければならない",
      level: "N2",
    },
  ],
};

export default function DictationPage() {
  const { user } = useAuth();
  const currentLevel = (user?.profile?.targetLevel || "N5") as "N5" | "N4" | "N3" | "N2";
  const [level, setLevel] = useState<"N5" | "N4" | "N3" | "N2">(currentLevel);

  const [questions, setQuestions] = useState<DictationItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInput, setUserInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    accuracyPercent: number;
    passed: boolean;
    diff: DiffResult[];
    expected: string;
  } | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetchApi<any[]>(`/learning/dictation?level=${level}`);
        if (res && Array.isArray(res) && res.length > 0) {
          const items: DictationItem[] = [];
          res.forEach((ex) => {
            if (ex.questions && Array.isArray(ex.questions)) {
              ex.questions.forEach((q: any) => {
                items.push({
                  id: q.id,
                  exerciseId: ex.id,
                  questionText: q.questionText,
                  meaningVi: q.explanation || "Chép chính tả tiếng Nhật",
                  level: level,
                });
              });
            }
          });
          if (items.length > 0) {
            setQuestions(items);
          } else {
            setQuestions(FALLBACK_DICTATIONS[level] || FALLBACK_DICTATIONS.N5);
          }
        } else {
          setQuestions(FALLBACK_DICTATIONS[level] || FALLBACK_DICTATIONS.N5);
        }
      } catch (e) {
        setQuestions(FALLBACK_DICTATIONS[level] || FALLBACK_DICTATIONS.N5);
      }
    }
    loadData();
    setCurrentIndex(0);
    setUserInput("");
    setResult(null);
  }, [level]);

  const currentItem = questions[currentIndex] || questions[0];

  const playSpeech = (text: string, rate: number = 0.85) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "ja-JP";
      utterance.rate = rate;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentItem || !userInput.trim()) return;

    setSubmitting(true);

    try {
      // Try submitting to backend to record in quizAttempt
      const res = await fetchApi<any>("/learning/dictation/submit", {
        method: "POST",
        body: JSON.stringify({
          exerciseId: currentItem.exerciseId,
          questionId: currentItem.id,
          userInput: userInput.trim(),
        }),
      });

      if (res && res.diff) {
        setResult({
          accuracyPercent: res.accuracyPercent,
          passed: res.passed,
          diff: res.diff,
          expected: res.expected,
        });
      } else {
        computeLocalDiff();
      }
    } catch (err) {
      // If offline or disconnected, compute character diff client side
      computeLocalDiff();
    } finally {
      setSubmitting(false);
    }
  };

  const computeLocalDiff = () => {
    if (!currentItem) return;
    const expected = currentItem.questionText.trim();
    const actual = userInput.trim();

    const diff: DiffResult[] = [];
    let matched = 0;

    for (let i = 0; i < expected.length; i++) {
      const expChar = expected[i];
      const actChar = actual[i];

      if (actChar === expChar) {
        matched++;
        diff.push({ char: expChar, status: "CORRECT" });
      } else if (actChar !== undefined) {
        diff.push({ char: actChar, status: "WRONG" });
      } else {
        diff.push({ char: expChar, status: "MISSING" });
      }
    }

    const accuracyPercent = Math.round((matched / expected.length) * 100);
    setResult({
      accuracyPercent,
      passed: accuracyPercent >= 80,
      diff,
      expected,
    });
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
      setUserInput("");
      setResult(null);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-[#EADBCA] shadow-2xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#B99B62] uppercase tracking-wider mb-1">
            <Keyboard className="w-4 h-4" />
            <span>Phản Xạ Chép Chính Tả • Dictation Luyện Tai & Gõ Phím</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#34383D] font-serif">
            Luyện Chép Chính Tả JLPT {level}
          </h1>
          <p className="text-xs sm:text-sm text-[#666C73] mt-1">
            Nghe câu thoại tiếng Nhật và gõ lại chính xác từng ký tự để rèn luyện thính giác sắc bén
          </p>
        </div>

        {/* Level Switcher */}
        <div className="flex items-center gap-1.5 bg-[#FCFAF6] p-1.5 rounded-2xl border border-[#E2E3E4]">
          {(["N5", "N4", "N3", "N2"] as const).map((lvl) => (
            <button
              key={lvl}
              onClick={() => {
                setLevel(lvl);
                setCurrentIndex(0);
                setUserInput("");
                setResult(null);
              }}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                level === lvl
                  ? "bg-[#B99B62] text-white shadow-2xs"
                  : "text-[#666C73] hover:text-[#34383D] hover:bg-white"
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* DICTATION CARD */}
      {currentItem ? (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EADBCA] shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-[#E2E3E4] pb-4">
            <span className="text-xs font-bold text-[#725B30]">
              Câu {currentIndex + 1} / {questions.length}
            </span>
            <span className="px-3 py-1 bg-[#F6F2E9] text-[#725B30] text-xs font-bold rounded-xl border border-[#D8C7A8]">
              JLPT {level}
            </span>
          </div>

          {/* AUDIO PLAYER CONTROLLER */}
          <div className="p-6 rounded-2xl bg-[#FCFAF6] border border-[#E2E3E4] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <span className="text-xs font-bold text-[#725B30] uppercase tracking-wider block">
                Nghe câu thoại mẫu:
              </span>
              <p className="text-xs text-[#666C73]">
                Bấm nút để nghe, có thể nghe đi nghe lại nhiều lần với tốc độ chậm
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => playSpeech(currentItem.questionText, 0.9)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#B99B62] hover:bg-[#A5874E] text-white text-xs font-bold shadow-xs cursor-pointer transition-all"
              >
                <Volume2 className="w-4 h-4" />
                <span>Nghe bình thường (1.0x)</span>
              </button>

              <button
                onClick={() => playSpeech(currentItem.questionText, 0.65)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#D8C7A8] text-[#725B30] hover:bg-[#F6F2E9] text-xs font-bold cursor-pointer transition-all"
              >
                <RotateCcw className="w-4 h-4 text-[#B99B62]" />
                <span>Nghe chậm (0.65x)</span>
              </button>
            </div>
          </div>

          {/* INPUT FORM */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#34383D] flex items-center justify-between">
                <span>Nhập câu văn tiếng Nhật bạn vừa nghe được:</span>
                <span className="text-[11px] text-[#666C73]">
                  Hỗ trợ cả Hiragana và Kanji
                </span>
              </label>

              <textarea
                rows={3}
                required
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="Gõ tiếng Nhật tại đây..."
                disabled={result !== null}
                className="w-full p-4 rounded-2xl border border-[#E2E3E4] bg-[#FCFAF6] text-sm sm:text-base font-serif text-[#34383D] focus:outline-none focus:border-[#B99B62] shadow-2xs leading-relaxed disabled:opacity-75"
              />
            </div>

            {/* Hint */}
            {currentItem.hint && !result && (
              <div className="flex items-center gap-2 text-xs text-[#666C73] bg-[#FCFAF6] p-3 rounded-xl border border-[#E2E3E4]">
                <HelpCircle className="w-4 h-4 text-[#B99B62] shrink-0" />
                <span>Gợi ý: {currentItem.hint}</span>
              </div>
            )}

            {!result ? (
              <button
                type="submit"
                disabled={submitting || !userInput.trim()}
                className="w-full py-3.5 px-4 rounded-xl bg-[#B99B62] hover:bg-[#A5874E] text-white text-xs sm:text-sm font-bold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? "Đang so khớp..." : "Kiểm tra đáp án"}</span>
              </button>
            ) : null}
          </form>

          {/* RESULT & CHARACTER-BY-CHARACTER DIFF DISPLAY */}
          {result && (
            <div className="space-y-6 pt-4 border-t border-[#E2E3E4] animate-in fade-in">
              {/* Score Banner */}
              <div
                className={`p-5 rounded-2xl border flex items-center justify-between ${
                  result.passed
                    ? "bg-[#EEF7F2] border-[#2E7D32] text-[#2E7D32]"
                    : "bg-[#FDF2F2] border-[#D32F2F] text-[#D32F2F]"
                }`}
              >
                <div className="flex items-center gap-3">
                  {result.passed ? (
                    <Trophy className="w-7 h-7 text-[#2E7D32]" />
                  ) : (
                    <AlertCircle className="w-7 h-7 text-[#D32F2F]" />
                  )}
                  <div>
                    <div className="text-base sm:text-lg font-bold">
                      {result.passed ? "Xuất sắc! Bạn đã vượt qua" : "Cần rèn luyện thêm"}
                    </div>
                    <div className="text-xs opacity-90">
                      Độ chính xác: <span className="font-extrabold">{result.accuracyPercent}%</span>
                    </div>
                  </div>
                </div>

                <div className="text-2xl font-black font-mono">
                  {result.accuracyPercent}%
                </div>
              </div>

              {/* Character Diff Box */}
              <div className="p-5 rounded-2xl bg-[#FCFAF6] border border-[#EADBCA] space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-[#725B30]">
                  So sánh chi tiết từng ký tự:
                </div>

                <div className="flex flex-wrap gap-1 p-3 bg-white rounded-xl border border-[#E2E3E4]">
                  {result.diff.map((item, idx) => {
                    let badgeClass = "bg-[#EEF7F2] text-[#2E7D32] border-[#2E7D32]";
                    if (item.status === "WRONG") {
                      badgeClass = "bg-[#FDF2F2] text-[#D32F2F] border-[#D32F2F] line-through";
                    } else if (item.status === "MISSING") {
                      badgeClass = "bg-[#F6F2E9] text-[#725B30] border-[#D8C7A8] opacity-60";
                    }

                    return (
                      <span
                        key={idx}
                        className={`px-2 py-1 rounded-md text-base font-serif font-bold border ${badgeClass}`}
                        title={item.status}
                      >
                        {item.char}
                      </span>
                    );
                  })}
                </div>

                <div className="flex items-center gap-4 text-[11px] text-[#666C73] pt-1">
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#2E7D32]"></span>
                    Đúng
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#D32F2F]"></span>
                    Sai
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#D8C7A8]"></span>
                    Còn thiếu
                  </span>
                </div>
              </div>

              {/* Expected Sentence & Translation */}
              <div className="p-5 rounded-2xl bg-[#F6F2E9] border border-[#D8C7A8] space-y-2">
                <div className="text-xs font-bold text-[#725B30] uppercase tracking-wider">
                  Đáp án chuẩn xác của giáo viên:
                </div>
                <div className="text-base sm:text-lg font-serif font-black text-[#34383D]">
                  {result.expected}
                </div>
                <div className="text-xs sm:text-sm text-[#725B30] pt-1 border-t border-[#D8C7A8]/60">
                  👉 Dịch nghĩa: {currentItem.meaningVi}
                </div>
              </div>

              {/* Next Question Button */}
              <div className="flex items-center justify-between gap-4 pt-2">
                <button
                  onClick={() => {
                    setResult(null);
                    setUserInput("");
                  }}
                  className="px-5 py-2.5 rounded-xl border border-[#E2E3E4] bg-white text-xs font-bold text-[#725B30] hover:bg-[#F6F2E9] cursor-pointer"
                >
                  Thử lại câu này
                </button>

                {currentIndex + 1 < questions.length ? (
                  <button
                    onClick={handleNextQuestion}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#B99B62] hover:bg-[#A5874E] text-white text-xs sm:text-sm font-bold shadow-xs cursor-pointer"
                  >
                    <span>Sang câu tiếp theo</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <span className="text-xs text-[#2E7D32] font-bold">
                    🎉 Bạn đã hoàn thành toàn bộ câu chép chính tả!
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#EADBCA] text-[#666C73]">
          Đang tải câu hỏi chép chính tả...
        </div>
      )}
    </div>
  );
}
