"use client";

import React, { useState, useEffect } from "react";
import {
  Award,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Sparkles,
  HelpCircle,
  Flag,
  ListFilter,
  Check,
  Send,
  Eye,
  Shuffle,
  Star,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { fetchApi } from "@/lib/api";

export type QuestionType = "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_BLANK" | "REORDERING";

export interface ExamQuestion {
  id: string;
  type: QuestionType;
  questionText: string;
  options?: string[]; // For MULTIPLE_CHOICE or REORDERING
  correctAnswer: string | number; // index or text
  explanation: string;
  reorderPieces?: string[]; // 4 scrambled words for sentence reordering
  starPosition?: number; // Which position is the star ★ (1-indexed, e.g. 3)
}

export interface PracticeTest {
  id: string;
  title: string;
  level: "N5" | "N4" | "N3" | "N2";
  category: "ALL" | "VOCABULARY" | "GRAMMAR" | "KANJI" | "READING" | "LISTENING";
  defaultDurationMinutes: number;
  questions: ExamQuestion[];
}

const SAMPLE_TESTS: PracticeTest[] = [
  {
    id: "test-n5-full",
    title: "Đề Thi Tổng Hợp JLPT N5 • Đầy Đủ 4 Dạng Câu Hỏi",
    level: "N5",
    category: "ALL",
    defaultDurationMinutes: 30,
    questions: [
      {
        id: "q1",
        type: "MULTIPLE_CHOICE",
        questionText: "きのう、デパートへ（　）に行きました。",
        options: ["かいもの", "かいものする", "かいます", "かって"],
        correctAnswer: 0,
        explanation: "Cấu trúc đi để làm gì: [N (Danh từ) / V-bỏ-masu + に行きます]. かいもの (Mua sắm) là danh từ.",
      },
      {
        id: "q2",
        type: "TRUE_FALSE",
        questionText: "Trong tiếng Nhật, chữ Hán 「日」 trong 「日曜日」 phát âm là 「にち」 và 「び」. Phát biểu này là Đúng hay Sai?",
        options: ["Đúng (True)", "Sai (False)"],
        correctAnswer: 0,
        explanation: "Chính xác! 日曜日 đọc là にちようび. Chữ 日 đầu tiên đọc âm On là にち, chữ 日 cuối đọc âm Kun biến âm là び.",
      },
      {
        id: "q3",
        type: "FILL_BLANK",
        questionText: "Điền trợ từ thích hợp vào chỗ trống: わたし（　）ベトナム人です。",
        correctAnswer: "は",
        explanation: "Trợ từ [は] (đọc là wa) biểu thị chủ đề câu khẳng định [N1 は N2 です].",
      },
      {
        id: "q4",
        type: "REORDERING",
        questionText: "Sắp xếp các từ sau thành câu hoàn chỉnh và chọn từ nằm ở vị trí ngôi sao (★):\n「わたしは　＿＿　＿＿　★　＿＿　行きます。」",
        reorderPieces: ["電車で", "学校へ", "毎朝", "７時に"],
        starPosition: 3,
        options: ["電車で", "学校へ", "毎朝", "７時に"],
        correctAnswer: 0, // "電車で" sits at position 3: 毎朝 ７時に [電車で] 学校へ 行きます
        explanation: "Thứ tự câu chuẩn: 「わたしは 毎朝(1) ７時に(2) ★電車で(3) 学校へ(4) 行きます。」 Từ ở vị trí ngôi sao ★ là [電車で].",
      },
      {
        id: "q5",
        type: "MULTIPLE_CHOICE",
        questionText: "机の上に本が（　）あります。",
        options: ["３まい", "３さつ", "３ほん", "３だい"],
        correctAnswer: 1,
        explanation: "Đơn vị đếm sách, vở, tạp chí là [～冊 (さつ)]. 3 cuốn là さんさつ (３さつ).",
      },
      {
        id: "q6",
        type: "FILL_BLANK",
        questionText: "Điền thể quá khứ của です vào chỗ trống: きのうは日曜日（　　　　）。",
        correctAnswer: "でした",
        explanation: "Quá khứ khẳng định của です là でした.",
      },
      {
        id: "q7",
        type: "TRUE_FALSE",
        questionText: "Động từ 食べます (tabemasu) thuộc Động từ nhóm 1 trong Minna no Nihongo. Đúng hay Sai?",
        options: ["Đúng (True)", "Sai (False)"],
        correctAnswer: 1,
        explanation: "Sai! 食べます (たべます) có đuôi vần -e trước ます nên thuộc Động từ nhóm 2 (Ichidan).",
      },
      {
        id: "q8",
        type: "REORDERING",
        questionText: "Sắp xếp câu và chọn từ ở vị trí ngôi sao (★):\n「手を　＿＿　＿＿　★　＿＿　食べます。」",
        reorderPieces: ["洗ってから", "ご飯を", "きれいに", "よく"],
        starPosition: 3,
        options: ["洗ってから", "ご飯を", "きれいに", "よく"],
        correctAnswer: 1, // Thứ tự: きれいに(1) 洗ってから(2) ★ご飯を(3) よく(4) 食べます
        explanation: "Thứ tự đúng: 手を きれいに 洗ってから ★ご飯を よく 食べます. Vị trí ★ là [ご飯を].",
      },
    ],
  },
  {
    id: "test-n4-full",
    title: "Đề Thi Thử JLPT N4 • Kiến Thức Ngữ Pháp & Đọc Hiểu",
    level: "N4",
    category: "GRAMMAR",
    defaultDurationMinutes: 35,
    questions: [
      {
        id: "q-n4-1",
        type: "MULTIPLE_CHOICE",
        questionText: "雨が（　）そうです。",
        options: ["ふり", "ふる", "ふって", "ふった"],
        correctAnswer: 0,
        explanation: "Cấu trúc có vẻ sắp xảy ra: [V-bỏ-masu + そうです]. ふります -> ふりそうです.",
      },
      {
        id: "q-n4-2",
        type: "TRUE_FALSE",
        questionText: "Cấu trúc ~てしまう diễn tả một hành động đã hoàn tất hoặc sự lỡ lời, tiếc nuối.",
        options: ["Đúng (True)", "Sai (False)"],
        correctAnswer: 0,
        explanation: "Đúng! [V-てしまう] vừa biểu thị sự hoàn thành dứt điểm, vừa biểu thị tâm trạng tiếc nuối, hối tiếc.",
      },
    ],
  },
  {
    id: "test-n3-full",
    title: "Đề Thi Thử JLPT N3 • Trung Cấp Tổng Hợp",
    level: "N3",
    category: "ALL",
    defaultDurationMinutes: 40,
    questions: [
      {
        id: "q-n3-1",
        type: "MULTIPLE_CHOICE",
        questionText: "彼女はまるで日本人である（　）流暢に日本語を話す。",
        options: ["ように", "そうに", "ために", "わりに"],
        correctAnswer: 0,
        explanation: "Cấu trúc so sánh ví von: [まるで～かのように / ように] (Như thể là...).",
      },
    ],
  },
  {
    id: "test-n2-full",
    title: "Đề Thi Thử JLPT N2 • Thượng Cấp",
    level: "N2",
    category: "ALL",
    defaultDurationMinutes: 45,
    questions: [
      {
        id: "q-n2-1",
        type: "MULTIPLE_CHOICE",
        questionText: "いかなる困難が（　）、最後までやり抜く覚悟だ。",
        options: ["あろうと", "あれば", "あって", "あると"],
        correctAnswer: 0,
        explanation: "Cấu trúc [いかに/いかなる～う(よう)と(も)] (Dù cho có... đến thế nào đi chăng nữa).",
      },
    ],
  },
];

export default function PracticeTestPage() {
  const { user } = useAuth();
  const currentTargetLevel = (user?.profile?.targetLevel || "N5") as "N5" | "N4" | "N3" | "N2";

  // FILTER STATES
  const [level, setLevel] = useState<"N5" | "N4" | "N3" | "N2">(currentTargetLevel);
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [selectedDurationOption, setSelectedDurationOption] = useState<number>(30); // minutes (0 = unlimited)

  // EXAM FLOW STATES
  const [currentTest, setCurrentTest] = useState<PracticeTest>(SAMPLE_TESTS[0]);
  const [isStarted, setIsStarted] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  // USER ANSWERS & FLAGS
  const [userAnswers, setUserAnswers] = useState<Record<string, any>>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Record<string, boolean>>({});
  const [secondsRemaining, setSecondsRemaining] = useState<number>(30 * 60);
  const [totalTimeSpent, setTotalTimeSpent] = useState<number>(0);

  // RESULT FILTER (ALL / WRONG / CORRECT / FLAGGED)
  const [resultFilter, setResultFilter] = useState<"ALL" | "WRONG" | "CORRECT" | "FLAGGED">("ALL");
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Load test based on Level & Category
  useEffect(() => {
    const matched =
      SAMPLE_TESTS.find((t) => t.level === level && (selectedCategory === "ALL" || t.category === selectedCategory)) ||
      SAMPLE_TESTS.find((t) => t.level === level) ||
      SAMPLE_TESTS[0];

    setCurrentTest(matched);
    setSelectedDurationOption(matched.defaultDurationMinutes);
    setIsStarted(false);
    setIsSubmitted(false);
    setUserAnswers({});
    setFlaggedQuestions({});
    setCurrentQuestionIndex(0);
  }, [level, selectedCategory]);

  // COUNTDOWN TIMER
  useEffect(() => {
    let timer: any;
    if (isStarted && !isSubmitted) {
      timer = setInterval(() => {
        setTotalTimeSpent((t) => t + 1);

        if (selectedDurationOption > 0) {
          setSecondsRemaining((prev) => {
            if (prev <= 1) {
              clearInterval(timer);
              handleAutoSubmit();
              return 0;
            }
            return prev - 1;
          });
        }
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isStarted, isSubmitted, selectedDurationOption]);

  const handleStartExam = () => {
    setIsStarted(true);
    setIsSubmitted(false);
    setUserAnswers({});
    setFlaggedQuestions({});
    setCurrentQuestionIndex(0);
    setTotalTimeSpent(0);
    if (selectedDurationOption > 0) {
      setSecondsRemaining(selectedDurationOption * 60);
    }
  };

  const handleAutoSubmit = () => {
    setIsSubmitted(true);
    setShowConfirmModal(false);
  };

  const handleAnswerChange = (questionId: string, answer: any) => {
    if (isSubmitted) return;
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: answer,
    }));
  };

  const toggleFlag = (questionId: string) => {
    setFlaggedQuestions((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  // SCORE CALCULATION
  const calculateResult = () => {
    let correctCount = 0;
    const questions = currentTest.questions;

    questions.forEach((q) => {
      const ans = userAnswers[q.id];
      if (ans === undefined) return;

      if (q.type === "FILL_BLANK") {
        if (String(ans).trim().toLowerCase() === String(q.correctAnswer).trim().toLowerCase()) {
          correctCount++;
        }
      } else {
        if (ans === q.correctAnswer) {
          correctCount++;
        }
      }
    });

    const totalQuestions = questions.length;
    const wrongCount = totalQuestions - correctCount;
    const score = Math.round((correctCount / totalQuestions) * 100);

    return {
      totalQuestions,
      correctCount,
      wrongCount,
      score,
      passed: score >= 60,
    };
  };

  const result = isSubmitted ? calculateResult() : null;

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const currentQ = currentTest.questions[currentQuestionIndex];
  const isCurrentFlagged = flaggedQuestions[currentQ?.id] || false;
  const answeredCount = Object.keys(userAnswers).length;

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-[#EADBCA] shadow-2xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#B99B62] uppercase tracking-wider mb-1">
            <Award className="w-4 h-4" />
            <span>Phòng Luyện Đề Chuẩn Hóa • Đầy Đủ 4 Dạng Bài Thi</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#34383D] font-serif">
            Luyện Đề & Thi Thử JLPT
          </h1>
          <p className="text-xs sm:text-sm text-[#666C73] mt-1">
            Hỗ trợ trắc nghiệm 4 lựa chọn, Đúng/Sai, Điền từ khuyết và sắp xếp câu ngôi sao ★
          </p>
        </div>

        {/* Level Switcher */}
        {!isStarted && (
          <div className="flex items-center gap-1.5 bg-[#FCFAF6] p-1.5 rounded-2xl border border-[#E2E3E4]">
            {(["N5", "N4", "N3", "N2"] as const).map((lvl) => (
              <button
                key={lvl}
                onClick={() => setLevel(lvl)}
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
        )}
      </div>

      {/* BEFORE STARTING: TEST CONFIGURATION */}
      {!isStarted && (
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#EADBCA] shadow-sm space-y-8">
          <div className="space-y-2 text-center max-w-xl mx-auto">
            <span className="px-3 py-1 bg-[#F6F2E9] text-[#725B30] text-xs font-bold rounded-xl border border-[#D8C7A8]">
              Cấp độ {level}
            </span>
            <h2 className="text-2xl font-bold font-serif text-[#34383D]">
              {currentTest.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#666C73]">
              Bài thi gồm <strong className="text-[#34383D]">{currentTest.questions.length} câu hỏi</strong> tổng hợp đa dạng các kỹ năng trọng tâm của JLPT {level}.
            </p>
          </div>

          {/* Test Category Selector */}
          <div className="space-y-3">
            <label className="text-xs font-bold uppercase tracking-wider text-[#725B30] block">
              1. Chọn loại bài thi:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {[
                { id: "ALL", label: "Thi Tổng Hợp" },
                { id: "VOCABULARY", label: "Từ vựng (Goi)" },
                { id: "KANJI", label: "Kanji Chữ Hán" },
                { id: "GRAMMAR", label: "Ngữ pháp (Bunpou)" },
                { id: "READING", label: "Đọc hiểu (Dokkai)" },
                { id: "LISTENING", label: "Nghe hiểu (Choukai)" },
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`p-3 rounded-2xl border text-xs font-bold transition-all cursor-pointer text-center ${
                    selectedCategory === cat.id
                      ? "bg-[#B99B62] text-white border-[#A5874E] shadow-2xs"
                      : "bg-[#FCFAF6] text-[#666C73] border-[#E2E3E4] hover:bg-[#F6F2E9]"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Time Duration Selector */}
          <div className="space-y-3">
            <label className="text-xs font-bold uppercase tracking-wider text-[#725B30] block">
              2. Chọn thời gian làm bài:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {[
                { mins: 15, label: "15 Phút" },
                { mins: 30, label: "30 Phút (Chuẩn)" },
                { mins: 45, label: "45 Phút" },
                { mins: 60, label: "60 Phút" },
                { mins: 0, label: "Không giới hạn" },
              ].map((t) => (
                <button
                  key={t.mins}
                  onClick={() => setSelectedDurationOption(t.mins)}
                  className={`p-3 rounded-2xl border text-xs font-bold transition-all cursor-pointer text-center ${
                    selectedDurationOption === t.mins
                      ? "bg-[#725B30] text-white border-[#594623] shadow-2xs"
                      : "bg-[#FCFAF6] text-[#666C73] border-[#E2E3E4] hover:bg-[#F6F2E9]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Question Types Preview */}
          <div className="p-4 rounded-2xl bg-[#FCFAF6] border border-[#E2E3E4] space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#725B30] block">
              Định dạng 4 dạng câu hỏi được hỗ trợ trong phòng thi:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-[#34383D]">
              <div className="p-2 rounded-xl bg-white border border-[#E2E3E4]">
                ✓ Trắc nghiệm 4 lựa chọn
              </div>
              <div className="p-2 rounded-xl bg-white border border-[#E2E3E4]">
                ✓ Câu hỏi Đúng / Sai
              </div>
              <div className="p-2 rounded-xl bg-white border border-[#E2E3E4]">
                ✓ Điền từ khuyết
              </div>
              <div className="p-2 rounded-xl bg-white border border-[#E2E3E4]">
                ✓ Sắp xếp câu sao (★)
              </div>
            </div>
          </div>

          {/* Start CTA */}
          <div className="text-center pt-2">
            <button
              onClick={handleStartExam}
              className="py-3.5 px-8 rounded-xl bg-[#B99B62] hover:bg-[#A5874E] text-white font-bold text-sm shadow-sm transition-all cursor-pointer inline-flex items-center gap-2"
            >
              <span>Vào Làm Bài Thi Ngay</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* DURING TEST & RESULT VIEW */}
      {isStarted && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT 8 COLS: MAIN QUESTION CARD OR RESULT */}
          <div className="lg:col-span-8 space-y-6">
            {/* FLOATING ACTION TOP BAR */}
            <div className="bg-white p-4 rounded-2xl border border-[#D8C7A8] shadow-xs flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#725B30]">
                  Câu {currentQuestionIndex + 1} / {currentTest.questions.length}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-[#FCFAF6] border border-[#E2E3E4] text-[10px] font-extrabold text-[#B99B62]">
                  {currentQ?.type === "MULTIPLE_CHOICE"
                    ? "Trắc nghiệm"
                    : currentQ?.type === "TRUE_FALSE"
                    ? "Đúng / Sai"
                    : currentQ?.type === "FILL_BLANK"
                    ? "Điền từ"
                    : "Sắp xếp sao ★"}
                </span>
              </div>

              {/* Timer badge */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#FCFAF6] border border-[#D8C7A8] text-xs font-mono font-bold text-[#725B30]">
                  <Clock className="w-3.5 h-3.5 text-[#B99B62]" />
                  <span>
                    {selectedDurationOption > 0
                      ? formatTimer(secondsRemaining)
                      : `Đã làm: ${formatTimer(totalTimeSpent)}`}
                  </span>
                </div>

                {!isSubmitted && (
                  <button
                    onClick={() => toggleFlag(currentQ.id)}
                    className={`p-1.5 rounded-xl border transition-all cursor-pointer flex items-center gap-1 text-xs font-semibold ${
                      isCurrentFlagged
                        ? "bg-amber-50 text-amber-600 border-amber-300"
                        : "bg-white text-[#666C73] border-[#E2E3E4] hover:bg-[#FCFAF6]"
                    }`}
                    title="Đánh dấu câu cần xem lại"
                  >
                    <Flag className={`w-3.5 h-3.5 ${isCurrentFlagged ? "fill-current" : ""}`} />
                    <span className="hidden sm:inline">
                      {isCurrentFlagged ? "Đã đánh dấu" : "Đánh dấu"}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* IF NOT SUBMITTED: SHOW ACTIVE QUESTION */}
            {!isSubmitted ? (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EADBCA] shadow-sm space-y-6">
                {/* Question Prompt */}
                <div className="space-y-2">
                  <div className="text-base sm:text-lg font-bold text-[#34383D] font-serif whitespace-pre-line leading-relaxed">
                    {currentQ.questionText}
                  </div>
                </div>

                {/* DYNAMIC QUESTION INPUT BASED ON TYPE */}
                {/* TYPE 1: MULTIPLE CHOICE */}
                {currentQ.type === "MULTIPLE_CHOICE" && currentQ.options && (
                  <div className="space-y-2.5">
                    {currentQ.options.map((opt, oIdx) => {
                      const isSelected = userAnswers[currentQ.id] === oIdx;
                      return (
                        <button
                          key={oIdx}
                          onClick={() => handleAnswerChange(currentQ.id, oIdx)}
                          className={`w-full p-4 rounded-2xl border text-left text-xs sm:text-sm font-semibold transition-all flex items-center justify-between cursor-pointer ${
                            isSelected
                              ? "bg-[#B99B62] text-white border-[#A5874E] shadow-2xs font-bold"
                              : "bg-[#FCFAF6] text-[#34383D] border-[#E2E3E4] hover:bg-[#F6F2E9]"
                          }`}
                        >
                          <span>
                            ({oIdx + 1}) {opt}
                          </span>
                          {isSelected && <CheckCircle2 className="w-4 h-4 text-white" />}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* TYPE 2: TRUE / FALSE */}
                {currentQ.type === "TRUE_FALSE" && (
                  <div className="grid grid-cols-2 gap-3">
                    {["Đúng (True)", "Sai (False)"].map((opt, oIdx) => {
                      const isSelected = userAnswers[currentQ.id] === oIdx;
                      return (
                        <button
                          key={oIdx}
                          onClick={() => handleAnswerChange(currentQ.id, oIdx)}
                          className={`p-4 rounded-2xl border text-center text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                            isSelected
                              ? "bg-[#B99B62] text-white border-[#A5874E] shadow-2xs"
                              : "bg-[#FCFAF6] text-[#34383D] border-[#E2E3E4] hover:bg-[#F6F2E9]"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* TYPE 3: FILL IN THE BLANK */}
                {currentQ.type === "FILL_BLANK" && (
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[#725B30]">
                      Nhập đáp án chính xác bằng tiếng Nhật (Hiragana/Kanji):
                    </label>
                    <input
                      type="text"
                      value={userAnswers[currentQ.id] || ""}
                      onChange={(e) => handleAnswerChange(currentQ.id, e.target.value)}
                      placeholder="Gõ từ cần điền vào đây..."
                      className="w-full px-4 py-3 rounded-2xl border border-[#E2E3E4] bg-[#FCFAF6] text-sm sm:text-base font-serif text-[#34383D] focus:outline-none focus:border-[#B99B62]"
                    />
                  </div>
                )}

                {/* TYPE 4: REORDERING (SẮP XẾP CÂU SAO ★) */}
                {currentQ.type === "REORDERING" && currentQ.reorderPieces && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-2xl bg-[#FCFAF6] border border-[#D8C7A8] text-xs text-[#725B30]">
                      💡 Bấm vào từ dưới đây tương ứng với đáp án nằm ở vị trí ngôi sao ★:
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      {currentQ.reorderPieces.map((piece, pIdx) => {
                        const isSelected = userAnswers[currentQ.id] === pIdx;
                        return (
                          <button
                            key={pIdx}
                            onClick={() => handleAnswerChange(currentQ.id, pIdx)}
                            className={`p-3.5 rounded-2xl border text-center text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                              isSelected
                                ? "bg-[#B99B62] text-white border-[#A5874E] shadow-2xs"
                                : "bg-[#FCFAF6] text-[#34383D] border-[#E2E3E4] hover:bg-[#F6F2E9]"
                            }`}
                          >
                            ({pIdx + 1}) {piece}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* BOTTOM NAVIGATION (PREV / NEXT / SUBMIT) */}
                <div className="flex items-center justify-between pt-4 border-t border-[#E2E3E4]">
                  <button
                    onClick={() => setCurrentQuestionIndex((i) => Math.max(0, i - 1))}
                    disabled={currentQuestionIndex === 0}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E2E3E4] bg-white text-xs font-bold text-[#666C73] hover:bg-[#F6F2E9] disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Câu trước</span>
                  </button>

                  {currentQuestionIndex + 1 < currentTest.questions.length ? (
                    <button
                      onClick={() =>
                        setCurrentQuestionIndex((i) =>
                          Math.min(currentTest.questions.length - 1, i + 1)
                        )
                      }
                      className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#B99B62] hover:bg-[#A5874E] text-white text-xs font-bold shadow-xs cursor-pointer"
                    >
                      <span>Câu tiếp theo</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      onClick={() => setShowConfirmModal(true)}
                      className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-[#725B30] hover:bg-[#594623] text-white text-xs font-bold shadow-xs cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Nộp bài thi</span>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              /* RESULT PAGE & DETAILED REVIEW */
              <div className="space-y-6">
                {/* Result Score Card */}
                {result && (
                  <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-[#B99B62] shadow-sm space-y-6 text-center animate-in fade-in">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#725B30]">
                      Kết Quả Bài Thi Thử JLPT {currentTest.level}
                    </span>

                    <div className="text-5xl font-black font-mono text-[#34383D]">
                      {result.score}%
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-lg mx-auto">
                      <div className="p-3 rounded-xl bg-[#FCFAF6] border border-[#E2E3E4]">
                        <span className="text-[10px] text-[#666C73] block uppercase font-bold">
                          Tổng số câu
                        </span>
                        <span className="text-lg font-bold text-[#34383D]">
                          {result.totalQuestions}
                        </span>
                      </div>
                      <div className="p-3 rounded-xl bg-[#EEF7F2] border border-[#2E7D32]/30">
                        <span className="text-[10px] text-[#2E7D32] block uppercase font-bold">
                          Số câu đúng
                        </span>
                        <span className="text-lg font-bold text-[#2E7D32]">
                          {result.correctCount}
                        </span>
                      </div>
                      <div className="p-3 rounded-xl bg-[#FDF2F2] border border-[#D32F2F]/30">
                        <span className="text-[10px] text-[#D32F2F] block uppercase font-bold">
                          Số câu sai
                        </span>
                        <span className="text-lg font-bold text-[#D32F2F]">
                          {result.wrongCount}
                        </span>
                      </div>
                      <div className="p-3 rounded-xl bg-[#FCFAF6] border border-[#E2E3E4]">
                        <span className="text-[10px] text-[#666C73] block uppercase font-bold">
                          Thời gian
                        </span>
                        <span className="text-lg font-bold text-[#34383D]">
                          {formatTimer(totalTimeSpent)}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-[#666C73]">
                      {result.passed
                        ? "🎉 Chúc mừng bạn đã hoàn thành bài thi với kết quả đạt yêu cầu!"
                        : "Bạn cần tiếp tục rèn luyện và xem lại các câu sai bên dưới để bù đắp lỗ hổng."}
                    </p>

                    <button
                      onClick={handleStartExam}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#B99B62] text-white text-xs font-bold hover:bg-[#A5874E] cursor-pointer shadow-xs"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Làm lại bài thi</span>
                    </button>
                  </div>
                )}

                {/* Result Filter Tabs */}
                <div className="flex items-center gap-2 border-b border-[#EADBCA] pb-2 overflow-x-auto">
                  <button
                    onClick={() => setResultFilter("ALL")}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      resultFilter === "ALL"
                        ? "bg-[#B99B62] text-white shadow-2xs"
                        : "bg-white text-[#666C73] border border-[#E2E3E4]"
                    }`}
                  >
                    Tất cả câu ({currentTest.questions.length})
                  </button>
                  <button
                    onClick={() => setResultFilter("WRONG")}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      resultFilter === "WRONG"
                        ? "bg-[#D32F2F] text-white shadow-2xs"
                        : "bg-white text-[#D32F2F] border border-[#E2E3E4]"
                    }`}
                  >
                    Danh sách câu sai ({result?.wrongCount || 0})
                  </button>
                  <button
                    onClick={() => setResultFilter("CORRECT")}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      resultFilter === "CORRECT"
                        ? "bg-[#2E7D32] text-white shadow-2xs"
                        : "bg-white text-[#2E7D32] border border-[#E2E3E4]"
                    }`}
                  >
                    Câu làm đúng ({result?.correctCount || 0})
                  </button>
                  <button
                    onClick={() => setResultFilter("FLAGGED")}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      resultFilter === "FLAGGED"
                        ? "bg-amber-600 text-white shadow-2xs"
                        : "bg-white text-amber-600 border border-[#E2E3E4]"
                    }`}
                  >
                    Câu đã đánh dấu ({Object.values(flaggedQuestions).filter(Boolean).length})
                  </button>
                </div>

                {/* DETAILED QUESTIONS REVIEW */}
                <div className="space-y-4">
                  {currentTest.questions
                    .filter((q) => {
                      const userAns = userAnswers[q.id];
                      const isCorrect =
                        q.type === "FILL_BLANK"
                          ? String(userAns).trim().toLowerCase() ===
                            String(q.correctAnswer).trim().toLowerCase()
                          : userAns === q.correctAnswer;

                      if (resultFilter === "WRONG") return !isCorrect;
                      if (resultFilter === "CORRECT") return isCorrect;
                      if (resultFilter === "FLAGGED") return flaggedQuestions[q.id];
                      return true;
                    })
                    .map((q, idx) => {
                      const userAns = userAnswers[q.id];
                      const isCorrect =
                        q.type === "FILL_BLANK"
                          ? String(userAns).trim().toLowerCase() ===
                            String(q.correctAnswer).trim().toLowerCase()
                          : userAns === q.correctAnswer;

                      return (
                        <div
                          key={q.id}
                          className={`bg-white rounded-3xl p-6 border shadow-2xs space-y-4 ${
                            isCorrect ? "border-[#2E7D32]/30" : "border-[#D32F2F]/30"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="font-bold text-sm sm:text-base text-[#34383D] font-serif whitespace-pre-line">
                              {q.questionText}
                            </div>
                            <span
                              className={`px-2.5 py-1 rounded-lg text-xs font-bold shrink-0 ${
                                isCorrect
                                  ? "bg-[#EEF7F2] text-[#2E7D32]"
                                  : "bg-[#FDF2F2] text-[#D32F2F]"
                              }`}
                            >
                              {isCorrect ? "Chính xác" : "Chưa chính xác"}
                            </span>
                          </div>

                          {/* Options display */}
                          {q.options && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                              {q.options.map((opt, oIdx) => {
                                const isUserChoice = userAns === oIdx;
                                const isTarget = q.correctAnswer === oIdx;

                                let cls = "bg-[#FCFAF6] text-[#666C73] border-[#E2E3E4]";
                                if (isTarget)
                                  cls =
                                    "bg-[#EEF7F2] text-[#2E7D32] border-[#2E7D32] font-bold";
                                else if (isUserChoice && !isCorrect)
                                  cls =
                                    "bg-[#FDF2F2] text-[#D32F2F] border-[#D32F2F] line-through";

                                return (
                                  <div
                                    key={oIdx}
                                    className={`p-2.5 rounded-xl border flex items-center justify-between ${cls}`}
                                  >
                                    <span>
                                      ({oIdx + 1}) {opt}
                                    </span>
                                    {isTarget && <Check className="w-4 h-4 text-[#2E7D32]" />}
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {q.type === "FILL_BLANK" && (
                            <div className="text-xs space-y-1">
                              <div>
                                Bạn đã điền:{" "}
                                <span className="font-mono font-bold text-[#D32F2F]">
                                  {userAns || "Chưa nhập"}
                                </span>
                              </div>
                              <div>
                                Đáp án đúng:{" "}
                                <span className="font-mono font-bold text-[#2E7D32]">
                                  {q.correctAnswer}
                                </span>
                              </div>
                            </div>
                          )}

                          {/* Explanation */}
                          <div className="p-3.5 rounded-2xl bg-[#FCFAF6] border border-[#D8C7A8] text-xs text-[#725B30] space-y-1">
                            <span className="font-bold block">💡 Giải thích của giáo viên:</span>
                            <p className="leading-relaxed">{q.explanation}</p>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT 4 COLS: QUESTION NAVIGATOR PALETTE */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-[#EADBCA] shadow-sm space-y-6 sticky top-6">
              <div className="flex items-center justify-between border-b border-[#E2E3E4] pb-4">
                <h3 className="font-bold text-sm text-[#34383D]">Mục Lục Câu Hỏi</h3>
                <span className="text-xs text-[#725B30] font-bold">
                  {answeredCount} / {currentTest.questions.length} Đã làm
                </span>
              </div>

              {/* Grid palette 1..N */}
              <div className="grid grid-cols-5 gap-2">
                {currentTest.questions.map((q, idx) => {
                  const isCurrent = currentQuestionIndex === idx;
                  const isAnswered = userAnswers[q.id] !== undefined;
                  const isFlagged = flaggedQuestions[q.id];

                  let btnCls = "bg-[#FCFAF6] text-[#666C73] border-[#E2E3E4]";
                  if (isCurrent) {
                    btnCls = "bg-[#B99B62] text-white border-[#A5874E] shadow-2xs font-bold";
                  } else if (isFlagged) {
                    btnCls = "bg-amber-100 text-amber-700 border-amber-300 font-bold";
                  } else if (isAnswered) {
                    btnCls = "bg-[#EEF7F2] text-[#2E7D32] border-[#2E7D32]/50 font-bold";
                  }

                  return (
                    <button
                      key={q.id}
                      onClick={() => setCurrentQuestionIndex(idx)}
                      className={`h-10 rounded-xl border text-xs font-semibold flex items-center justify-center relative transition-all cursor-pointer ${btnCls}`}
                    >
                      <span>{idx + 1}</span>
                      {isFlagged && (
                        <Flag className="w-2.5 h-2.5 text-amber-600 fill-current absolute top-1 right-1" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="space-y-2 text-[11px] text-[#666C73] pt-2 border-t border-[#E2E3E4]">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-md bg-[#B99B62]"></span>
                  <span>Đang xem</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-md bg-[#EEF7F2] border border-[#2E7D32]"></span>
                  <span>Đã trả lời</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-md bg-amber-100 border border-amber-300"></span>
                  <span>Đã đánh dấu xem lại</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-md bg-[#FCFAF6] border border-[#E2E3E4]"></span>
                  <span>Chưa trả lời</span>
                </div>
              </div>

              {/* Submit CTA in Sidebar */}
              {!isSubmitted && (
                <button
                  onClick={() => setShowConfirmModal(true)}
                  className="w-full py-3 px-4 rounded-xl bg-[#725B30] hover:bg-[#594623] text-white text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Nộp bài thi ngay</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMATION SUBMIT MODAL */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-[#D8C7A8] shadow-lg space-y-6 animate-in fade-in zoom-in-95">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-[#FCFAF6] border-2 border-[#B99B62] text-[#B99B62] mx-auto flex items-center justify-center">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#34383D]">Xác Nhận Nộp Bài Thi</h3>
              <p className="text-xs text-[#666C73]">
                Bạn đã hoàn thành{" "}
                <strong className="text-[#34383D]">
                  {answeredCount} / {currentTest.questions.length}
                </strong>{" "}
                câu hỏi.
                {currentTest.questions.length - answeredCount > 0 && (
                  <span className="text-[#D32F2F] block mt-1 font-semibold">
                    Còn {currentTest.questions.length - answeredCount} câu chưa trả lời!
                  </span>
                )}
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2.5 rounded-xl border border-[#E2E3E4] bg-white text-xs font-bold text-[#666C73] hover:bg-[#F6F2E9] cursor-pointer"
              >
                Tiếp tục làm bài
              </button>
              <button
                onClick={handleAutoSubmit}
                className="px-5 py-2.5 rounded-xl bg-[#B99B62] hover:bg-[#A5874E] text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                Xác nhận nộp bài
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
