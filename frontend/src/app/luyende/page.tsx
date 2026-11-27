"use client";

import React, { useState, useRef, Suspense, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEnrollments } from "@/hooks/useEnrollments";
import {
  Calendar,
  FileCheck,
  BookOpen,
  Dices,
  RotateCcw,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  Search,
  Lock,
  LockOpen,
  Phone,
  LogIn,
  X,
  Pencil,
  LayoutGrid,
  Check,
  CircleCheck,
  CircleX,
  Clock,
  Flame,
  Award,
  Users,
  Crown
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useAuth } from "@/contexts/AuthContext";
import { SubscriptionModal } from "@/components/SubscriptionModal";

const COURSE_SLUG_MAP: Record<string, string> = {
  N5: "khoa-hoc-tieng-nhat-n5-nhap-mon-toan-dien",
  N4: "khoa-hoc-tieng-nhat-n4-tang-toc-giao-tiep",
  N3: "khoa-hoc-tieng-nhat-n3-chinh-phuc-trung-cap",
  N2: "khoa-hoc-tieng-nhat-n2-cao-cap-thuong-mai",
};

// =========================================================================
// DATA STRUCTURES
// =========================================================================

export interface ExamQuestion {
  id: string;
  qNum: number;
  questionText: string;
  underlinedWord?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ExamItem {
  id: string;
  examNum: number;
  title: string;
  skillType: "KANJI" | "TỪ VỰNG" | "NGỮ PHÁP" | "TỔNG HỢP" | "NGẪU NHIÊN";
  questionCount: number;
  isFreeTrial: boolean;
  questions: ExamQuestion[];
}

export interface ExamLevelData {
  level: "N5" | "N4" | "N3" | "N2" | "N1";
  colorScheme: {
    bgCalendar: string;
    textCalendar: string;
    border: string;
  };
  dailyExam: {
    examNum: number;
    title: string;
    skillType: string;
    questions: ExamQuestion[];
  };
  exams: ExamItem[];
}

// =========================================================================
// DATASET: ĐỀ THI N5 (KHỚP 100% ẢNH 7 & ẢNH 8)
// =========================================================================

const N5_QUESTIONS_SAMPLE: ExamQuestion[] = [
  // CÂU 1 (ẢNH 8)
  {
    id: "q-exam-1",
    qNum: 1,
    questionText: "あしたの てんきは はれるでしょう。",
    underlinedWord: "あした",
    options: ["1 明日", "2 昨日", "3 今日", "4 朝日"],
    correctIndex: 0, // 1 明日
    explanation: "Từ 'あした' (ngày mai) được viết bằng Kanji là '明日'. '昨日' là きのう (hôm qua), '今日' là きょう (hôm nay).",
  },
  // CÂU 2 (ẢNH 8)
  {
    id: "q-exam-2",
    qNum: 2,
    questionText: "じぶんの ものには なまえを かいて ください。",
    underlinedWord: "かいて",
    options: ["1 書いて", "2 作いて", "3 買いて", "4 着いて"],
    correctIndex: 0, // 1 書いて
    explanation: "Động từ 'かいて' (hãy viết) bắt nguồn từ '書く' (かく - viết). '書いて' là thể て đúng. '買いて' sai (mua là 買って).",
  },
  // CÂU 3
  {
    id: "q-exam-3",
    qNum: 3,
    questionText: "まいあさ なにを のみますか。",
    underlinedWord: "のみます",
    options: ["1 飲みます", "2 食べます", "3 行きます", "4 見ます"],
    correctIndex: 0, // 1 飲みます
    explanation: "'のみます' (uống) viết là '飲みます'. '食べます' là ăn.",
  },
  // CÂU 4
  {
    id: "q-exam-4",
    qNum: 4,
    questionText: "えきまで バスで いきました。",
    underlinedWord: "いきました",
    options: ["1 行きました", "2 来ました", "3 帰りました", "4 買いました"],
    correctIndex: 0, // 1 行きました
    explanation: "'いきました' (đã đi) bắt nguồn từ động từ '行く' (いく - đi), viết là '行きました'.",
  },
];

// 18 ĐỀ ĐÃ MỞ (ẢNH 7: ĐỀ 1..18, ĐỀ 1-3 MỞ, ĐỀ 4..18 KHÓA)
const N5_EXAMS_LIST: ExamItem[] = [
  { id: "ex-1", examNum: 1, title: "ĐỀ 1", skillType: "KANJI", questionCount: 20, isFreeTrial: true, questions: N5_QUESTIONS_SAMPLE },
  { id: "ex-2", examNum: 2, title: "ĐỀ 2", skillType: "TỪ VỰNG", questionCount: 20, isFreeTrial: true, questions: N5_QUESTIONS_SAMPLE },
  { id: "ex-3", examNum: 3, title: "ĐỀ 3", skillType: "NGỮ PHÁP", questionCount: 20, isFreeTrial: true, questions: N5_QUESTIONS_SAMPLE },
  { id: "ex-4", examNum: 4, title: "ĐỀ 4", skillType: "KANJI", questionCount: 20, isFreeTrial: false, questions: N5_QUESTIONS_SAMPLE },
  { id: "ex-5", examNum: 5, title: "ĐỀ 5", skillType: "TỪ VỰNG", questionCount: 20, isFreeTrial: false, questions: N5_QUESTIONS_SAMPLE },
  { id: "ex-6", examNum: 6, title: "ĐỀ 6", skillType: "NGỮ PHÁP", questionCount: 20, isFreeTrial: false, questions: N5_QUESTIONS_SAMPLE },
  { id: "ex-7", examNum: 7, title: "ĐỀ 7", skillType: "KANJI", questionCount: 20, isFreeTrial: false, questions: N5_QUESTIONS_SAMPLE },
  { id: "ex-8", examNum: 8, title: "ĐỀ 8", skillType: "TỪ VỰNG", questionCount: 20, isFreeTrial: false, questions: N5_QUESTIONS_SAMPLE },
  { id: "ex-9", examNum: 9, title: "ĐỀ 9", skillType: "NGỮ PHÁP", questionCount: 20, isFreeTrial: false, questions: N5_QUESTIONS_SAMPLE },
  { id: "ex-10", examNum: 10, title: "ĐỀ 10", skillType: "KANJI", questionCount: 20, isFreeTrial: false, questions: N5_QUESTIONS_SAMPLE },
  { id: "ex-11", examNum: 11, title: "ĐỀ 11", skillType: "TỪ VỰNG", questionCount: 20, isFreeTrial: false, questions: N5_QUESTIONS_SAMPLE },
  { id: "ex-12", examNum: 12, title: "ĐỀ 12", skillType: "NGỮ PHÁP", questionCount: 20, isFreeTrial: false, questions: N5_QUESTIONS_SAMPLE },
  { id: "ex-13", examNum: 13, title: "ĐỀ 13", skillType: "KANJI", questionCount: 20, isFreeTrial: false, questions: N5_QUESTIONS_SAMPLE },
  { id: "ex-14", examNum: 14, title: "ĐỀ 14", skillType: "TỪ VỰNG", questionCount: 20, isFreeTrial: false, questions: N5_QUESTIONS_SAMPLE },
  { id: "ex-15", examNum: 15, title: "ĐỀ 15", skillType: "NGỮ PHÁP", questionCount: 20, isFreeTrial: false, questions: N5_QUESTIONS_SAMPLE },
  { id: "ex-16", examNum: 16, title: "ĐỀ 16", skillType: "KANJI", questionCount: 20, isFreeTrial: false, questions: N5_QUESTIONS_SAMPLE },
  { id: "ex-17", examNum: 17, title: "ĐỀ 17", skillType: "TỪ VỰNG", questionCount: 20, isFreeTrial: false, questions: N5_QUESTIONS_SAMPLE },
  { id: "ex-18", examNum: 18, title: "ĐỀ 18", skillType: "TỔNG HỢP", questionCount: 20, isFreeTrial: false, questions: N5_QUESTIONS_SAMPLE },
];

const LEVEL_EXAM_DATA: Record<string, ExamLevelData> = {
  N5: {
    level: "N5",
    colorScheme: { bgCalendar: "bg-emerald-600", textCalendar: "text-emerald-700", border: "border-emerald-500" },
    dailyExam: { examNum: 80, title: "ĐỀ 80 - KANJI N5", skillType: "KANJI", questions: N5_QUESTIONS_SAMPLE },
    exams: N5_EXAMS_LIST,
  },
  N4: {
    level: "N4",
    colorScheme: { bgCalendar: "bg-sky-600", textCalendar: "text-sky-700", border: "border-sky-500" },
    dailyExam: { examNum: 75, title: "ĐỀ 75 - TỪ VỰNG N4", skillType: "TỪ VỰNG", questions: N5_QUESTIONS_SAMPLE },
    exams: N5_EXAMS_LIST,
  },
  N3: {
    level: "N3",
    colorScheme: { bgCalendar: "bg-indigo-600", textCalendar: "text-indigo-700", border: "border-indigo-500" },
    dailyExam: { examNum: 60, title: "ĐỀ 60 - NGỮ PHÁP N3", skillType: "NGỮ PHÁP", questions: N5_QUESTIONS_SAMPLE },
    exams: N5_EXAMS_LIST,
  },
  N2: {
    level: "N2",
    colorScheme: { bgCalendar: "bg-amber-600", textCalendar: "text-amber-700", border: "border-amber-500" },
    dailyExam: { examNum: 55, title: "ĐỀ 55 - KANJI N2", skillType: "KANJI", questions: N5_QUESTIONS_SAMPLE },
    exams: N5_EXAMS_LIST,
  },
  N1: {
    level: "N1",
    colorScheme: { bgCalendar: "bg-rose-600", textCalendar: "text-rose-700", border: "border-rose-500" },
    dailyExam: { examNum: 50, title: "ĐỀ 50 - KANJI N1", skillType: "KANJI", questions: N5_QUESTIONS_SAMPLE },
    exams: N5_EXAMS_LIST,
  },
};

export type LuyendeMode = "DE_NGAN" | "DE_CHUAN" | "SACH" | "NGAU_NHIEN";

type LuyendeView =
  | "MODE_HUB"        // Ảnh 5: 4 dạng luyện đề (Đề ngắn, Đề chuẩn JLPT, Sách luyện đề, Đề ngẫu nhiên)
  | "LEVEL_SELECTOR"  // Ảnh 6: Chọn cấp độ N5..N1 cho Đề ngắn mỗi ngày
  | "EXAM_LIST"       // Ảnh 7: Đề hôm nay + Lưới đề đã mở (Đề 1..18 có khóa)
  | "TEST_RUNNER";    // Ảnh 8: Màn hình làm đề thi có Nộp bài, Bút vẽ, Tiến độ


const EXAM_MODE_ITEMS = [
  {
    mode: "DE_NGAN" as const,
    code: "ĐỀ NGẮN",
    title: "Đề ngắn mỗi ngày",
    subtitle: "15-20 câu ngắn mỗi ngày • Rèn luyện phản xạ nhanh",
    desc: "Mỗi ngày một đề thi ngắn mới, làm nhanh 10-15 phút trong giờ giải lao để tích lũy kiến thức bền bỉ.",
    statsTag: "80+ đề thi có sẵn",
    colorAccent: "#5B51D8",
    bgArtwork: "from-[#EDEAF9] to-[#E5E0F5] dark:from-[#262233] dark:to-[#1E1A29]",
    iconType: "fuji",
  },
  {
    mode: "DE_CHUAN" as const,
    code: "JLPT CHUẨN",
    title: "Đề chuẩn format JLPT",
    subtitle: "Cấu trúc đề thật 100% • Áp lực thời gian thực tế",
    desc: "Mô phỏng chân thực bài thi JLPT chính thức với đồng hồ đếm ngược, phân chia theo từng mondai chuẩn.",
    statsTag: "Đề thi thật các năm",
    colorAccent: "#C85A78",
    bgArtwork: "from-[#FCECEF] to-[#F9E2E7] dark:from-[#332228] dark:to-[#2A1A20]",
    iconType: "torii",
  },
  {
    mode: "SACH" as const,
    code: "SÁCH ĐỀ",
    title: "Theo sách luyện đề",
    subtitle: "Shinkanzen Master • Somatome • Try! • Mimikara",
    desc: "Hệ thống hóa toàn bộ các dạng bài tập thực chiến từ các bộ sách ôn thi JLPT danh tiếng nhất Nhật Bản.",
    statsTag: "4 bộ giáo trình kinh điển",
    colorAccent: "#3A8B78",
    bgArtwork: "from-[#EBF5F3] to-[#E0EEEB] dark:from-[#1E2E2A] dark:to-[#172421]",
    iconType: "pagoda",
  },
  {
    mode: "NGAU_NHIEN" as const,
    code: "NGẪU NHIÊN",
    title: "Đề ngẫu nhiên từ kho câu hỏi",
    subtitle: "Tạo đề tùy biến • Ngân hàng 20.000+ câu hỏi",
    desc: "Thuật toán trộn câu hỏi thông minh giúp bạn kiểm tra toàn diện kiến thức mà không bị học tủ hay đoán đề.",
    statsTag: "Không giới hạn số lần",
    colorAccent: "#C07A28",
    bgArtwork: "from-[#FEF5E7] to-[#FCE8CE] dark:from-[#332B1E] dark:to-[#2A2215]",
    iconType: "castle",
  },
];

function LuyendeContent({ initialLevel }: { initialLevel?: string | null }) {
  const { user, startDemoSession } = useAuth();
  const { isLevelApproved, getLevelStatus } = useEnrollments();

  const validLevel = useMemo(() => {
    if (!initialLevel) return "N5";
    const up = initialLevel.toUpperCase();
    if (["N5", "N4", "N3", "N2", "N1"].includes(up)) {
      return up as "N5" | "N4" | "N3" | "N2" | "N1";
    }
    return "N5";
  }, [initialLevel]);

  const [currentView, setCurrentView] = useState<LuyendeView>(initialLevel ? "EXAM_LIST" : "MODE_HUB");
  const [selectedMode, setSelectedMode] = useState<LuyendeMode>("DE_NGAN");
  const [selectedLevel, setSelectedLevel] = useState<"N5" | "N4" | "N3" | "N2" | "N1">(validLevel);
  const [currentExam, setCurrentExam] = useState<ExamItem>(N5_EXAMS_LIST[0]);

  // Filter Tabs on Exam List (Ảnh 7: Tất cả 79 | Chưa làm 79 | Đã làm 0)
  const [examFilter, setExamFilter] = useState<"ALL" | "UNFINISHED" | "FINISHED">("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // User answers & submission
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [finishedExams, setFinishedExams] = useState<Record<string, boolean>>({});

  // Top Bar Tools on Runner (Ảnh 8)
  const [isPenActive, setIsPenActive] = useState(false);
  const [showProgressDrawer, setShowProgressDrawer] = useState(false);

  // Lock Modal State
  const [showLockModal, setShowLockModal] = useState(false);
  const [lockedExamTarget, setLockedExamTarget] = useState<number>(1);
  const [subscriptionModalOpen, setSubscriptionModalOpen] = useState(false);
  const isTeacher = user?.role === "TEACHER" || user?.role === "ADMIN";
  const isApproved = isLevelApproved(selectedLevel);
  const isDemoN5 = !!user?.isDemo && selectedLevel === "N5";
  const isExamAccessible = (examNum: number) =>
    isTeacher || isApproved || (selectedLevel === "N5" && examNum <= 1) || (isDemoN5 && examNum <= 2);
  const isLevelUnlocked = isTeacher || isApproved;
  const effectiveView = !isExamAccessible(currentExam.examNum) && currentView === "TEST_RUNNER" ? "EXAM_LIST" : currentView;

  // Mistakes retake list
  const [mistakeList, setMistakeList] = useState<ExamQuestion[]>([]);

  // Canvas drawing ref
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isPenActive) return;
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#EF4444";
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !isPenActive) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const activeLevelData = LEVEL_EXAM_DATA[selectedLevel] || LEVEL_EXAM_DATA.N5;

  const handleStartExam = (exam: ExamItem) => {
    if (isExamAccessible(exam.examNum)) {
      setCurrentExam(exam);
      setUserAnswers({});
      setIsSubmitted(false);
      clearCanvas();
      setCurrentView("TEST_RUNNER");
    } else {
      setLockedExamTarget(exam.examNum);
      setShowLockModal(true);
    }
  };

  const handleStartDailyExam = () => {
    const dailyNum = activeLevelData.dailyExam.examNum;
    if (!isExamAccessible(dailyNum)) {
      setLockedExamTarget(dailyNum);
      setShowLockModal(true);
      return;
    }
    const dailyItem: ExamItem = {
      id: "daily-today",
      examNum: activeLevelData.dailyExam.examNum,
      title: activeLevelData.dailyExam.title,
      skillType: "KANJI",
      questionCount: activeLevelData.dailyExam.questions.length,
      isFreeTrial: true,
      questions: activeLevelData.dailyExam.questions,
    };
    handleStartExam(dailyItem);
  };

  const handleSubmitExam = () => {
    setIsSubmitted(true);
    setFinishedExams((prev) => ({
      ...prev,
      [`${selectedLevel}-${currentExam.examNum}`]: true,
    }));

    // Record mistakes
    const mistakes: ExamQuestion[] = [];
    currentExam.questions.forEach((q) => {
      if (userAnswers[q.id] !== q.correctIndex) {
        mistakes.push(q);
      }
    });
    setMistakeList(mistakes);
  };

  const handleRetakeMistakes = () => {
    if (mistakeList.length === 0) {
      alert("Bạn chưa có câu làm sai nào trong phiên này!");
      return;
    }
    const mistakeExam: ExamItem = {
      id: "exam-mistakes",
      examNum: 999,
      title: "LÀM LẠI CÂU SAI",
      skillType: "TỔNG HỢP",
      questionCount: mistakeList.length,
      isFreeTrial: true,
      questions: mistakeList,
    };
    handleStartExam(mistakeExam);
  };

  const modeExams = useMemo<ExamItem[]>(() => {
    const base = activeLevelData.exams;
    if (selectedMode === "DE_CHUAN") {
      return base.map((ex, i) => ({
        ...ex,
        title: i % 2 === 0 ? `ĐỀ THẬT 12/202${3 - Math.floor(i / 4)}` : `DỰ BỊ CHUẨN #${i + 1}`,
        skillType: "TỔNG HỢP" as const,
      }));
    }
    if (selectedMode === "SACH") {
      const books = ["SHINKANZEN", "SOMATOME", "TRY!", "MIMIKARA"];
      return base.map((ex, i) => ({
        ...ex,
        title: `${books[i % books.length]} ĐỀ #${Math.floor(i / books.length) + 1}`,
        skillType: ex.skillType,
      }));
    }
    if (selectedMode === "NGAU_NHIEN") {
      return base.map((ex, i) => ({
        ...ex,
        title: `RANDOM #${String(i + 1).padStart(2, "0")}`,
        skillType: "NGẪU NHIÊN" as const,
      }));
    }
    return base;
  }, [activeLevelData.exams, selectedMode]);

  const filteredExams = modeExams.filter((ex) => {
    const isDone = finishedExams[`${selectedLevel}-${ex.examNum}`];
    if (examFilter === "UNFINISHED") return !isDone;
    if (examFilter === "FINISHED") return isDone;
    return true;
  });

  return (
    <div className="min-h-screen bg-[#FAF7F2] dark:bg-[#1A161F] text-[#1E293B] dark:text-[#F1F5F9] flex flex-col font-sans transition-colors">
      <Navbar />

      <main className="flex-1 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-8">

          {/* ========================================================================= */}
          {/* 1. VIEW: MODE HUB (TƯƠNG TỰ TỪ VỰNG, NGỮ PHÁP, ĐỌC HIỂU)                 */}
          {/* ========================================================================= */}
          {currentView === "MODE_HUB" && (
            <div className="space-y-6">
              {/* Header Box: Tiêu đề, Kanji Flash Badges, Không bo góc tròn */}
              <div className="bg-white dark:bg-[#221E26] border border-[#F2D0D6] dark:border-[#3D3645] p-6 sm:p-8 rounded-none shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-6 transition-colors">
                <div>
                  <div className="flex items-center gap-3">
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--ink)] tracking-tight">
                      Luyện đề
                    </h1>
                    <span className="text-2xl sm:text-3xl font-bold text-[#CF9556] dark:text-[#E5A862] font-jp">
                      問題演習
                    </span>
                  </div>
                  <p className="text-sm text-[var(--ink-2)] mt-2 leading-relaxed max-w-xl">
                    Hệ thống đề thi thử JLPT bám sát cấu trúc đề thật, phân bổ thời gian thực tế và chấm điểm tự động kèm lời giải chi tiết.
                  </p>
                  <div className="mt-3 flex items-center gap-2 text-xs font-bold text-[#CF9556]">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Biên soạn: Hau Huynh</span>
                  </div>
                </div>

                {/* 5 Kanji Badges */}
                <div className="flex items-center gap-2 sm:gap-2.5 flex-nowrap shrink-0">
                  {[
                    { kanji: "練", color: "text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-900/50" },
                    { kanji: "習", color: "text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900/50" },
                    { kanji: "試", color: "text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50" },
                    { kanji: "験", color: "text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-900/50" },
                    { kanji: "問", color: "text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-900/50" },
                  ].map((k, idx) => (
                    <div
                      key={idx}
                      className={`w-11 h-11 sm:w-12 sm:h-12 bg-[#F7F5EF]/60 dark:bg-[#2D2833] border ${k.color} rounded-none flex items-center justify-center font-bold text-lg sm:text-xl font-jp shadow-2xs`}
                    >
                      {k.kanji}
                    </div>
                  ))}
                </div>
              </div>

              {/* Thanh tìm kiếm: Không bo góc tròn, phím tắt / */}
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#CF9556]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm khoá theo mã hoặc tên đề thi..."
                  className="w-full pl-11 pr-12 py-3.5 bg-white dark:bg-[#221E26] border border-[#F2D0D6] dark:border-[#3D3645] rounded-none text-sm text-[var(--ink)] placeholder:text-[var(--ink-3)] focus:border-[#CF9556] focus:outline-none shadow-2xs transition-colors"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 px-2 py-0.5 bg-[#F7F5EF] dark:bg-[#2D2833] border border-[#F2D0D6] dark:border-[#3D3645] text-xs font-mono text-[var(--ink-2)] rounded-none">
                  /
                </span>
              </div>

              {/* Special Topic: Banner Đặc biệt */}
              <div
                onClick={() => {
                  setSelectedMode("DE_CHUAN");
                  setCurrentView("LEVEL_SELECTOR");
                }}
                className="bg-white dark:bg-[#221E26] border border-[#F2D0D6] dark:border-[#3D3645] hover:border-[#CF9556] dark:hover:border-[#CF9556] p-4 sm:p-5 rounded-none shadow-2xs transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-[#F7F5EF] dark:bg-[#2D2833] border border-[#F2D0D6] dark:border-[#423847] text-[#CF9556] flex items-center justify-center font-bold text-sm shrink-0">
                    📖 模試
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-[#CF9556]/15 text-[#CF9556] text-[10px] font-extrabold uppercase tracking-wider">
                        Đặc biệt
                      </span>
                      <h4 className="text-base sm:text-lg font-bold text-[var(--ink)] group-hover:text-[#CF9556] transition-colors">
                        Thi thử JLPT online bấm giờ thực tế cùng Sensei
                      </h4>
                    </div>
                    <p className="text-xs text-[var(--ink-2)] mt-0.5">
                      100% format đề thi chính thức, mô phỏng áp lực phòng thi và phân tích đáp án chi tiết sau khi nộp bài
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs font-bold text-[#CF9556] group-hover:translate-x-1 transition-transform shrink-0">
                  <span>Học miễn phí ngay</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>

              {/* Danh sách 4 dạng luyện đề dạng thẻ ngang */}
              <div className="space-y-4">
                {EXAM_MODE_ITEMS.filter(
                  (m) =>
                    m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    m.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    m.subtitle.toLowerCase().includes(searchQuery.toLowerCase())
                ).map((m) => (
                  <div
                    key={m.mode}
                    onClick={() => {
                      setSelectedMode(m.mode);
                      setCurrentView("LEVEL_SELECTOR");
                    }}
                    className="bg-white dark:bg-[#221E26] border border-[#F2D0D6] dark:border-[#3D3645] hover:border-[#CF9556] dark:hover:border-[#CF9556] rounded-none shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col md:flex-row items-stretch md:items-center justify-between overflow-hidden group"
                  >
                    {/* Left Banner Artwork & Code */}
                    <div className={`relative w-full md:w-64 h-28 md:h-28 bg-gradient-to-br ${m.bgArtwork} flex items-center justify-center overflow-hidden shrink-0 border-b md:border-b-0 md:border-r border-[#F2D0D6]/60 dark:border-[#3D3645]`}>
                      <div className="absolute inset-0 opacity-25 flex items-center justify-center pointer-events-none">
                        {m.iconType === "fuji" && (
                          <svg className="w-full h-full text-indigo-700" viewBox="0 0 200 100" fill="currentColor">
                            <circle cx="150" cy="35" r="22" fill="#E53E3E" opacity="0.8" />
                            <path d="M10,100 L75,35 L95,20 L115,20 L135,35 L200,100 Z" />
                          </svg>
                        )}
                        {m.iconType === "torii" && (
                          <svg className="w-24 h-24 text-rose-700" viewBox="0 0 100 100" fill="currentColor">
                            <path d="M5,20 C30,15 70,15 95,20 L92,26 C70,22 30,22 8,26 Z" />
                            <rect x="15" y="32" width="70" height="5" />
                            <rect x="25" y="22" width="7" height="75" />
                            <rect x="68" y="22" width="7" height="75" />
                            <rect x="46" y="22" width="8" height="12" />
                          </svg>
                        )}
                        {m.iconType === "pagoda" && (
                          <svg className="w-24 h-24 text-teal-700" viewBox="0 0 100 100" fill="currentColor">
                            <rect x="48" y="5" width="4" height="20" />
                            <path d="M30,35 L50,22 L70,35 Z M25,52 L50,38 L75,52 Z M20,70 L50,54 L80,70 Z" />
                            <rect x="35" y="70" width="30" height="25" />
                          </svg>
                        )}
                        {m.iconType === "castle" && (
                          <svg className="w-24 h-24 text-amber-700" viewBox="0 0 100 100" fill="currentColor">
                            <circle cx="140" cy="35" r="20" fill="#E53E3E" opacity="0.7" />
                            <path d="M25,40 L50,25 L75,40 Z M20,60 L50,45 L80,60 Z" />
                            <rect x="30" y="60" width="40" height="35" />
                          </svg>
                        )}
                      </div>

                      <div className="relative z-10 text-2xl sm:text-3xl font-black tracking-wider text-[var(--ink)] font-mono">
                        {m.code}
                      </div>
                    </div>

                    {/* Middle Details: Title, Level Subtitle & Badges */}
                    <div className="flex-1 p-5 sm:px-6 sm:py-4 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-xl sm:text-2xl font-bold text-[var(--ink)] group-hover:text-[#CF9556] transition-colors">
                          {m.title}
                        </h3>
                        <span className="text-xs font-semibold text-[var(--ink-2)]">
                          • {m.subtitle}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--ink-2)] leading-relaxed">
                        {m.desc}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F7F5EF] dark:bg-[#2D2833] border border-[#F2D0D6] dark:border-[#423847] text-xs font-bold text-[var(--ink)] rounded-none">
                          <span className="font-extrabold text-[#CF9556]">{m.statsTag}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F7F5EF] dark:bg-[#2D2833] border border-[#F2D0D6] dark:border-[#423847] text-xs font-bold text-[#CF9556] rounded-none">
                          Biên soạn: Hau Huynh
                        </span>
                      </div>
                    </div>

                    {/* Right Action Button */}
                    <div className="p-4 sm:pr-8 flex items-center justify-end">
                      <div
                        style={{ backgroundColor: m.colorAccent }}
                        className="w-11 h-11 sm:w-12 sm:h-12 rounded-none text-white flex items-center justify-center shadow-xs transition-transform group-hover:scale-105"
                      >
                        <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* LÀM LẠI CÂU SAI BUTTON */}
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={handleRetakeMistakes}
                  className="px-6 py-2.5 rounded-none bg-white dark:bg-[#221E26] border border-[#CBD5E1] dark:border-[#3D3645] hover:bg-[#F8FAFC] dark:hover:bg-[#2D2833] text-[#2563EB] dark:text-[#60A5FA] font-black text-xs sm:text-sm flex items-center gap-2 shadow-2xs transition-all cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-blue-600" />
                  <span>LÀM LẠI CÂU SAI ({mistakeList.length})</span>
                </button>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 2. VIEW: LEVEL SELECTOR                                                   */}
          {/* ========================================================================= */}
          {currentView === "LEVEL_SELECTOR" && (
            <div className="space-y-10">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentView("MODE_HUB")}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-none text-xs font-black text-[#2563EB] bg-[#EFF6FF] dark:bg-blue-950/40 hover:bg-[#DBEAFE] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Quay lại trang đề</span>
                </button>
                <div className="text-xs font-bold text-[#64748B]">
                  Biên soạn: <strong>Hau Huynh</strong>
                </div>
              </div>

              {/* Title based on selectedMode */}
              <div className="text-center space-y-2">
                <h2 className="text-4xl sm:text-5xl font-black text-[#1E3A8A] dark:text-[#93C5FD] tracking-tight">
                  {selectedMode === "DE_CHUAN" ? "ĐỀ THI CHUẨN JLPT" :
                   selectedMode === "SACH" ? "SÁCH LUYỆN ĐỀ JLPT" :
                   selectedMode === "NGAU_NHIEN" ? "LUYỆN ĐỀ NGẪU NHIÊN" : "ĐỀ NGẮN MỖI NGÀY"}
                </h2>
                <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
                  {selectedMode === "DE_CHUAN" ? "Cấu trúc đề chuẩn 100% bám sát format đề thi thật." :
                   selectedMode === "SACH" ? "Tổng hợp từ Shinkanzen, Somatome, Try! và Mimikara." :
                   selectedMode === "NGAU_NHIEN" ? "Xáo trộn ngẫu nhiên từ kho 20.000 câu hỏi đề thi." : "Mỗi ngày một đề mới, làm trong lúc giải lao."}
                </p>
                {/* Social proof */}
                <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 pt-1">
                  <Users className="w-4 h-4 text-emerald-600" />
                  <span>Hôm nay có 393 bạn đã làm bài!</span>
                </div>
              </div>

              {/* 5 Level Cards: N5, N4, N3, N2, N1 */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 max-w-4xl mx-auto">
                {(["N5", "N4", "N3", "N2", "N1"] as const).map((lvl) => {
                  const isSel = selectedLevel === lvl;
                  return (
                    <div
                      key={lvl}
                      onClick={() => {
                        setSelectedLevel(lvl);
                        setCurrentView("EXAM_LIST");
                      }}
                      className={`bg-white dark:bg-[#252028] rounded-none p-6 border transition-all cursor-pointer flex flex-col items-center justify-center space-y-4 group ${
                        isSel
                          ? "border-[#2563EB] shadow-lg ring-2 ring-blue-400/20"
                          : "border-[#F2D0D6]/80 dark:border-[#423847] shadow-2xs hover:shadow-md hover:border-[#CF9556]"
                      }`}
                    >
                      {/* Calendar Icon */}
                      <div className="relative w-16 h-18 rounded-none bg-[#FAF8F5] dark:bg-[#2D2833] border border-[#F2D0D6]/70 dark:border-[#423847] flex flex-col items-center justify-between p-2 group-hover:scale-105 transition-transform">
                        <div className={`w-full py-0.5 rounded-none text-[8px] font-black uppercase text-white ${
                          lvl === "N5" ? "bg-emerald-600" :
                          lvl === "N4" ? "bg-sky-600" :
                          lvl === "N3" ? "bg-indigo-600" :
                          lvl === "N2" ? "bg-amber-600" : "bg-rose-600"
                        }`}>
                          HÔM NAY
                        </div>
                        <div className="grid grid-cols-3 gap-1 w-full px-1 my-auto">
                          <span className="w-2 h-2 rounded-xs bg-slate-200 dark:bg-slate-700" />
                          <span className="w-2 h-2 rounded-xs bg-slate-200 dark:bg-slate-700" />
                          <span className="w-2 h-2 rounded-xs bg-slate-200 dark:bg-slate-700" />
                          <span className="w-2 h-2 rounded-xs bg-slate-200 dark:bg-slate-700" />
                          <span className="w-2 h-2 rounded-xs bg-blue-500" />
                          <span className="w-2 h-2 rounded-xs bg-slate-200 dark:bg-slate-700" />
                        </div>
                      </div>

                      <div className="text-xl sm:text-2xl font-black text-slate-800 dark:text-slate-100">
                        {lvl}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 3. VIEW: EXAM LIST (ĐỀ HÔM NAY + ĐỀ ĐÃ MỞ - ẢNH 7)                         */}
          {/* ========================================================================= */}
          {currentView === "EXAM_LIST" && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCurrentView("LEVEL_SELECTOR")}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-none text-xs font-black text-[#2563EB] bg-[#EFF6FF] hover:bg-[#DBEAFE] transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Chọn cấp độ khác</span>
                  </button>

                  {/* Contextual Level Switcher */}
                  <div className="flex items-center gap-1 overflow-x-auto">
                    {(["N5", "N4", "N3", "N2", "N1"] as const).map((lvl) => {
                      const isAct = lvl === selectedLevel;
                      return (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setSelectedLevel(lvl)}
                          className={`px-3 py-1.5 rounded-none text-xs font-bold transition-all shrink-0 cursor-pointer ${
                            isAct
                              ? "bg-[#1E3A8A] text-white shadow-xs"
                              : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
                          }`}
                        >
                          {lvl}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="text-xs font-bold text-[#64748B]">
                  Biên soạn: <strong>Hau Huynh</strong>
                </div>
              </div>

              {/* FEATURED CARD */}
              <div className="max-w-4xl mx-auto bg-gradient-to-r from-[#D1FAE5] to-[#E0F2FE] dark:from-[#064E3B]/40 dark:to-[#0C4A6E]/40 rounded-none p-6 sm:p-8 border border-emerald-200 dark:border-emerald-800/50 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden">
                <div className="space-y-3 text-center sm:text-left">
                  <div className="flex items-center gap-2 justify-center sm:justify-start">
                    <span className="px-3 py-1 rounded-none bg-white/80 dark:bg-[#1E1A22]/80 text-emerald-800 dark:text-emerald-300 text-xs font-black flex items-center gap-1 shadow-2xs">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      {selectedMode === "DE_CHUAN" ? "ĐỀ THI MẪU CHUẨN" :
                       selectedMode === "SACH" ? "SÁCH TIÊU BIỂU" :
                       selectedMode === "NGAU_NHIEN" ? "RANDOM ĐỀ" : "ĐỀ HÔM NAY"}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-none bg-emerald-600 text-white text-xs font-black">
                      {selectedLevel}
                    </span>
                  </div>

                  <h3 className="text-3xl sm:text-4xl font-black text-emerald-950 dark:text-emerald-100">
                    {selectedMode === "DE_CHUAN" ? `ĐỀ THI THỬ CHUẨN JLPT ${selectedLevel}` :
                     selectedMode === "SACH" ? `SHINKANZEN MASTER ${selectedLevel} ĐỀ #1` :
                     selectedMode === "NGAU_NHIEN" ? `BỘ ĐỀ PHẢN XẠ RANDOM ${selectedLevel}` :
                     activeLevelData.dailyExam.title}
                  </h3>

                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300 justify-center sm:justify-start">
                    <Clock className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                    <span>Chưa làm</span>
                  </div>
                </div>

                {/* Làm bài button */}
                <button
                  type="button"
                  onClick={handleStartDailyExam}
                  className="px-8 py-3.5 rounded-none bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-md transition-transform hover:scale-105 cursor-pointer whitespace-nowrap"
                >
                  Làm bài &gt;
                </button>
              </div>

              {/* SECTION: ĐỀ ĐÃ MỞ (ẢNH 7) */}
              <div className="max-w-4xl mx-auto space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h4 className="text-base font-black text-slate-800 uppercase tracking-wider">
                    ĐỀ ĐÃ MỞ
                  </h4>

                  {/* Filter Tabs (Ảnh 7: Tất cả 79 | Chưa làm 79 | Đã làm 0) */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setExamFilter("ALL")}
                      className={`px-3 py-1.5 rounded-none text-xs font-black transition-all cursor-pointer ${
                        examFilter === "ALL"
                          ? "bg-[#2563EB] text-white shadow-xs"
                          : "bg-white text-slate-600 border border-slate-200"
                      }`}
                    >
                      Tất cả 79
                    </button>
                    <button
                      type="button"
                      onClick={() => setExamFilter("UNFINISHED")}
                      className={`px-3 py-1.5 rounded-none text-xs font-black transition-all cursor-pointer ${
                        examFilter === "UNFINISHED"
                          ? "bg-[#2563EB] text-white shadow-xs"
                          : "bg-white text-slate-600 border border-slate-200"
                      }`}
                    >
                      Chưa làm 79
                    </button>
                    <button
                      type="button"
                      onClick={() => setExamFilter("FINISHED")}
                      className={`px-3 py-1.5 rounded-none text-xs font-black transition-all cursor-pointer ${
                        examFilter === "FINISHED"
                          ? "bg-[#2563EB] text-white shadow-xs"
                          : "bg-white text-slate-600 border border-slate-200"
                      }`}
                    >
                      Đã làm 0
                    </button>
                  </div>
                </div>

                {/* Strict Lock Alert Banner when user not approved */}
                {!isLevelUnlocked && (
                  <div className="bg-amber-50 border border-amber-200 rounded-none p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-amber-900 mb-4">
                    <div className="flex items-center gap-2">
                      <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>
                        Khóa học <strong>{selectedLevel}</strong> chưa được kích hoạt. Bạn cần đăng ký khóa học và chờ Giáo viên phê duyệt để vào học.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setLockedExamTarget(1);
                        setShowLockModal(true);
                      }}
                      className="shrink-0 px-3 py-1.5 rounded-none bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs"
                    >
                      Xem yêu cầu mở khóa
                    </button>
                  </div>
                )}

                {/* Grid 18 Đề thi (Ảnh 7: ĐỀ 1..18) */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3.5 sm:gap-4">
                  {filteredExams.map((exam) => {
                    const isLocked = !isExamAccessible(exam.examNum);
                    const isDemoTrial = isDemoN5 && exam.examNum <= 2;
                    const isDone = finishedExams[`${selectedLevel}-${exam.examNum}`];

                    return (
                      <div
                        key={exam.id}
                        onClick={() => handleStartExam(exam)}
                        className={`relative bg-white dark:bg-[#252028] rounded-none p-4 sm:p-5 border shadow-2xs transition-all cursor-pointer text-center space-y-1 group ${
                          isLocked
                            ? "border-[#F2D0D6]/60 dark:border-[#3D3645] bg-[#FAF8F5]/80 dark:bg-[#201C24] hover:border-amber-400"
                            : isDone
                            ? "border-emerald-300 dark:border-emerald-800 bg-emerald-50/30 dark:bg-emerald-950/20"
                            : "border-[#F2D0D6]/80 dark:border-[#423847] hover:shadow-md hover:border-[#CF9556]"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black uppercase text-[#64748B] tracking-wider">
                            ĐỀ
                          </span>
                          {isLocked ? (
                            <span className="text-amber-600 bg-amber-50 p-1 rounded-none" title="Cần tài khoản học viên">
                              <Lock className="w-3.5 h-3.5" />
                            </span>
                          ) : isDemoTrial ? (
                            <span className="text-[9px] font-bold text-amber-600 bg-amber-50 px-1 py-0.5 rounded-none">
                              Demo
                            </span>
                          ) : isDone ? (
                            <span className="text-[9px] font-bold text-emerald-700 bg-emerald-100 px-1 py-0.5 rounded-none">
                              Đã làm
                            </span>
                          ) : (
                            <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1 py-0.5 rounded-none">
                              Mở
                            </span>
                          )}
                        </div>

                        <div className={`text-2xl sm:text-3xl font-black transition-all ${
                          isLocked ? "text-slate-400 group-hover:text-amber-600" : "text-[#2563EB] group-hover:scale-105"
                        }`}>
                          {exam.examNum}
                        </div>

                        <div className="text-[11px] font-bold text-[#64748B] pt-0.5 uppercase">
                          {exam.skillType}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 4. VIEW: TEST RUNNER (MÀN HÌNH LÀM ĐỀ THI - ẢNH 8)                         */}
          {/* ========================================================================= */}
          {effectiveView === "TEST_RUNNER" && (
            <div className="space-y-6 relative">
              {/* Top Header Bar: ← | NỘP BÀI | BÚT VẼ | TIẾN ĐỘ (Ảnh 8) */}
              <div className="sticky top-16 z-30 bg-white/95 backdrop-blur-xs py-3 px-4 rounded-none border border-slate-200 shadow-sm flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentView("EXAM_LIST")}
                  className="p-2 rounded-none hover:bg-slate-100 text-slate-600 cursor-pointer"
                  title="Quay lại danh sách đề"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>

                {/* NỘP BÀI BUTTON (Ảnh 8) */}
                <button
                  type="button"
                  onClick={handleSubmitExam}
                  className="px-6 py-2 rounded-none bg-[#4338CA] hover:bg-[#3730A3] text-white font-black text-xs sm:text-sm shadow-md cursor-pointer tracking-wider"
                >
                  NỘP BÀI
                </button>

                <div className="flex items-center gap-3">
                  {/* BÚT VẼ */}
                  <button
                    type="button"
                    onClick={() => setIsPenActive(!isPenActive)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-none text-xs font-bold transition-all cursor-pointer ${
                      isPenActive ? "bg-red-500 text-white shadow-xs" : "hover:bg-slate-100 text-slate-700"
                    }`}
                  >
                    <Pencil className="w-4 h-4 text-blue-600" />
                    <span className="hidden sm:inline">BÚT VẼ</span>
                  </button>

                  {/* TIẾN ĐỘ */}
                  <button
                    type="button"
                    onClick={() => setShowProgressDrawer(!showProgressDrawer)}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-none hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                  >
                    <LayoutGrid className="w-4 h-4 text-blue-600" />
                    <span className="hidden sm:inline">TIẾN ĐỘ</span>
                  </button>
                </div>
              </div>

              {/* Subheader: ĐỀ 1 - KANJI N5 | N5 | 20 câu (Ảnh 8) */}
              <div className="text-center space-y-1">
                <h3 className="text-2xl sm:text-3xl font-bold font-jp text-[#1E3A8A] dark:text-white">
                  {currentExam.title} - {currentExam.skillType} {selectedLevel}
                </h3>
                <div className="flex items-center justify-center gap-2 pt-0.5">
                  <span className="px-3 py-0.5 bg-blue-100 text-blue-800 rounded-none text-xs font-black">
                    {selectedLevel}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    {currentExam.questions.length} câu
                  </span>
                </div>
              </div>

              {/* Canvas Overlay when Pen is active */}
              {isPenActive && (
                <div className="fixed inset-0 z-40 pointer-events-auto">
                  <canvas
                    ref={canvasRef}
                    width={typeof window !== "undefined" ? window.innerWidth : 1200}
                    height={typeof window !== "undefined" ? window.innerHeight : 1000}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    className="w-full h-full cursor-crosshair"
                  />
                  <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-white p-2 rounded-none shadow-xl border border-slate-200">
                    <button
                      type="button"
                      onClick={clearCanvas}
                      className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-none text-xs font-bold"
                    >
                      Xóa nét vẽ
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsPenActive(false)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-none text-xs font-bold"
                    >
                      Đóng bút
                    </button>
                  </div>
                </div>
              )}

              {/* QUESTION CARDS LIST (ẢNH 8) */}
              <div className="space-y-6 max-w-4xl mx-auto">
                {currentExam.questions.map((q) => {
                  const chosenOpt = userAnswers[q.id];

                  // Format question text with underlined word if present
                  let renderedQuestion: React.ReactNode = q.questionText;
                  if (q.underlinedWord && q.questionText.includes(q.underlinedWord)) {
                    const parts = q.questionText.split(q.underlinedWord);
                    renderedQuestion = (
                      <span>
                        {parts[0]}
                        <span className="text-[#2563EB] font-black underline underline-offset-4 decoration-2">
                          {q.underlinedWord}
                        </span>
                        {parts[1]}
                      </span>
                    );
                  }

                  return (
                    <div
                      key={q.id}
                      className="bg-white dark:bg-[#0c121d] rounded-none p-6 sm:p-7 shadow-sm border border-slate-200 dark:border-slate-800 space-y-4 text-slate-800 dark:text-white"
                    >
                      {/* Question Line: 1  あしたの てんきは はれるでしょう。 (Ảnh 8) */}
                      <div className="flex items-baseline gap-3">
                        <span className="w-7 h-7 rounded-none bg-slate-100 text-slate-600 flex items-center justify-center text-xs font-black flex-shrink-0">
                          {q.qNum}
                        </span>
                        <div className="text-base sm:text-lg font-bold font-jp text-slate-800 dark:text-white leading-snug">
                          {renderedQuestion}
                        </div>
                      </div>

                      {/* 4 Choices Grid (Ảnh 8: 2 hàng x 2 cột hoặc 4 hàng dọc) */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-10">
                        {q.options.map((opt, oi) => {
                          const isSelected = chosenOpt === oi;
                          const isCorrect = q.correctIndex === oi;

                          let optStyle = "bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-emerald-500 text-slate-800 dark:text-white font-jp";
                          if (isSelected) {
                            optStyle = "bg-blue-50 dark:bg-emerald-950/40 border-blue-500 dark:border-emerald-500 text-blue-900 dark:text-emerald-300 font-bold shadow-xs";
                          }

                          if (isSubmitted) {
                            if (isCorrect) {
                              optStyle = "bg-emerald-50 border-emerald-500 text-emerald-900 font-bold";
                            } else if (isSelected && !isCorrect) {
                              optStyle = "bg-rose-50 border-rose-500 text-rose-900 font-bold";
                            }
                          }

                          return (
                            <div
                              key={oi}
                              onClick={() => {
                                if (!isSubmitted) {
                                  setUserAnswers((prev) => ({
                                    ...prev,
                                    [q.id]: oi,
                                  }));
                                }
                              }}
                              className={`p-3.5 rounded-none border transition-all cursor-pointer text-sm sm:text-base flex items-center gap-3 ${optStyle}`}
                            >
                              <div className={`w-5 h-5 rounded-none border flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                                isSelected
                                  ? "border-blue-600 bg-blue-600 text-white"
                                  : "border-slate-300"
                              }`}>
                                {isSelected && "✓"}
                              </div>
                              <span>{opt}</span>
                            </div>
                          );
                        })}
                      </div>

                      {/* Explanation if submitted */}
                      {isSubmitted && (
                        <div className="ml-10 p-4 rounded-none bg-blue-50 border border-blue-100 text-xs sm:text-sm text-blue-950 space-y-1 animate-in fade-in">
                          <div className="font-black text-blue-800">GIẢI THÍCH CHI TIẾT:</div>
                          <p className="leading-relaxed">{q.explanation}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Progress Drawer */}
              {showProgressDrawer && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
                  <div className="bg-white dark:bg-[#0c121d] rounded-none p-6 shadow-2xl max-w-sm w-full space-y-4 border border-transparent dark:border-slate-800 text-slate-800 dark:text-white">
                    <div className="flex items-center justify-between border-b pb-2">
                      <h4 className="font-bold text-slate-800 dark:text-white">TIẾN ĐỘ LÀM BÀI</h4>
                      <button
                        type="button"
                        onClick={() => setShowProgressDrawer(false)}
                        className="p-1 rounded-none hover:bg-slate-100 text-slate-500"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-4 gap-2">
                      {currentExam.questions.map((q) => {
                        const done = userAnswers[q.id] !== undefined;
                        return (
                          <div
                            key={q.id}
                            className={`h-9 rounded-none flex items-center justify-center font-bold text-xs ${
                              done ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            Câu {q.qNum}
                          </div>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setShowProgressDrawer(false);
                        handleSubmitExam();
                      }}
                      className="w-full py-2.5 rounded-none bg-[#4338CA] text-white font-bold text-xs cursor-pointer"
                    >
                      Nộp bài ngay
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* LOCK MODAL DIALOG (KHI CLICK VÀO ĐỀ KHÓA)                                 */}
          {/* ========================================================================= */}
          {showLockModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
              <div className="relative w-full max-w-md bg-white rounded-none p-6 sm:p-7 shadow-2xl border border-amber-200 text-center space-y-4">
                <button
                  type="button"
                  onClick={() => setShowLockModal(false)}
                  className="absolute top-4 right-4 w-8 h-8 rounded-none bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="w-16 h-16 mx-auto rounded-none bg-amber-100 text-amber-700 flex items-center justify-center shadow-inner">
                  <Lock className="w-8 h-8" />
                </div>

                <div className="space-y-1">
                  <div className="inline-block px-3 py-1 rounded-none bg-amber-100 text-amber-900 text-xs font-bold">
                    ĐỀ {lockedExamTarget} ĐANG KHÓA
                  </div>
                  <h3 className="text-xl font-bold font-jp text-slate-800 dark:text-white">
                    {user?.isDemo ? "Giới Hạn Phiên Học Thử Demo" : "Cần Tài Khoản Học Viên Chính Thức"}
                  </h3>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed text-left bg-[#FBF9F4] p-3.5 rounded-none border border-amber-100">
                  {user?.isDemo ? (
                    <>
                      • <strong>Tài khoản Demo:</strong> Bạn đang ở phiên học thử Demo chỉ truy cập được <strong>Đề 1 và 2 N5</strong>.<br />
                      • Để làm tiếp Đề {lockedExamTarget} và mở khóa toàn bộ lộ trình, vui lòng <strong>Mua ngay khóa học chính thức</strong>.
                    </>
                  ) : (
                    <>
                      • <strong>Khóa học yêu cầu phê duyệt:</strong> Cần tài khoản học viên chính thức có đăng ký khóa học đã được <strong>Giáo viên phê duyệt</strong> để làm đề thi.<br />
                      • Học viên ở trạng thái <strong>Chờ duyệt (PENDING)</strong> hoặc <strong>Từ chối (REJECTED)</strong> sẽ không thể truy cập nội dung đề thi.
                    </>
                  )}
                </p>

                <div className="space-y-2 pt-1">
                  {!user ? (
                    <>
                      <Link
                        href="/login"
                        className="w-full py-3 px-4 rounded-none bg-linear-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2"
                      >
                        <LogIn className="w-4 h-4" />
                        Đăng nhập tài khoản học viên
                      </Link>
                      <button
                        type="button"
                        onClick={async () => {
                          await startDemoSession();
                          setShowLockModal(false);
                        }}
                        className="w-full py-2.5 px-4 rounded-none bg-amber-50 border border-amber-300 hover:bg-amber-100 text-amber-900 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                        Trải nghiệm học thử Demo (Đề 1 & 2 N5)
                      </button>
                    </>
                  ) : user.isDemo ? (
                    <div className="bg-amber-50 rounded-none p-3 border border-amber-200 text-xs text-amber-900 text-left">
                      <p className="font-bold">Tài khoản: {user.fullName || "Học Viên Demo"}</p>
                      <p className="text-[11px] text-amber-700 pt-0.5">
                        Trạng thái: <strong>Phiên học thử Demo</strong> (Chỉ mở Đề 1 & 2 của N5).
                      </p>
                    </div>
                  ) : (
                    <div className="bg-amber-50 rounded-none p-3 border border-amber-200 text-xs text-amber-900 text-left">
                      <p className="font-bold">Tài khoản hiện tại: {user.email}</p>
                      <p className="text-[11px] text-amber-700 pt-0.5">
                        Trạng thái: <strong>{getLevelStatus(selectedLevel) === "PENDING" ? "Chờ Thầy Hậu duyệt (PENDING)" : getLevelStatus(selectedLevel) === "REJECTED" ? "Đã bị từ chối (REJECTED)" : "Chưa được kích hoạt học viên"}</strong>.
                      </p>
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
                    <Link
                      href={`/courses/${COURSE_SLUG_MAP[selectedLevel] || 'khoa-hoc-tieng-nhat-n5-nhap-mon-toan-dien'}?confirm=1`}
                      className="w-full py-3.5 px-4 rounded-none bg-linear-to-r from-[#D97706] to-[#EA580C] hover:from-[#B45309] hover:to-[#C2410C] text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
                    >
                      <Sparkles className="w-4 h-4 text-amber-200" />
                      <span>Mua ngay khóa học chính thức</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        setShowLockModal(false);
                        setSubscriptionModalOpen(true);
                      }}
                      className="w-full py-3.5 px-4 rounded-none bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] hover:from-[#4338CA] hover:to-[#6D28D9] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer"
                    >
                      <Crown className="w-4 h-4 text-amber-300" />
                      <span>Nâng cấp lên gói Plus</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Subscription Modal (Chọn gói sử dụng web) */}
          <SubscriptionModal
            isOpen={subscriptionModalOpen}
            onClose={() => setSubscriptionModalOpen(false)}
          />

        </div>
      </main>

      <Footer />
    </div>
  );
}

function LuyendePageWrapper() {
  const searchParams = useSearchParams();
  const levelParam = searchParams.get("level");

  return (
    <LuyendeContent
      key={levelParam || "default"}
      initialLevel={levelParam}
    />
  );
}

export default function LuyendePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F6F2E9] flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-none animate-spin" />
        </div>
      }
    >
      <LuyendePageWrapper />
    </Suspense>
  );
}
