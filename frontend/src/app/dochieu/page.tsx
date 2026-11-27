"use client";

import React, { useState, useRef, Suspense, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEnrollments } from "@/hooks/useEnrollments";
import {
  BookOpen,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Search,
  Lock,
  LockOpen,
  Phone,
  LogIn,
  X,
  Check,
  RotateCcw,
  PenTool,
  ArrowLeft,
  ArrowRight,
  Pencil,
  FileText,
  CircleCheck,
  CircleX,
  Volume2,
  HelpCircle,
  Clock,
  Layers,
  LayoutGrid,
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

export interface ReadingToken {
  text: string;
  furigana?: string;
  isBold?: boolean;
}

export interface ReadingQuestion {
  id: string;
  questionNum: number;
  questionText: string;
  questionTokens?: ReadingToken[];
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ReadingPassage {
  id: string;
  passageNum: number;
  title: string;
  paragraphs: ReadingToken[][];
  tableData?: {
    storeName: string;
    storeInfo: string[];
    noteTitle: string;
    headers: string[];
    rows: { col1: string; col2: string; col3: string }[];
    footerNote: string;
  };
  questions: ReadingQuestion[];
}

export interface ReadingPart {
  partNum: number;
  title: string;
  countDesc: string;
  isFreeTrial: boolean; // Phần 1 & 2 mở, phần 3+ khóa
  passages: ReadingPassage[];
}

export interface ReadingCategory {
  id: "DOAN_VAN" | "TRUNG_VAN" | "TIM_KIEM";
  title: string;
  mondaiLabel: string;
  totalArticles: string;
  iconNumber: number;
  parts: ReadingPart[];
}

export interface ReadingCourse {
  level: "N5" | "N4" | "N3" | "N2";
  title: string;
  articlesCount: string;
  partsCount: string;
  colorScheme: {
    bookSpine: string;
    ribbon: string;
    text: string;
  };
  categories: ReadingCategory[];
}

// =========================================================================
// DATASET: N5 ĐỌC HIỂU (KHỚP 100% ẢNH 1 ĐẾN ẢNH 7)
// =========================================================================

// PASSAGE 1: ĐOẢN VĂN 1 (ẢNH 4)
const PASSAGE_DOAN_VAN_1: ReadingPassage = {
  id: "p-dv-1",
  passageNum: 1,
  title: "BÀI ĐỌC 1",
  paragraphs: [
    [
      { text: "え〜 みなさん。きょうの れんしゅうは これで " },
      { text: "終わり", furigana: "お" },
      { text: "です。あさってが しあいですから あしたの れんしゅうは " },
      { text: "午前", furigana: "ごぜん" },
      { text: "だけ します。しあいが " },
      { text: "終わった", furigana: "お" },
      { text: " " },
      { text: "日", furigana: "ひ" },
      { text: "には みんなで ごはんを " },
      { text: "食べ", furigana: "た" },
      { text: "に " },
      { text: "行く", furigana: "い" },
      { text: " " },
      { text: "予定", furigana: "よてい" },
      { text: "です。" },
    ],
  ],
  questions: [
    {
      id: "q-dv-1",
      questionNum: 1,
      questionText: "しあいは いつですか。",
      options: ["1 あした", "2 きょう", "3 しあさって", "4 あさって"],
      correctIndex: 3, // 4 あさって
      explanation: "Trong bài có câu: 'あさってが しあいですから' (Vì ngày kia là trận đấu), do đó trận đấu diễn ra vào ngày kia (あさって).",
    },
  ],
};

// PASSAGE 2: ĐOẢN VĂN 2 (ẢNH 5)
const PASSAGE_DOAN_VAN_2: ReadingPassage = {
  id: "p-dv-2",
  passageNum: 2,
  title: "BÀI ĐỌC 2",
  paragraphs: [
    [
      { text: "これは リンさんが ヨウさんに " },
      { text: "書いた", furigana: "か" },
      { text: " メールです。" },
    ],
    [
      { text: "ヨウさん" },
    ],
    [
      { text: "あさって " },
      { text: "春山", furigana: "はるやま" },
      { text: "こうえんに " },
      { text: "持って", furigana: "も" },
      { text: "いく おかしは もう " },
      { text: "買い", furigana: "か" },
      { text: "ましたか。" },
    ],
    [
      { text: "わたしは あした " },
      { text: "妹", furigana: "いもうと" },
      { text: " と スーパーの " },
      { text: "近く", furigana: "ちか" },
      { text: "に ある おかし" },
      { text: "屋", furigana: "や" },
      { text: "へ " },
      { text: "買い", furigana: "か" },
      { text: "に " },
      { text: "行き", furigana: "いき" },
      { text: "ます。" },
    ],
    [
      { text: "いっしょに " },
      { text: "行き", furigana: "い" },
      { text: "ませんか。" },
    ],
    [
      { text: "リン" },
    ],
  ],
  questions: [
    {
      id: "q-dv-2",
      questionNum: 1,
      questionText: "リンさんは あした だれと どこへ いきますか。",
      options: [
        "1 ヨウさんと 春山こうえんへ 行きます。",
        "2 妹と おかし屋へ 行きます。",
        "3 ひとりで スーパーへ 行きます。",
        "4 妹と 春山こうえんへ 行きます。",
      ],
      correctIndex: 1, // 2 妹と おかし屋へ 行きます。
      explanation: "Trong thư gửi cho bạn Diêu, bạn Linh viết: 'わたしは あした 妹 と スーパーの 近くに ある おかし屋へ 買いに 行きます' (Ngày mai tôi sẽ cùng em gái đến tiệm bánh kẹo gần siêu thị để mua đồ).",
    },
  ],
};

// PASSAGE 3: TÌM KIẾM THÔNG TIN (ẢNH 6 & ẢNH 7: ケーキ屋「マロン」)
const PASSAGE_TIM_KIEM_1: ReadingPassage = {
  id: "p-tk-1",
  passageNum: 1,
  title: "BÀI ĐỌC 1",
  paragraphs: [],
  tableData: {
    storeName: "ケーキ屋「マロン」",
    storeInfo: [
      "たかやま町 235-8  電話：013-579-2468",
      "休み：日よう日",
    ],
    noteTitle: "こんしゅう（9月7日〜9月12日）の やすい もの",
    headers: ["日", "ケーキ", "ねだん"],
    rows: [
      { col1: "7日（月）", col2: "いちごのケーキ", col3: "450円→350円" },
      { col1: "8日（火）", col2: "チョコレートのケーキ", col3: "400円→300円" },
      { col1: "9日（水）", col2: "バナナのケーキ", col3: "350円→250円" },
      { col1: "10日（木）", col2: "いちごのケーキ", col3: "450円→350円" },
      { col1: "11日（金）", col2: "チョコレートのケーキ", col3: "400円→300円" },
      { col1: "12日（土）", col2: "バナナのケーキ", col3: "350円→250円" },
    ],
    footerNote: "まいしゅう、水よう日・木よう日・金よう日はクッキーも やすいです。ぜんぶ 100円です。",
  },
  questions: [
    {
      id: "q-tk-1",
      questionNum: 1,
      questionText: "テオさんは、バナナの ケーキが やすい 日に みせに いきたいです。クッキーも やすい 日が いいです。いつ いきますか。",
      options: [
        "1  9日（水）",
        "2  9日（水）か 10日（木）か 11日（金）",
        "3  12日（土）",
        "4  9日（水）か 12日（土）",
      ],
      correctIndex: 0, // 1  9日（水）
      explanation: "Bánh chuối (バナナのケーキ) giảm giá vào ngày 9 (thứ Tư) và ngày 12 (thứ Bảy). Bánh quy (クッキー) chỉ giảm giá vào thứ Tư, thứ Năm và thứ Sáu (水よう日・木よう日・金よう日). Ngày thỏa mãn cả 2 điều kiện là ngày 9 (thứ Tư - 9日 水).",
    },
  ],
};

// 19 PHẦN ĐOẢN VĂN (ẢNH 3: PHẦN 1..19)
const DOAN_VAN_PARTS: ReadingPart[] = Array.from({ length: 19 }, (_, i) => ({
  partNum: i + 1,
  title: `PHẦN ${i + 1}`,
  countDesc: "2 bài đọc",
  isFreeTrial: i < 2, // Phần 1 & 2 miễn phí, phần 3+ khóa
  passages: [PASSAGE_DOAN_VAN_1, PASSAGE_DOAN_VAN_2],
}));

// 13 PHẦN TRUNG VĂN
const TRUNG_VAN_PARTS: ReadingPart[] = Array.from({ length: 13 }, (_, i) => ({
  partNum: i + 1,
  title: `PHẦN ${i + 1}`,
  countDesc: "2 bài đọc",
  isFreeTrial: i < 2,
  passages: [PASSAGE_DOAN_VAN_1, PASSAGE_DOAN_VAN_2],
}));

// 9 PHẦN TÌM KIẾM
const TIM_KIEM_PARTS: ReadingPart[] = Array.from({ length: 9 }, (_, i) => ({
  partNum: i + 1,
  title: `PHẦN ${i + 1}`,
  countDesc: "2 bài đọc",
  isFreeTrial: i < 2,
  passages: [PASSAGE_TIM_KIEM_1],
}));

// N5 CATEGORIES (ẢNH 2: ĐOẢN VĂN, TRUNG VĂN, TÌM KIẾM)
const N5_CATEGORIES: ReadingCategory[] = [
  {
    id: "DOAN_VAN",
    title: "ĐOẢN VĂN",
    mondaiLabel: "Mondai 1",
    totalArticles: "37 bài đọc",
    iconNumber: 1,
    parts: DOAN_VAN_PARTS,
  },
  {
    id: "TRUNG_VAN",
    title: "TRUNG VĂN",
    mondaiLabel: "Mondai 2",
    totalArticles: "25 bài đọc",
    iconNumber: 2,
    parts: TRUNG_VAN_PARTS,
  },
  {
    id: "TIM_KIEM",
    title: "TÌM KIẾM",
    mondaiLabel: "Mondai 3",
    totalArticles: "18 bài đọc",
    iconNumber: 3,
    parts: TIM_KIEM_PARTS,
  },
];

// 4 LEVEL COURSES (ẢNH 1: N5 -> N2)
const READING_COURSES: ReadingCourse[] = [
  {
    level: "N5",
    title: "ĐỌC HIỂU N5",
    articlesCount: "80 bài đọc",
    partsCount: "62 phần",
    colorScheme: {
      bookSpine: "bg-emerald-500",
      ribbon: "bg-emerald-600",
      text: "text-emerald-700",
    },
    categories: N5_CATEGORIES,
  },
  {
    level: "N4",
    title: "ĐỌC HIỂU N4",
    articlesCount: "155 bài đọc",
    partsCount: "106 phần",
    colorScheme: {
      bookSpine: "bg-sky-500",
      ribbon: "bg-sky-600",
      text: "text-sky-700",
    },
    categories: N5_CATEGORIES,
  },
  {
    level: "N3",
    title: "ĐỌC HIỂU N3",
    articlesCount: "396 bài đọc",
    partsCount: "203 phần",
    colorScheme: {
      bookSpine: "bg-indigo-600",
      ribbon: "bg-indigo-700",
      text: "text-indigo-700",
    },
    categories: N5_CATEGORIES,
  },
  {
    level: "N2",
    title: "ĐỌC HIỂU N2",
    articlesCount: "394 bài đọc",
    partsCount: "179 phần",
    colorScheme: {
      bookSpine: "bg-amber-600",
      ribbon: "bg-amber-700",
      text: "text-amber-700",
    },
    categories: N5_CATEGORIES,
  },
];

const READING_COURSE_ITEMS = [
  {
    id: "dochieu-n5",
    level: "N5" as const,
    code: "Đọc hiểu N5",
    title: "Minna no Nihongo Đọc hiểu N5",
    subtitle: "Minna no Nihongo I • Nhập môn Dokkai",
    articlesCount: "80 bài đọc",
    partsCount: "62 phần",
    colorAccent: "#5B51D8",
    bgArtwork: "from-[#EDEAF9] to-[#E5E0F5] dark:from-[#262233] dark:to-[#1E1A29]",
    iconType: "fuji",
  },
  {
    id: "dochieu-n4",
    level: "N4" as const,
    code: "Đọc hiểu N4",
    title: "Minna no Nihongo Đọc hiểu N4",
    subtitle: "Minna no Nihongo II • Sơ cấp Dokkai",
    articlesCount: "155 bài đọc",
    partsCount: "106 phần",
    colorAccent: "#C85A78",
    bgArtwork: "from-[#FCECEF] to-[#F9E2E7] dark:from-[#332228] dark:to-[#2A1A20]",
    iconType: "torii",
  },
  {
    id: "dochieu-n3",
    level: "N3" as const,
    code: "Đọc hiểu N3",
    title: "Đọc hiểu Trúng tủ N3",
    subtitle: "Từ đề thi JLPT các năm • Trung cấp",
    articlesCount: "396 bài đọc",
    partsCount: "203 phần",
    colorAccent: "#3A8B78",
    bgArtwork: "from-[#EBF5F3] to-[#E0EEEB] dark:from-[#1E2E2A] dark:to-[#172421]",
    iconType: "pagoda",
  },
  {
    id: "dochieu-n2",
    level: "N2" as const,
    code: "Đọc hiểu N2",
    title: "Đọc hiểu Trúng tủ N2",
    subtitle: "Từ đề thi JLPT các năm • Cao cấp",
    articlesCount: "394 bài đọc",
    partsCount: "179 phần",
    colorAccent: "#C07A28",
    bgArtwork: "from-[#FEF5E7] to-[#FCE8CE] dark:from-[#332B1E] dark:to-[#2A2215]",
    iconType: "castle",
  },
];

type DochieuView =
  | "LEVEL_HUB"       // Ảnh 1: 4 Khóa N5 -> N2
  | "CATEGORY_HUB"    // Ảnh 2: Đoản văn, Trung văn, Tìm kiếm
  | "PARTS_GRID"      // Ảnh 3: Danh sách Phần 1..19 có bộ lọc và khóa bài 3+
  | "EXAM_RUNNER";    // Ảnh 4, 5, 6, 7: Màn hình làm bài đọc hiểu có Furigana, Nộp bài, Bút vẽ

function DochieuContent({ initialLevel }: { initialLevel?: string | null }) {
  const { user, startDemoSession } = useAuth();
  const { isLevelApproved, getLevelStatus } = useEnrollments();

  const initialCourse = useMemo(() => {
    if (!initialLevel) return READING_COURSES[0];
    const matched = READING_COURSES.find(
      (c) => c.level.toLowerCase() === initialLevel.toLowerCase()
    );
    return matched || READING_COURSES[0];
  }, [initialLevel]);

  const [currentView, setCurrentView] = useState<DochieuView>(initialLevel ? "CATEGORY_HUB" : "LEVEL_HUB");
  const [selectedCourse, setSelectedCourse] = useState<ReadingCourse>(initialCourse);
  const [selectedCategory, setSelectedCategory] = useState<ReadingCategory>(initialCourse.categories[0] || N5_CATEGORIES[0]);
  const [selectedPart, setSelectedPart] = useState<ReadingPart>(DOAN_VAN_PARTS[0]);

  // Filter Tabs on Parts Grid (Ảnh 3: TẤT CẢ 19 | CHƯA LÀM 19 | ĐÃ LÀM 0)
  const [partFilter, setPartFilter] = useState<"ALL" | "UNFINISHED" | "FINISHED">("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Top Bar Tools on Exam Runner (Ảnh 4, 5, 6, 7)
  const [showFurigana, setShowFurigana] = useState(true);
  const [isPenActive, setIsPenActive] = useState(false);
  const [showProgressDrawer, setShowProgressDrawer] = useState(false);

  // User selected answers: { [questionId]: optionIndex }
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Lock Modal State
  const [showLockModal, setShowLockModal] = useState(false);
  const [lockedPartTarget, setLockedPartTarget] = useState<number>(1);
  const [subscriptionModalOpen, setSubscriptionModalOpen] = useState(false);
  const isTeacher = user?.role === "TEACHER" || user?.role === "ADMIN";
  const isApproved = isLevelApproved(selectedCourse.level);
  const isDemoN5 = !!user?.isDemo && selectedCourse.level === "N5";
  const isPartAccessible = (partNum: number) =>
    isTeacher || isApproved || (selectedCourse.level === "N5" && partNum <= 1) || (isDemoN5 && partNum <= 2);
  const isLevelUnlocked = isTeacher || isApproved;
  const effectiveView = !isPartAccessible(selectedPart.partNum) && currentView === "EXAM_RUNNER" ? "CATEGORY_HUB" : currentView;

  // Track finished parts
  const [finishedParts, setFinishedParts] = useState<Record<string, boolean>>({});

  // Canvas ref for annotation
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

  const handleSelectPart = (part: ReadingPart) => {
    if (isPartAccessible(part.partNum)) {
      setSelectedPart(part);
      setUserAnswers({});
      setIsSubmitted(false);
      clearCanvas();
      setCurrentView("EXAM_RUNNER");
    } else {
      setLockedPartTarget(part.partNum);
      setShowLockModal(true);
    }
  };

  const handleSubmitExam = () => {
    setIsSubmitted(true);
    setFinishedParts((prev) => ({
      ...prev,
      [`${selectedCategory.id}-${selectedPart.partNum}`]: true,
    }));
  };

  // Filter parts list
  const filteredParts = selectedCategory.parts.filter((p) => {
    const isDone = finishedParts[`${selectedCategory.id}-${p.partNum}`];
    if (partFilter === "UNFINISHED") return !isDone;
    if (partFilter === "FINISHED") return isDone;
    return true;
  });

  return (
    <div className="min-h-screen bg-[#FAF7F2] dark:bg-[#1A161F] text-[#1E293B] dark:text-[#F1F5F9] flex flex-col font-sans transition-colors">
      <Navbar />

      <main className="flex-1 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-8">

          {/* ========================================================================= */}
          {/* 1. VIEW: LEVEL HUB (4 KHÓA N5 -> N2 THEO DẠNG ẢNH 2)                      */}
          {/* ========================================================================= */}
          {currentView === "LEVEL_HUB" && (
            <div className="space-y-6">
              {/* Header Box (Ảnh 2): Tiêu đề, Kanji Flash Badges, Không bo góc tròn */}
              <div className="bg-white dark:bg-[#221E26] border border-[#F2D0D6] dark:border-[#3D3645] p-6 sm:p-8 rounded-none shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-6 transition-colors">
                <div>
                  <div className="flex items-center gap-3">
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--ink)] tracking-tight">
                      Đọc hiểu
                    </h1>
                    <span className="text-2xl sm:text-3xl font-bold text-[#CF9556] dark:text-[#E5A862] font-jp">
                      読解
                    </span>
                  </div>
                  <p className="text-sm text-[var(--ink-2)] mt-2 leading-relaxed max-w-xl">
                    Đọc hiểu đi theo từng bài, rèn luyện kỹ năng nắm bắt ý chính, tìm kiếm thông tin và phân tích ngữ cảnh thực tế.
                  </p>
                  <div className="mt-3 flex items-center gap-2 text-xs font-bold text-[#CF9556]">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Tài liệu biên soạn: Hau Huynh</span>
                  </div>
                </div>

                {/* 5 Kanji Badges (Ảnh 2: 1 hàng ngang duy nhất, shrink-0) */}
                <div className="flex items-center gap-2 sm:gap-2.5 flex-nowrap shrink-0">
                  {[
                    { kanji: "読", color: "text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-900/50" },
                    { kanji: "解", color: "text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900/50" },
                    { kanji: "短", color: "text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50" },
                    { kanji: "中", color: "text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-900/50" },
                    { kanji: "長", color: "text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-900/50" },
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

              {/* Thanh tìm kiếm (Ảnh 2): Không bo góc tròn, phím tắt / */}
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#CF9556]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm khoá theo mã hoặc tên giáo trình..."
                  className="w-full pl-11 pr-12 py-3.5 bg-white dark:bg-[#221E26] border border-[#F2D0D6] dark:border-[#3D3645] rounded-none text-sm text-[var(--ink)] placeholder:text-[var(--ink-3)] focus:border-[#CF9556] focus:outline-none shadow-2xs transition-colors"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 px-2 py-0.5 bg-[#F7F5EF] dark:bg-[#2D2833] border border-[#F2D0D6] dark:border-[#3D3645] text-xs font-mono text-[var(--ink-2)] rounded-none">
                  /
                </span>
              </div>

              {/* Special Topic: Chiến thuật đọc hiểu (Featured Banner - Không bo góc tròn) */}
              <div
                onClick={() => {
                  setSelectedCourse(READING_COURSES[0]);
                  setSelectedCategory(READING_COURSES[0].categories[0]);
                  setCurrentView("PARTS_GRID");
                }}
                className="bg-white dark:bg-[#221E26] border border-[#F2D0D6] dark:border-[#3D3645] hover:border-[#CF9556] dark:hover:border-[#CF9556] p-4 sm:p-5 rounded-none shadow-2xs transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-[#F7F5EF] dark:bg-[#2D2833] border border-[#F2D0D6] dark:border-[#423847] text-[#CF9556] flex items-center justify-center font-bold text-sm shrink-0">
                    📖 読解
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-[#CF9556]/15 text-[#CF9556] text-[10px] font-extrabold uppercase tracking-wider">
                        Đặc biệt
                      </span>
                      <h4 className="text-base sm:text-lg font-bold text-[var(--ink)] group-hover:text-[#CF9556] transition-colors">
                        Chiến thuật đọc hiểu JLPT cùng Sensei (Tips)
                      </h4>
                    </div>
                    <p className="text-xs text-[var(--ink-2)] mt-0.5">
                      Bí quyết làm Đoản văn, Trung văn & Tìm kiếm thông tin giúp tối ưu điểm số phần Dokkai
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs font-bold text-[#CF9556] group-hover:translate-x-1 transition-transform shrink-0">
                  <span>Học miễn phí ngay</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>

              {/* Danh sách khóa học (Ảnh 2): Sắp xếp thứ tự N5 -> N2 dạng thanh ngang */}
              <div className="space-y-4">
                {READING_COURSE_ITEMS.filter(
                  (c) =>
                    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    c.level.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    c.subtitle.toLowerCase().includes(searchQuery.toLowerCase())
                ).map((c) => {
                  const courseObj = READING_COURSES.find((r) => r.level === c.level) || READING_COURSES[0];
                  return (
                    <div
                      key={c.code}
                      onClick={() => {
                        setSelectedCourse(courseObj);
                        setCurrentView("CATEGORY_HUB");
                      }}
                      className="bg-white dark:bg-[#221E26] border border-[#F2D0D6] dark:border-[#3D3645] hover:border-[#CF9556] dark:hover:border-[#CF9556] rounded-none shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col md:flex-row items-stretch md:items-center justify-between overflow-hidden group"
                    >
                      {/* Left Banner Artwork & Code */}
                      <div className={`relative w-full md:w-64 h-28 md:h-28 bg-gradient-to-br ${c.bgArtwork} flex items-center justify-center overflow-hidden shrink-0 border-b md:border-b-0 md:border-r border-[#F2D0D6]/60 dark:border-[#3D3645]`}>
                        {/* Artwork Silhouette Background */}
                        <div className="absolute inset-0 opacity-25 flex items-center justify-center pointer-events-none">
                          {c.iconType === "fuji" && (
                            <svg className="w-full h-full text-indigo-700" viewBox="0 0 200 100" fill="currentColor">
                              <circle cx="150" cy="35" r="22" fill="#E53E3E" opacity="0.8" />
                              <path d="M10,100 L75,35 L95,20 L115,20 L135,35 L200,100 Z" />
                            </svg>
                          )}
                          {c.iconType === "torii" && (
                            <svg className="w-24 h-24 text-rose-700" viewBox="0 0 100 100" fill="currentColor">
                              <path d="M5,20 C30,15 70,15 95,20 L92,26 C70,22 30,22 8,26 Z" />
                              <rect x="15" y="32" width="70" height="5" />
                              <rect x="25" y="22" width="7" height="75" />
                              <rect x="68" y="22" width="7" height="75" />
                              <rect x="46" y="22" width="8" height="12" />
                            </svg>
                          )}
                          {c.iconType === "pagoda" && (
                            <svg className="w-24 h-24 text-teal-700" viewBox="0 0 100 100" fill="currentColor">
                              <rect x="48" y="5" width="4" height="20" />
                              <path d="M30,35 L50,22 L70,35 Z M25,52 L50,38 L75,52 Z M20,70 L50,54 L80,70 Z" />
                              <rect x="35" y="70" width="30" height="25" />
                            </svg>
                          )}
                          {c.iconType === "castle" && (
                            <svg className="w-24 h-24 text-amber-700" viewBox="0 0 100 100" fill="currentColor">
                              <circle cx="140" cy="35" r="20" fill="#E53E3E" opacity="0.7" />
                              <path d="M25,40 L50,25 L75,40 Z M20,60 L50,45 L80,60 Z" />
                              <rect x="30" y="60" width="40" height="35" />
                            </svg>
                          )}
                        </div>

                        {/* Large Code Typography */}
                        <div className="relative z-10 text-2xl sm:text-3xl font-black tracking-wider text-[var(--ink)] font-mono">
                          {c.code}
                        </div>
                      </div>

                      {/* Middle Details: Title, Level Subtitle & Badges */}
                      <div className="flex-1 p-5 sm:px-6 sm:py-4 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-xl sm:text-2xl font-bold text-[var(--ink)] group-hover:text-[#CF9556] transition-colors">
                            {c.title}
                          </h3>
                          <span className="text-xs font-semibold text-[var(--ink-2)]">
                            • {c.subtitle}
                          </span>
                        </div>

                        {/* Stats Badges */}
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F7F5EF] dark:bg-[#2D2833] border border-[#F2D0D6] dark:border-[#423847] text-xs font-bold text-[var(--ink)] rounded-none">
                            <span className="font-extrabold text-[#CF9556]">{c.articlesCount}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F7F5EF] dark:bg-[#2D2833] border border-[#F2D0D6] dark:border-[#423847] text-xs font-bold text-[var(--ink)] rounded-none">
                            <span className="font-extrabold text-[#CF9556]">{c.partsCount}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F7F5EF] dark:bg-[#2D2833] border border-[#F2D0D6] dark:border-[#423847] text-xs font-bold text-[#CF9556] rounded-none">
                            Tài liệu biên soạn: Hau Huynh
                          </span>
                        </div>
                      </div>

                      {/* Right Action Button (Image 2) */}
                      <div className="p-4 sm:pr-8 flex items-center justify-end">
                        <div
                          style={{ backgroundColor: c.colorAccent }}
                          className="w-11 h-11 sm:w-12 sm:h-12 rounded-none text-white flex items-center justify-center shadow-xs transition-transform group-hover:scale-105"
                        >
                          <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 2. VIEW: CATEGORY HUB (ĐOẢN VĂN, TRUNG VĂN, TÌM KIẾM - ẢNH 2)              */}
          {/* ========================================================================= */}
          {currentView === "CATEGORY_HUB" && (
            <div className="space-y-10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCurrentView("LEVEL_HUB")}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-none text-xs font-black text-[#2563EB] bg-[#EFF6FF] hover:bg-[#DBEAFE] transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Quay lại cấp độ</span>
                  </button>

                  {/* Contextual Level Switcher */}
                  <div className="flex items-center gap-1 overflow-x-auto">
                    {READING_COURSES.map((c) => {
                      const isAct = c.level === selectedCourse.level;
                      return (
                        <button
                          key={c.level}
                          type="button"
                          onClick={() => {
                            setSelectedCourse(c);
                            setSelectedCategory(c.categories[0]);
                          }}
                          className={`px-3 py-1.5 rounded-none text-xs font-bold transition-all shrink-0 cursor-pointer ${
                            isAct
                              ? "bg-[#1E3A8A] text-white shadow-xs"
                              : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
                          }`}
                        >
                          {c.level}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="text-xs font-bold text-[#CF9556] bg-[#F7F5EF] dark:bg-[#2D2833] px-3 py-1.5 border border-[#F2D0D6] dark:border-[#423847]">
                  Tài liệu biên soạn: <strong>Hau Huynh</strong>
                </div>
              </div>

              {/* Title (Ảnh 2) */}
              <div className="text-center space-y-1">
                <h2 className="text-4xl sm:text-5xl font-bold font-jp text-[#1E3A8A] dark:text-white tracking-tight">
                  {selectedCourse.title}
                </h2>
                <p className="text-sm font-bold text-[#2563EB]">
                  {selectedCourse.articlesCount}
                </p>
              </div>

              {/* 3 Categories Grid (2 hàng trên, 1 hàng dưới) */}
              <div className="max-w-3xl mx-auto space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* 1. ĐOẢN VĂN */}
                  <div
                    onClick={() => {
                      setSelectedCategory(selectedCourse.categories[0]);
                      setCurrentView("PARTS_GRID");
                    }}
                    className="bg-white dark:bg-[#252028] rounded-none p-6 sm:p-7 border border-[#F2D0D6]/80 dark:border-[#423847] shadow-2xs hover:shadow-lg hover:border-[#CF9556] transition-all cursor-pointer flex items-center gap-5 group"
                  >
                    <div className="relative w-16 h-18 rounded-none bg-[#FAF8F5] dark:bg-[#2D2833] border border-[#F2D0D6]/70 dark:border-[#423847] flex flex-col justify-between p-2 flex-shrink-0 group-hover:scale-105 transition-transform">
                      <div className="w-full h-3 bg-emerald-500 rounded-none" />
                      <div className="space-y-1">
                        <div className="w-full h-1 bg-slate-300 dark:bg-slate-700 rounded-none" />
                        <div className="w-3/4 h-1 bg-amber-400 rounded-none" />
                      </div>
                      <div className="w-5 h-5 rounded-none bg-emerald-600 text-white font-black text-[10px] flex items-center justify-center self-end">
                        1
                      </div>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-xl font-black text-[#1E3A8A] dark:text-[#93C5FD]">
                        ĐOẢN VĂN
                      </h4>
                      <p className="text-xs font-bold text-[#64748B] dark:text-[#94A3B8]">
                        Mondai 1
                      </p>
                      <p className="text-xs font-bold text-[#2563EB] dark:text-[#60A5FA]">
                        37 bài đọc
                      </p>
                    </div>
                  </div>

                  {/* 2. TRUNG VĂN */}
                  <div
                    onClick={() => {
                      setSelectedCategory(selectedCourse.categories[1]);
                      setCurrentView("PARTS_GRID");
                    }}
                    className="bg-white dark:bg-[#252028] rounded-none p-6 sm:p-7 border border-[#F2D0D6]/80 dark:border-[#423847] shadow-2xs hover:shadow-lg hover:border-[#CF9556] transition-all cursor-pointer flex items-center gap-5 group"
                  >
                    <div className="relative w-16 h-18 rounded-none bg-[#FAF8F5] dark:bg-[#2D2833] border border-[#F2D0D6]/70 dark:border-[#423847] flex flex-col justify-between p-2 flex-shrink-0 group-hover:scale-105 transition-transform">
                      <div className="w-full h-2 bg-emerald-400 rounded-none" />
                      <div className="space-y-1">
                        <div className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-none" />
                        <div className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-none" />
                        <div className="w-2/3 h-1 bg-slate-200 dark:bg-slate-700 rounded-none" />
                      </div>
                      <div className="w-5 h-5 rounded-none bg-emerald-600 text-white font-black text-[10px] flex items-center justify-center self-end">
                        2
                      </div>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-xl font-black text-[#1E3A8A] dark:text-[#93C5FD]">
                        TRUNG VĂN
                      </h4>
                      <p className="text-xs font-bold text-[#64748B] dark:text-[#94A3B8]">
                        Mondai 2
                      </p>
                      <p className="text-xs font-bold text-[#2563EB] dark:text-[#60A5FA]">
                        25 bài đọc
                      </p>
                    </div>
                  </div>
                </div>

                {/* 3. TÌM KIẾM (HÀNG DƯỚI) */}
                <div
                  onClick={() => {
                    setSelectedCategory(selectedCourse.categories[2]);
                    setCurrentView("PARTS_GRID");
                  }}
                  className="bg-white dark:bg-[#252028] rounded-none p-6 sm:p-7 border border-[#F2D0D6]/80 dark:border-[#423847] shadow-2xs hover:shadow-lg hover:border-[#CF9556] transition-all cursor-pointer flex items-center justify-center gap-6 group"
                >
                  <div className="relative w-16 h-18 rounded-none bg-[#FAF8F5] dark:bg-[#2D2833] border border-[#F2D0D6]/70 dark:border-[#423847] flex flex-col justify-between p-2 flex-shrink-0 group-hover:scale-105 transition-transform">
                    <div className="w-full h-2.5 bg-emerald-500 rounded-none" />
                    <div className="flex items-center justify-center my-auto text-emerald-600">
                      <Search className="w-6 h-6 stroke-[3]" />
                    </div>
                    <div className="w-5 h-5 rounded-none bg-emerald-600 text-white font-black text-[10px] flex items-center justify-center self-end">
                      3
                    </div>
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-xl font-black text-[#1E3A8A] dark:text-[#93C5FD]">
                      TÌM KIẾM
                    </h4>
                    <p className="text-xs font-bold text-[#64748B] dark:text-[#94A3B8]">
                      Mondai 3
                    </p>
                    <p className="text-xs font-bold text-[#2563EB] dark:text-[#60A5FA]">
                      18 bài đọc
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 3. VIEW: PARTS GRID (DANH SÁCH PHẦN 1..19 CÓ KHÓA - ẢNH 3)                 */}
          {/* ========================================================================= */}
          {currentView === "PARTS_GRID" && (
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentView("CATEGORY_HUB")}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-none text-xs font-black text-[#2563EB] bg-[#EFF6FF] hover:bg-[#DBEAFE] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Quay lại danh mục</span>
                </button>
                <div className="text-xs font-bold text-[#CF9556] bg-[#F7F5EF] dark:bg-[#2D2833] px-3 py-1.5 border border-[#F2D0D6] dark:border-[#423847]">
                  {selectedCourse.title} • Tài liệu biên soạn: <strong>Hau Huynh</strong>
                </div>
              </div>

              {/* Title (Ảnh 3) */}
              <div className="text-center space-y-1">
                <h2 className="text-4xl sm:text-5xl font-bold font-jp text-[#1E3A8A] dark:text-white">
                  {selectedCategory.title}
                </h2>
                <p className="text-sm sm:text-base font-bold text-[#2563EB]">
                  Đọc hiểu {selectedCourse.level} • {selectedCategory.totalArticles}
                </p>
              </div>

              {/* Filter Tabs (Ảnh 3: TẤT CẢ 19 | CHƯA LÀM 19 | ĐÃ LÀM 0) */}
              <div className="flex items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPartFilter("ALL")}
                  className={`px-4 py-2 rounded-none text-xs font-black transition-all cursor-pointer ${
                    partFilter === "ALL"
                      ? "bg-[#2563EB] text-white shadow-sm"
                      : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  TẤT CẢ {selectedCategory.parts.length}
                </button>

                <button
                  type="button"
                  onClick={() => setPartFilter("UNFINISHED")}
                  className={`px-4 py-2 rounded-none text-xs font-black transition-all cursor-pointer ${
                    partFilter === "UNFINISHED"
                      ? "bg-[#2563EB] text-white shadow-sm"
                      : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  CHƯA LÀM {selectedCategory.parts.length}
                </button>

                <button
                  type="button"
                  onClick={() => setPartFilter("FINISHED")}
                  className={`px-4 py-2 rounded-none text-xs font-black transition-all cursor-pointer ${
                    partFilter === "FINISHED"
                      ? "bg-[#2563EB] text-white shadow-sm"
                      : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  ĐÃ LÀM 0
                </button>
              </div>

              {/* Strict Lock Alert Banner when user not approved */}
              {!isLevelUnlocked && (
                <div className="bg-amber-50 border border-amber-200 rounded-none p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-amber-900">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>
                      Khóa học <strong>{selectedCourse.level}</strong> chưa được kích hoạt. Bạn cần đăng ký khóa học và chờ Giáo viên phê duyệt để vào học.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setLockedPartTarget(1);
                      setShowLockModal(true);
                    }}
                    className="shrink-0 px-3 py-1.5 rounded-none bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs"
                  >
                    Xem yêu cầu mở khóa
                  </button>
                </div>
              )}

              {/* Grid 19 Parts (Ảnh 3: PHẦN 1..19) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5 sm:gap-4">
                {filteredParts.map((part) => {
                  const isLocked = !isPartAccessible(part.partNum);
                  const isDemoTrial = isDemoN5 && part.partNum <= 2;
                  const isDone = finishedParts[`${selectedCategory.id}-${part.partNum}`];

                  return (
                    <div
                      key={part.partNum}
                      onClick={() => handleSelectPart(part)}
                      className={`relative bg-white dark:bg-[#252028] rounded-none p-4 sm:p-5 border shadow-2xs transition-all cursor-pointer text-center space-y-1 group ${
                        isLocked
                          ? "border-[#F2D0D6]/60 dark:border-[#3D3645] bg-[#FAF8F5]/80 dark:bg-[#201C24] hover:border-amber-400"
                          : isDone
                          ? "border-emerald-300 dark:border-emerald-800 bg-emerald-50/30 dark:bg-emerald-950/20"
                          : "border-[#F2D0D6]/80 dark:border-[#423847] hover:shadow-md hover:border-[#CF9556]"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black uppercase text-[#64748B] tracking-wider">
                          PHẦN
                        </span>
                        {isLocked ? (
                          <span className="text-amber-600 bg-amber-50 p-1 rounded-none" title="Cần tài khoản học viên">
                            <Lock className="w-3.5 h-3.5" />
                          </span>
                        ) : isDemoTrial ? (
                          <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-none">
                            Demo
                          </span>
                        ) : isDone ? (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-none">
                            Đã làm
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-none">
                            Mở
                          </span>
                        )}
                      </div>

                      <div className={`text-3xl sm:text-4xl font-black transition-all ${
                        isLocked ? "text-slate-400 group-hover:text-amber-600" : "text-[#2563EB] group-hover:scale-105"
                      }`}>
                        {part.partNum}
                      </div>

                      <div className="text-xs font-bold text-[#64748B] pt-0.5">
                        {part.countDesc}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 4. VIEW: EXAM RUNNER (MÀN HÌNH LÀM BÀI ĐỌC HIỂU - ẢNH 4, 5, 6, 7)           */}
          {/* ========================================================================= */}
          {effectiveView === "EXAM_RUNNER" && (
            <div className="space-y-6 relative">
              {/* TOP HEADER BAR: ← | NỘP BÀI | BÚT VẼ | FURIGANA | TIẾN ĐỘ (ẢNH 4, 5, 6) */}
              <div className="sticky top-16 z-30 bg-white/95 backdrop-blur-xs py-3 px-4 rounded-none border border-slate-200 shadow-sm flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentView("PARTS_GRID")}
                  className="p-2 rounded-none hover:bg-slate-100 text-slate-600 cursor-pointer"
                  title="Quay lại danh sách phần"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>

                {/* NỘP BÀI BUTTON (ẢNH 4, 5, 6) */}
                <button
                  type="button"
                  onClick={handleSubmitExam}
                  className="px-6 py-2 rounded-none bg-[#4338CA] hover:bg-[#3730A3] text-white font-black text-xs sm:text-sm shadow-md cursor-pointer tracking-wider"
                >
                  NỘP BÀI
                </button>

                {/* RIGHT TOOLS: BÚT VẼ | FURIGANA | TIẾN ĐỘ */}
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

                  {/* FURIGANA TOGGLE */}
                  <div className="flex flex-col items-center">
                    <button
                      type="button"
                      onClick={() => setShowFurigana(!showFurigana)}
                      className={`w-9 h-5 rounded-none transition-colors relative cursor-pointer p-0.5 ${
                        showFurigana ? "bg-[#2563EB]" : "bg-slate-300"
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-none bg-white shadow-xs transition-transform ${
                          showFurigana ? "translate-x-4" : "translate-x-0"
                        }`}
                      />
                    </button>
                    <span className="text-[9px] font-black uppercase text-slate-500 pt-0.5">
                      FURIGANA
                    </span>
                  </div>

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

              {/* Subheader: ĐOẢN VĂN • PHẦN 1 | N5 | 2 bài đọc (Ảnh 4) */}
              <div className="text-center space-y-1">
                <h3 className="text-2xl sm:text-3xl font-bold font-jp text-[#1E3A8A] dark:text-white">
                  {selectedCategory.title} • {selectedPart.title}
                </h3>
                <div className="flex items-center justify-center gap-2 pt-0.5">
                  <span className="px-3 py-0.5 bg-blue-100 text-blue-800 rounded-none text-xs font-black">
                    {selectedCourse.level}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    {selectedPart.countDesc}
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

              {/* PASSAGES & QUESTIONS LIST (ẢNH 4, 5, 6, 7) */}
              <div className="space-y-10 max-w-4xl mx-auto">
                {selectedPart.passages.map((passage) => (
                  <div
                    key={passage.id}
                    className="bg-white dark:bg-[#0c121d] rounded-none p-6 sm:p-8 shadow-sm border border-slate-200 dark:border-slate-800 space-y-6 text-slate-800 dark:text-white"
                  >
                    {/* Header: 1 BÀI ĐỌC 1 (Ảnh 4) */}
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-none bg-slate-100 text-slate-600 flex items-center justify-center text-xs font-black">
                        {passage.passageNum}
                      </span>
                      <h4 className="text-lg font-bold font-jp text-slate-800 dark:text-white uppercase tracking-wide">
                        {passage.title}
                      </h4>
                    </div>

                    {/* PASSAGE CONTENT */}
                    {passage.tableData ? (
                      /* DẠNG TÌM KIẾM THÔNG TIN CÓ BẢNG BIỂU (ẢNH 6 & ẢNH 7) */
                      <div className="border border-slate-300 dark:border-slate-800 rounded-none p-6 space-y-4 bg-white dark:bg-[#111827] text-slate-800 dark:text-white font-jp leading-relaxed">
                        {/* Store Title Banner */}
                        <div className="w-full py-2.5 px-4 rounded-none border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-center text-lg sm:text-xl font-black text-slate-800 dark:text-white">
                          {passage.tableData.storeName}
                        </div>

                        {/* Store info */}
                        <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-1 font-medium">
                          {passage.tableData.storeInfo.map((info, idx) => (
                            <p key={idx}>{info}</p>
                          ))}
                        </div>

                        <div className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 pt-1">
                          {passage.tableData.noteTitle}
                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto border border-slate-300 dark:border-slate-800 rounded-none">
                          <table className="w-full text-center text-xs sm:text-sm border-collapse">
                            <thead>
                              <tr className="bg-slate-100 dark:bg-slate-900 border-b border-slate-300 dark:border-slate-800 font-bold text-slate-800 dark:text-slate-200">
                                {passage.tableData.headers.map((h, hi) => (
                                  <th key={hi} className="py-2.5 px-3 border-r border-slate-300 dark:border-slate-800 last:border-r-0">
                                    {h}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {passage.tableData.rows.map((row, ri) => (
                                <tr key={ri} className="border-b border-slate-200 dark:border-slate-800 last:border-b-0 hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                                  <td className="py-2.5 px-3 border-r border-slate-200 dark:border-slate-800 font-semibold">{row.col1}</td>
                                  <td className="py-2.5 px-3 border-r border-slate-200 dark:border-slate-800">{row.col2}</td>
                                  <td className="py-2.5 px-3 font-semibold text-slate-700 dark:text-slate-200">{row.col3}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pt-1 font-medium">
                          {passage.tableData.footerNote}
                        </p>
                      </div>
                    ) : (
                      /* DẠNG ĐOẢN VĂN & TRUNG VĂN (ẢNH 4, 5: KHUNG VÀNG NHẠT SÁNG / DARK NỀN TỐI CHỮ TRẮNG) */
                      <div className="bg-[#FFFDF5] dark:bg-[#111827] border border-amber-200/80 dark:border-slate-800 rounded-none p-6 sm:p-7 text-base sm:text-lg text-slate-800 dark:text-slate-100 leading-loose space-y-3 shadow-2xs font-jp">
                        {passage.paragraphs.map((para, pi) => (
                          <p key={pi} className="flex items-baseline gap-0.5 flex-wrap">
                            {para.map((tok, ti) => {
                              if (tok.furigana) {
                                return (
                                  <ruby key={ti} className="ruby-text">
                                    <span className="font-medium text-slate-800 dark:text-slate-100">{tok.text}</span>
                                    {showFurigana && (
                                      <rt className="text-[10px] text-slate-500 dark:text-slate-400 font-normal">
                                        {tok.furigana}
                                      </rt>
                                    )}
                                  </ruby>
                                );
                              }
                              return (
                                <span key={ti} className="font-medium text-slate-800 dark:text-slate-100">
                                  {tok.text}
                                </span>
                              );
                            })}
                          </p>
                        ))}
                      </div>
                    )}

                    {/* QUESTIONS FOR THIS PASSAGE (ẢNH 4, 5, 7) */}
                    <div className="space-y-6 pt-2">
                      {passage.questions.map((q) => {
                        const chosenOpt = userAnswers[q.id];
                        return (
                          <div key={q.id} className="space-y-3.5">
                            {/* Question Title */}
                            <div className="flex items-baseline gap-2.5">
                              <span className="w-6 h-6 rounded-none bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center text-xs font-black flex-shrink-0 border border-transparent dark:border-slate-700">
                                {q.questionNum}
                              </span>
                              <div className="text-base sm:text-lg font-black text-slate-800 dark:text-white leading-snug">
                                {q.questionText}
                              </div>
                            </div>

                            {/* 4 Multiple Choice Options (Ảnh 4, 7) */}
                            <div className="space-y-2.5 pl-8">
                              {q.options.map((opt, oi) => {
                                const isSelected = chosenOpt === oi;
                                const isCorrect = q.correctIndex === oi;

                                let optStyle = "bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-emerald-500 text-slate-800 dark:text-white font-jp";
                                if (isSelected) {
                                  optStyle = "bg-blue-50 dark:bg-blue-950/50 border-blue-500 dark:border-blue-400 text-blue-900 dark:text-blue-100 font-bold shadow-xs";
                                }

                                if (isSubmitted) {
                                  if (isCorrect) {
                                    optStyle = "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-100 font-bold";
                                  } else if (isSelected && !isCorrect) {
                                    optStyle = "bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-900 dark:text-rose-100 font-bold";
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
                                    className={`p-3.5 sm:p-4 rounded-none border transition-all cursor-pointer text-sm sm:text-base flex items-center gap-3 ${optStyle}`}
                                  >
                                    <div className={`w-5 h-5 rounded-none border flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                                      isSelected
                                        ? "border-blue-600 bg-blue-600 text-white"
                                        : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400"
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
                              <div className="ml-8 p-4 rounded-none bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/40 text-xs sm:text-sm text-blue-950 dark:text-blue-100 space-y-1 animate-in fade-in">
                                <div className="font-black text-blue-800 dark:text-blue-300">GIẢI THÍCH CHI TIẾT:</div>
                                <p className="leading-relaxed">{q.explanation}</p>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Floating Progress Drawer */}
              {showProgressDrawer && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
                  <div className="bg-white dark:bg-[#0c121d] rounded-none p-6 shadow-2xl max-w-sm w-full space-y-4 border border-transparent dark:border-slate-800 text-slate-800 dark:text-white">
                    <div className="flex items-center justify-between border-b dark:border-slate-800 pb-2">
                      <h4 className="font-black text-slate-800 dark:text-white">TIẾN ĐỘ LÀM BÀI</h4>
                      <button
                        type="button"
                        onClick={() => setShowProgressDrawer(false)}
                        className="p-1 rounded-none hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="space-y-2">
                      {selectedPart.passages.map((p) => (
                        <div key={p.id} className="space-y-1">
                          <div className="text-xs font-bold text-slate-500">{p.title}</div>
                          <div className="flex gap-2">
                            {p.questions.map((q) => {
                              const done = userAnswers[q.id] !== undefined;
                              return (
                                <div
                                  key={q.id}
                                  className={`w-9 h-9 rounded-none flex items-center justify-center font-bold text-xs ${
                                    done ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-600"
                                  }`}
                                >
                                  Câu {q.questionNum}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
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
          {/* LOCK MODAL DIALOG (KHI CLICK VÀO PHẦN 3+ MÀ CHƯA ĐƯỢC ADMIN DUYỆT)         */}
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

                <div className="w-16 h-16 mx-auto rounded-none bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 flex items-center justify-center shadow-inner">
                  <Lock className="w-8 h-8" />
                </div>

                <div className="space-y-1">
                  <div className="inline-block px-3 py-1 rounded-none bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 text-xs font-bold">
                    PHẦN {lockedPartTarget} ĐANG KHÓA
                  </div>
                  <h3 className="text-xl font-black text-slate-800 dark:text-white">
                    {user?.isDemo ? "Giới Hạn Phiên Học Thử Demo" : "Cần Tài Khoản Học Viên Chính Thức"}
                  </h3>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed text-left bg-[#FBF9F4] dark:bg-slate-900/60 p-3.5 rounded-none border border-amber-100 dark:border-slate-800">
                  {user?.isDemo ? (
                    <>
                      • <strong>Tài khoản Demo:</strong> Bạn đang ở phiên học thử Demo chỉ truy cập được <strong>Bài/Phần 1 và 2 N5</strong>.<br />
                      • Để học tiếp Phần {lockedPartTarget} và mở khóa toàn bộ lộ trình, vui lòng <strong>Mua ngay khóa học chính thức</strong>.
                    </>
                  ) : (
                    <>
                      • <strong>Khóa học yêu cầu phê duyệt:</strong> Cần tài khoản học viên chính thức có đăng ký khóa học đã được <strong>Giáo viên phê duyệt</strong> để truy cập bài học.<br />
                      • Học viên ở trạng thái <strong>Chờ duyệt (PENDING)</strong> hoặc <strong>Từ chối (REJECTED)</strong> sẽ không thể truy cập nội dung bài học.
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
                        Trải nghiệm học thử Demo (Phần 1 & 2 N5)
                      </button>
                    </>
                  ) : user.isDemo ? (
                    <div className="bg-amber-50 rounded-none p-3 border border-amber-200 text-xs text-amber-900 text-left">
                      <p className="font-bold">Tài khoản: {user.fullName || "Học Viên Demo"}</p>
                      <p className="text-[11px] text-amber-700 pt-0.5">
                        Trạng thái: <strong>Phiên học thử Demo</strong> (Chỉ mở Phần 1 & 2 của N5).
                      </p>
                    </div>
                  ) : (
                    <div className="bg-amber-50 rounded-none p-3 border border-amber-200 text-xs text-amber-900 text-left">
                      <p className="font-bold">Tài khoản hiện tại: {user.email}</p>
                      <p className="text-[11px] text-amber-700 pt-0.5">
                        Trạng thái: <strong>{getLevelStatus(selectedCourse.level) === "PENDING" ? "Chờ Thầy Hậu duyệt (PENDING)" : getLevelStatus(selectedCourse.level) === "REJECTED" ? "Đã bị từ chối (REJECTED)" : "Chưa được kích hoạt học viên"}</strong>.
                      </p>
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
                    <Link
                      href={`/courses/${COURSE_SLUG_MAP[selectedCourse.level] || 'khoa-hoc-tieng-nhat-n5-nhap-mon-toan-dien'}?confirm=1`}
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

function DochieuPageWrapper() {
  const searchParams = useSearchParams();
  const levelParam = searchParams.get("level");

  return (
    <DochieuContent
      key={levelParam || "default"}
      initialLevel={levelParam}
    />
  );
}

export default function DochieuPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F6F2E9] flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-none animate-spin" />
        </div>
      }
    >
      <DochieuPageWrapper />
    </Suspense>
  );
}
