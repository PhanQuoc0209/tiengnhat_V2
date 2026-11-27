"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Search,
  ArrowRight,
  BookOpen,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Volume2,
  Check,
  X,
  Lock,
  LockOpen,
  Phone,
  LogIn,
  Eye,
  EyeOff,
  Lightbulb,
  Target,
  ListChecks,
  ArrowLeft,
  CheckCircle2,
  BookmarkCheck,
  Flame,
  Cat,
  Crown
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useAuth } from "@/contexts/AuthContext";
import { useEnrollments } from "@/hooks/useEnrollments";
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

export interface GrammarToken {
  text: string;
  furigana?: string;
  isParticle?: boolean;
}

export interface GrammarExample {
  id: string;
  tokens: GrammarToken[];
  meaningVi: string;
}

export interface GrammarPoint {
  id: string;
  num: number;
  pattern: string; // e.g. "~は~です"
  illustration?: {
    speechLeft: string;
    speechLeftSub: string;
    tagCenter: string;
    colorLeft: string;
    colorRight: string;
  };
  structure: {
    badges: { text: string; isBadge: boolean; isParticle?: boolean }[];
    notes: string;
  };
  meaningVi: string;
  usageList: string[];
  caution?: string;
  examples: GrammarExample[];
}

export interface GrammarLesson {
  lessonNum: number;
  title: string;
  countDesc: string;
  isFreeTrial: boolean;
  grammarPoints: GrammarPoint[];
}

export interface GrammarCourse {
  id: string;
  level: "N5" | "N4" | "N3" | "N2" | "N1" | "TROTU";
  title: string;
  subtitle: string;
  stats: string;
  meta: string;
  colorScheme: {
    bookSpine: string;
    ribbon: string;
    text: string;
    badgeBg: string;
  };
  lessons: GrammarLesson[];
}

// =========================================================================
// DATASET: MINNA N5 - BÀI 1 (KHỚP 100% ẢNH 3 ĐẾN ẢNH 8 CỦA NGƯỜI DÙNG)
// =========================================================================

const B1_GRAMMAR_POINTS: GrammarPoint[] = [
  // 1. ~は~です (ẢNH 4, 5, 6, 7, 8)
  {
    id: "g1-1",
    num: 1,
    pattern: "~は~です",
    illustration: {
      speechLeft: "マイク・ミラーです。",
      speechLeftSub: "là Mike Miller.",
      tagCenter: "ミラー",
      colorLeft: "bg-blue-500",
      colorRight: "bg-orange-500",
    },
    structure: {
      badges: [
        { text: "N1", isBadge: true },
        { text: "は", isBadge: false, isParticle: true },
        { text: "N2", isBadge: true },
        { text: "です", isBadge: false, isParticle: true },
      ],
      notes: "Chú thích: [ N ] danh từ",
    },
    meaningVi: "N1 là N2 (câu khẳng định, lịch sự).",
    usageList: [
      "は đánh dấu chủ đề của câu: đặt は sau điều muốn nói đến, rồi nói thông tin về nó ở phía sau.",
      "です đứng cuối câu, vừa có nghĩa \"là\", vừa làm câu trở nên lịch sự với người nghe.",
      "です sẽ đổi hình thức khi câu ở dạng phủ định hoặc quá khứ (xem các mẫu tiếp theo).",
    ],
    caution: "Trợ từ は viết là は nhưng đọc là わ (wa).",
    examples: [
      {
        id: "ex1-1",
        tokens: [
          { text: "わたし" },
          { text: "は", isParticle: true },
          { text: "マイク・ミラー" },
          { text: "です", isParticle: true },
          { text: "。" },
        ],
        meaningVi: "Tôi là Mike Miller.",
      },
      {
        id: "ex1-2",
        tokens: [
          { text: "わたし" },
          { text: "は", isParticle: true },
          { text: "会社員", furigana: "かいしゃいん" },
          { text: "です", isParticle: true },
          { text: "。" },
        ],
        meaningVi: "Tôi là nhân viên công ty.",
      },
      {
        id: "ex1-3",
        tokens: [
          { text: "サントスさん" },
          { text: "は", isParticle: true },
          { text: "ブラジル" },
          { text: "人", furigana: "じん" },
          { text: "です", isParticle: true },
          { text: "。" },
        ],
        meaningVi: "Anh Santos là người Brazil.",
      },
      {
        id: "ex1-4",
        tokens: [
          { text: "ホウ先生", furigana: "せんせい" },
          { text: "は", isParticle: true },
          { text: "日本語", furigana: "にほんご" },
          { text: "の" },
          { text: "先生", furigana: "せんせい" },
          { text: "です", isParticle: true },
          { text: "。" },
        ],
        meaningVi: "Thầy Hậu là giáo viên tiếng Nhật.",
      },
    ],
  },
  // 2. ~じゃありません
  {
    id: "g1-2",
    num: 2,
    pattern: "~じゃありません",
    illustration: {
      speechLeft: "学生じゃありません。",
      speechLeftSub: "không phải là học sinh.",
      tagCenter: "サントス",
      colorLeft: "bg-blue-500",
      colorRight: "bg-orange-500",
    },
    structure: {
      badges: [
        { text: "N1", isBadge: true },
        { text: "は", isBadge: false, isParticle: true },
        { text: "N2", isBadge: true },
        { text: "じゃありません", isBadge: false, isParticle: true },
      ],
      notes: "Trong văn viết hoặc tình huống trang trọng có thể dùng ではありません",
    },
    meaningVi: "N1 không phải là N2 (câu phủ định hiện tại/tương lai).",
    usageList: [
      "じゃありません là thể phủ định lịch sự trong văn nói hàng ngày.",
      "ではありません là thể phủ định trang trọng hơn, dùng nhiều trong văn viết và bài phát biểu.",
    ],
    caution: "Chữ では phát âm là では (dewa).",
    examples: [
      {
        id: "ex2-1",
        tokens: [
          { text: "サントスさん" },
          { text: "は", isParticle: true },
          { text: "学生", furigana: "がくせい" },
          { text: "じゃありません", isParticle: true },
          { text: "。" },
        ],
        meaningVi: "Anh Santos không phải là học sinh.",
      },
      {
        id: "ex2-2",
        tokens: [
          { text: "ミラーさん" },
          { text: "は", isParticle: true },
          { text: "医者", furigana: "いしゃ" },
          { text: "じゃありません", isParticle: true },
          { text: "。" },
        ],
        meaningVi: "Anh Miller không phải là bác sĩ.",
      },
    ],
  },
  // 3. ~ですか
  {
    id: "g1-3",
    num: 3,
    pattern: "~ですか",
    illustration: {
      speechLeft: "会社員ですか？",
      speechLeftSub: "Có phải nhân viên công ty không?",
      tagCenter: "Q & A",
      colorLeft: "bg-blue-500",
      colorRight: "bg-orange-500",
    },
    structure: {
      badges: [
        { text: "N1", isBadge: true },
        { text: "は", isBadge: false, isParticle: true },
        { text: "N2", isBadge: true },
        { text: "ですか", isBadge: false, isParticle: true },
      ],
      notes: "Trả lời: はい、N2 です / いいえ、N2 じゃありません",
    },
    meaningVi: "N1 có phải là N2 không? (câu hỏi nghi vấn).",
    usageList: [
      "Trợ từ か đặt ở cuối câu để tạo thành câu hỏi nghi vấn.",
      "Khi đọc câu hỏi có か, ta lên giọng ở cuối câu.",
      "Trong tiếng Nhật truyền thống, kết thúc câu hỏi dùng dấu chấm 。thay vì dấu ?.",
    ],
    examples: [
      {
        id: "ex3-1",
        tokens: [
          { text: "ミラーさん" },
          { text: "は", isParticle: true },
          { text: "アメリカ人", furigana: "じん" },
          { text: "ですか", isParticle: true },
          { text: "。" },
        ],
        meaningVi: "Anh Miller có phải là người Mỹ không?",
      },
    ],
  },
  // 4. ~も
  {
    id: "g1-4",
    num: 4,
    pattern: "~も",
    structure: {
      badges: [
        { text: "N1", isBadge: true },
        { text: "も", isBadge: false, isParticle: true },
        { text: "N2", isBadge: true },
        { text: "です", isBadge: false, isParticle: true },
      ],
      notes: "Trợ từ も thay thế hoàn toàn cho trợ từ は",
    },
    meaningVi: "N1 cũng là N2.",
    usageList: [
      "Trợ từ も dùng khi danh từ đi kèm có cùng tính chất hoặc trạng thái với đối tượng được nhắc trước đó.",
      "Tuyệt đối không dùng đồng thời はも.",
    ],
    examples: [
      {
        id: "ex4-1",
        tokens: [
          { text: "グエンさん" },
          { text: "も", isParticle: true },
          { text: "会社員", furigana: "かいしゃいん" },
          { text: "です", isParticle: true },
          { text: "。" },
        ],
        meaningVi: "Anh Nguyễn cũng là nhân viên công ty.",
      },
    ],
  },
  // 5. ~の~
  {
    id: "g1-5",
    num: 5,
    pattern: "~の~",
    structure: {
      badges: [
        { text: "N1", isBadge: true },
        { text: "の", isBadge: false, isParticle: true },
        { text: "N2", isBadge: true },
      ],
      notes: "N1 bổ nghĩa cho N2",
    },
    meaningVi: "N2 của N1 / N2 thuộc N1.",
    usageList: [
      "N1 đứng trước để bổ nghĩa, chỉ xuất xứ, sở thuộc hoặc quyền sở hữu của N2.",
    ],
    examples: [
      {
        id: "ex5-1",
        tokens: [
          { text: "わたし" },
          { text: "の", isParticle: true },
          { text: "本", furigana: "ほん" },
          { text: "です", isParticle: true },
          { text: "。" },
        ],
        meaningVi: "Đây là cuốn sách của tôi.",
      },
    ],
  },
  // 6. ~も~です
  {
    id: "g1-6",
    num: 6,
    pattern: "~も~です",
    structure: {
      badges: [
        { text: "N1", isBadge: true },
        { text: "も", isBadge: false, isParticle: true },
        { text: "N2", isBadge: true },
        { text: "です", isBadge: false, isParticle: true },
      ],
      notes: "Ôn tập và mở rộng kết hợp trợ từ",
    },
    meaningVi: "...cũng là...",
    usageList: [
      "Dùng trong câu khẳng định lặp lại thuộc tính.",
    ],
    examples: [
      {
        id: "ex6-1",
        tokens: [
          { text: "アンさん" },
          { text: "も", isParticle: true },
          { text: "ベトナム人", furigana: "じん" },
          { text: "です", isParticle: true },
          { text: "。" },
        ],
        meaningVi: "Bạn An cũng là người Việt Nam.",
      },
    ],
  },
];

// 25 BÀI MINNA N5
const MINNA_N5_LESSONS: GrammarLesson[] = Array.from({ length: 25 }, (_, i) => ({
  lessonNum: i + 1,
  title: `Bài ${i + 1}`,
  countDesc: `${i === 0 ? 6 : Math.floor(4 + (i % 3))} ngữ pháp`,
  isFreeTrial: i < 2, // Bài 1 & 2 miễn phí, bài 3+ khóa
  grammarPoints: B1_GRAMMAR_POINTS,
}));

// COURSES LIST (ẢNH 1 & ẢNH 2)
const GRAMMAR_COURSES: GrammarCourse[] = [
  {
    id: "minna-n5",
    level: "N5",
    title: "MINNA N5",
    subtitle: "25 bài • 136 ngữ pháp",
    stats: "25 bài",
    meta: "Minna no Nihongo I",
    colorScheme: {
      bookSpine: "bg-emerald-500",
      ribbon: "bg-emerald-600",
      text: "text-emerald-700",
      badgeBg: "bg-emerald-600",
    },
    lessons: MINNA_N5_LESSONS,
  },
  {
    id: "minna-n4",
    level: "N4",
    title: "MINNA N4",
    subtitle: "25 bài • 97 ngữ pháp",
    stats: "25 bài",
    meta: "Minna no Nihongo II",
    colorScheme: {
      bookSpine: "bg-sky-500",
      ribbon: "bg-sky-600",
      text: "text-sky-700",
      badgeBg: "bg-sky-500",
    },
    lessons: MINNA_N5_LESSONS.map((l) => ({ ...l, grammarPoints: B1_GRAMMAR_POINTS })),
  },
  {
    id: "trung-tu-n3",
    level: "N3",
    title: "TRÚNG TỦ N3",
    subtitle: "17 bài • 114 ngữ pháp",
    stats: "17 bài",
    meta: "Từ đề thi JLPT các năm",
    colorScheme: {
      bookSpine: "bg-indigo-600",
      ribbon: "bg-indigo-700",
      text: "text-indigo-700",
      badgeBg: "bg-indigo-600",
    },
    lessons: MINNA_N5_LESSONS.slice(0, 17).map((l) => ({ ...l, grammarPoints: B1_GRAMMAR_POINTS })),
  },
  {
    id: "trung-tu-n2",
    level: "N2",
    title: "TRÚNG TỦ N2",
    subtitle: "18 bài • 116 ngữ pháp",
    stats: "18 bài",
    meta: "Từ đề thi JLPT các năm",
    colorScheme: {
      bookSpine: "bg-amber-600",
      ribbon: "bg-amber-700",
      text: "text-amber-700",
      badgeBg: "bg-amber-600",
    },
    lessons: MINNA_N5_LESSONS.slice(0, 18).map((l) => ({ ...l, grammarPoints: B1_GRAMMAR_POINTS })),
  },
  {
    id: "trung-tu-n1",
    level: "N1",
    title: "TRÚNG TỦ N1",
    subtitle: "18 bài • 126 ngữ pháp",
    stats: "18 bài",
    meta: "Từ đề thi JLPT các năm",
    colorScheme: {
      bookSpine: "bg-rose-600",
      ribbon: "bg-rose-700",
      text: "text-rose-700",
      badgeBg: "bg-rose-600",
    },
    lessons: MINNA_N5_LESSONS.slice(0, 18).map((l) => ({ ...l, grammarPoints: B1_GRAMMAR_POINTS })),
  },
];

type GrammarView =
  | "ROADMAP"         // Ảnh 1, 2: TRỢ TỪ Hero + Khóa học
  | "LESSONS_GRID"    // Danh sách các bài (Bài 1..25 có khóa bài 3+)
  | "LESSON_GRAMMAR"  // Ảnh 3: BÀI X - N5 • Ngữ pháp (Danh sách mẫu ngữ pháp)
  | "GRAMMAR_DETAIL"  // Ảnh 4 -> 8: Hộp thoại xem ngữ pháp chi tiết có bật tắt Furigana
  | "TROTU_VIEW";     // Khóa Trợ từ đặc biệt học qua hình ảnh

export default function NguphapPage() {
  const { user } = useAuth();
  const [currentView, setCurrentView] = useState<GrammarView>("ROADMAP");
  const [selectedCourse, setSelectedCourse] = useState<GrammarCourse>(GRAMMAR_COURSES[0]);
  const [selectedLesson, setSelectedLesson] = useState<GrammarLesson>(MINNA_N5_LESSONS[0]);
  const [selectedPointIdx, setSelectedPointIdx] = useState<number>(0);

  // Furigana Global Toggle (Ảnh 4, 5, 6, 7)
  const [showFurigana, setShowFurigana] = useState(true);

  // Expanded translation state for each example
  const [revealedTranslations, setRevealedTranslations] = useState<Record<string, boolean>>({});

  // Learned status tracking
  const [learnedPoints, setLearnedPoints] = useState<Record<string, boolean>>({});

  // Lock Modal State & Real Backend Enrollment Integration
  const { isLevelApproved, getLevelStatus, isDemo } = useEnrollments();
  const currentLevel = selectedCourse.level;
  const isApproved = isLevelApproved(currentLevel);
  const levelStatus = getLevelStatus(currentLevel);

  const [showLockModal, setShowLockModal] = useState(false);
  const [subscriptionModalOpen, setSubscriptionModalOpen] = useState(false);
  const [lockedLessonTarget, setLockedLessonTarget] = useState<number | null>(null);

  // Lesson accessibility:
  // - Teacher/Admin or approved students for this level can access all lessons.
  // - Otherwise, only lessons marked as isFreeTrial (Lessons 1 & 2 in N5) are accessible for trial.
  const isLessonAccessible = (lesson: GrammarLesson) => {
    if (isApproved) return true;
    return lesson.isFreeTrial;
  };

  // Quick Lesson Picker Modal (< ⁝≡ CHỌN BÀI > ở Ảnh 3)
  const [showLessonPicker, setShowLessonPicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const GRAMMAR_COURSE_ITEMS = [
    {
      id: "minna-n5",
      level: "N5" as const,
      code: "Ngữ pháp N5",
      title: "Minna no Nihongo N5",
      subtitle: "Minna no Nihongo I • Nhập môn",
      lessonsCount: 25,
      grammarCount: 136,
      colorAccent: "#5B51D8",
      bgArtwork: "from-[#EDEAF9] to-[#E5E0F5] dark:from-[#262233] dark:to-[#1E1A29]",
      iconType: "fuji",
    },
    {
      id: "minna-n4",
      level: "N4" as const,
      code: "Ngữ pháp N4",
      title: "Minna no Nihongo N4",
      subtitle: "Minna no Nihongo II • Sơ cấp",
      lessonsCount: 25,
      grammarCount: 97,
      colorAccent: "#C85A78",
      bgArtwork: "from-[#FCECEF] to-[#F9E2E7] dark:from-[#332228] dark:to-[#2A1A20]",
      iconType: "torii",
    },
    {
      id: "trung-tu-n3",
      level: "N3" as const,
      code: "Ngữ pháp N3",
      title: "Ngữ pháp Trúng tủ N3",
      subtitle: "Từ đề thi JLPT các năm • Trung cấp",
      lessonsCount: 17,
      grammarCount: 114,
      colorAccent: "#3A8B78",
      bgArtwork: "from-[#EBF5F3] to-[#E0EEEB] dark:from-[#1E2E2A] dark:to-[#172421]",
      iconType: "pagoda",
    },
    {
      id: "trung-tu-n2",
      level: "N2" as const,
      code: "Ngữ pháp N2",
      title: "Ngữ pháp Trúng tủ N2",
      subtitle: "Từ đề thi JLPT các năm • Thượng cấp",
      lessonsCount: 18,
      grammarCount: 116,
      colorAccent: "#CF9556",
      bgArtwork: "from-[#FDF5EB] to-[#F7EADA] dark:from-[#33291F] dark:to-[#281F17]",
      iconType: "castle",
    },
  ];

  const currentGrammar = selectedLesson.grammarPoints[selectedPointIdx] || B1_GRAMMAR_POINTS[0];

  // Speech Synthesizer
  const speakSentence = (tokens: GrammarToken[]) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const rawText = tokens.map((t) => t.text).join("");
      const u = new SpeechSynthesisUtterance(rawText);
      u.lang = "ja-JP";
      u.rate = 0.85;
      window.speechSynthesis.speak(u);
    }
  };

  const handleSelectLesson = (lesson: GrammarLesson) => {
    if (isLessonAccessible(lesson)) {
      setSelectedLesson(lesson);
      setCurrentView("LESSON_GRAMMAR");
      setShowLessonPicker(false);
      setSelectedPointIdx(0);
      setRevealedTranslations({});
    } else {
      setLockedLessonTarget(lesson.lessonNum);
      setShowLockModal(true);
    }
  };

  const toggleTranslation = (exId: string) => {
    setRevealedTranslations((prev) => ({
      ...prev,
      [exId]: !prev[exId],
    }));
  };

  const toggleLearned = (ptId: string) => {
    setLearnedPoints((prev) => ({
      ...prev,
      [ptId]: !prev[ptId],
    }));
  };

  return (
    <div className="min-h-screen bg-[#F7F5EF] dark:bg-[#18151A] text-[var(--ink)] flex flex-col font-sans transition-colors">
      <Navbar />

      <main className="flex-1 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-8">

          {/* ========================================================================= */}
          {/* 1. VIEW: ROADMAP NGỮ PHÁP (THEO MẪU ẢNH 4, KHÔNG BO GÓC TRÒN)             */}
          {/* ========================================================================= */}
          {currentView === "ROADMAP" && (
            <div className="space-y-6">
              {/* Header Box (Ảnh 4): Tiêu đề, Kanji Flash Badges, Không bo góc tròn */}
              <div className="bg-white dark:bg-[#221E26] border border-[#F2D0D6] dark:border-[#3D3645] p-6 sm:p-8 rounded-none shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-6 transition-colors">
                <div>
                  <div className="flex items-center gap-3">
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--ink)] tracking-tight">
                      Ngữ pháp
                    </h1>
                    <span className="text-2xl sm:text-3xl font-bold text-[#CF9556] dark:text-[#E5A862] font-jp">
                      文法
                    </span>
                  </div>
                  <p className="text-sm text-[var(--ink-2)] mt-2 leading-relaxed max-w-xl">
                    Ngữ pháp đi theo từng bài, giải thích cặn kẽ bản chất và ví dụ thực tế. Học xong luyện phản xạ để làm chủ mẫu câu.
                  </p>
                  <div className="mt-3 flex items-center gap-2 text-xs font-bold text-[#CF9556]">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Biên soạn: Hau Huynh</span>
                  </div>
                </div>

                {/* 5 Kanji Badges (Ảnh 4: 1 hàng ngang duy nhất, shrink-0) */}
                <div className="flex items-center gap-2 sm:gap-2.5 flex-nowrap shrink-0">
                  {[
                    { kanji: "文", color: "text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-900/50" },
                    { kanji: "法", color: "text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900/50" },
                    { kanji: "構", color: "text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50" },
                    { kanji: "文", color: "text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-900/50" },
                    { kanji: "例", color: "text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-900/50" },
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

              {/* Thanh tìm kiếm (Ảnh 4): Không bo góc tròn, phím tắt / */}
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

              {/* Special Topic: Trợ từ Cốt lõi (Featured Banner - Không bo góc tròn) */}
              <div
                onClick={() => setCurrentView("TROTU_VIEW")}
                className="bg-white dark:bg-[#221E26] border border-[#F2D0D6] dark:border-[#3D3645] hover:border-[#CF9556] dark:hover:border-[#CF9556] p-4 sm:p-5 rounded-none shadow-2xs transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-[#F7F5EF] dark:bg-[#2D2833] border border-[#F2D0D6] dark:border-[#423847] text-[#CF9556] flex items-center justify-center font-bold text-sm shrink-0">
                    🐱 助詞
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-[#CF9556]/15 text-[#CF9556] text-[10px] font-extrabold uppercase tracking-wider">
                        Đặc biệt
                      </span>
                      <h4 className="text-base sm:text-lg font-bold text-[var(--ink)] group-hover:text-[#CF9556] transition-colors">
                        Trợ từ tiếng Nhật qua hình ảnh (Comic)
                      </h4>
                    </div>
                    <p className="text-xs text-[var(--ink-2)] mt-0.5">
                      12 trợ từ cốt lõi (は, が, を, に, で, へ, と, も, から, まで...) học siêu tốc qua minh họa sinh động
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs font-bold text-[#CF9556] group-hover:translate-x-1 transition-transform shrink-0">
                  <span>Học miễn phí ngay</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>

              {/* Danh sách khóa học (Ảnh 4): Sắp xếp thứ tự N5 -> N2, Không bo góc tròn */}
              <div className="space-y-4">
                {GRAMMAR_COURSE_ITEMS.filter(
                  (c) =>
                    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    c.level.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    c.subtitle.toLowerCase().includes(searchQuery.toLowerCase())
                ).map((c) => {
                  const courseObj = GRAMMAR_COURSES.find((g) => g.id === c.id) || GRAMMAR_COURSES[0];
                  return (
                    <div
                      key={c.code}
                      onClick={() => {
                        setSelectedCourse(courseObj);
                        setCurrentView("LESSONS_GRID");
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

                        {/* Large Code Typography (Image 4) */}
                        <div className="relative z-10 text-3xl font-black tracking-wider text-[var(--ink)] font-mono">
                          {c.code}
                        </div>
                      </div>

                      {/* Middle Details: Title, Level Subtitle & Badges */}
                      <div className="flex-1 p-5 sm:px-6 sm:py-4 space-y-2">
                        <div className="flex items-center gap-3">
                          <h3 className="text-xl sm:text-2xl font-bold text-[var(--ink)] group-hover:text-[#CF9556] transition-colors">
                            {c.title}
                          </h3>
                          <span className="text-xs font-semibold text-[var(--ink-2)]">
                            • {c.subtitle}
                          </span>
                        </div>

                        {/* Stats Badges (Image 4) */}
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F7F5EF] dark:bg-[#2D2833] border border-[#F2D0D6] dark:border-[#423847] text-xs font-bold text-[var(--ink)] rounded-none">
                            <span className="font-extrabold text-[#CF9556]">{c.lessonsCount}</span> bài học
                          </span>
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F7F5EF] dark:bg-[#2D2833] border border-[#F2D0D6] dark:border-[#423847] text-xs font-bold text-[var(--ink)] rounded-none">
                            <span className="font-extrabold text-[#CF9556]">{c.grammarCount}</span> ngữ pháp
                          </span>
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F7F5EF] dark:bg-[#2D2833] border border-[#F2D0D6] dark:border-[#423847] text-xs font-bold text-[#CF9556] rounded-none">
                            Biên soạn: Hau Huynh
                          </span>
                        </div>
                      </div>

                      {/* Right Action Button (Image 4) */}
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
          {/* 2. VIEW: LESSONS GRID (CHỌN BÀI 1..25 CÓ KHÓA BÀI 3+)                     */}
          {/* ========================================================================= */}
          {currentView === "LESSONS_GRID" && (
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentView("ROADMAP")}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-none text-xs font-black text-[#2563EB] bg-[#EFF6FF] hover:bg-[#DBEAFE] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Quay lại cấp độ</span>
                </button>

                <div className="text-xs font-bold text-[#CF9556] bg-[#F7F5EF] dark:bg-[#2D2833] px-3 py-1.5 border border-[#F2D0D6] dark:border-[#423847] rounded-none">
                  Biên soạn: <strong>Hau Huynh</strong>
                </div>
              </div>

              <div className="text-center space-y-1">
                <h2 className="text-3xl sm:text-4xl font-bold font-jp text-[#1E3A8A] dark:text-white">
                  {selectedCourse.title}
                </h2>
                <p className="text-sm sm:text-base font-bold text-[#2563EB]">
                  {selectedCourse.subtitle} • {selectedCourse.meta}
                </p>
              </div>

              {/* Strict Lock Alert Banner when user not approved (Image 9) */}
              {!isApproved && (
                <div className="w-full bg-[#FFFDF0] dark:bg-[#2E281E] border border-[#FDE68A] dark:border-[#524424] rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-[#92400E] dark:text-[#FCD34D] shadow-2xs mb-6">
                  <div className="flex items-center gap-2.5">
                    <Lock className="w-4 h-4 text-[#D97706] shrink-0" />
                    <span>
                      Khóa học <strong>{selectedCourse.level}</strong> chưa được kích hoạt. Bạn cần đăng ký khóa học và chờ Giáo viên phê duyệt để vào học.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setLockedLessonTarget(null);
                      setShowLockModal(true);
                    }}
                    className="shrink-0 px-4 py-2 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
                  >
                    Xem yêu cầu mở khóa
                  </button>
                </div>
              )}

              {/* Grid 25 bài học */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5 sm:gap-4">
                {selectedCourse.lessons.map((lesson) => {
                  const isLocked = !isLessonAccessible(lesson);
                  return (
                    <div
                      key={lesson.lessonNum}
                      onClick={() => handleSelectLesson(lesson)}
                      className={`relative bg-white dark:bg-[#111827] rounded-none p-4 sm:p-5 border shadow-xs transition-all cursor-pointer text-center space-y-1 group ${
                        isLocked
                          ? "border-slate-200 bg-slate-50/70 hover:border-amber-400"
                          : "border-[#E2E8F0] dark:border-slate-800 hover:shadow-md hover:border-[#60A5FA] dark:hover:border-emerald-500"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black uppercase text-[#64748B] tracking-wider">
                          BÀI
                        </span>
                        {isLocked ? (
                          <span className="text-amber-600 bg-amber-50 p-1 rounded-none" title="Cần tài khoản học viên">
                            <Lock className="w-3.5 h-3.5" />
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                            {lesson.isFreeTrial ? "Học thử" : "Mở"}
                          </span>
                        )}
                      </div>

                      <div className={`text-3xl sm:text-4xl font-black transition-all ${
                        isLocked ? "text-slate-400 group-hover:text-amber-600" : "text-[#2563EB] group-hover:scale-105"
                      }`}>
                        {lesson.lessonNum}
                      </div>

                      <div className="text-xs font-bold text-[#64748B] pt-0.5">
                        {lesson.countDesc}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 3. VIEW: LESSON GRAMMAR LIST (ẢNH 3: BÀI 1 - N5 • NGỮ PHÁP)               */}
          {/* ========================================================================= */}
          {currentView === "LESSON_GRAMMAR" && (
            <div className="space-y-10">
              {/* TOP HEADER: ← NGỮ PHÁP N5 | < ⁝≡ CHỌN BÀI > | TRANG CHỦ (ẢNH 3) */}
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentView("LESSONS_GRID")}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-none text-xs sm:text-sm font-black text-[#2563EB] bg-[#EFF6FF] hover:bg-[#DBEAFE] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>NGỮ PHÁP {selectedCourse.level}</span>
                </button>

                {/* < ⁝≡ CHỌN BÀI > */}
                <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-none border border-[#CBD5E1] shadow-2xs">
                  <button
                    type="button"
                    onClick={() => {
                      const idx = selectedCourse.lessons.findIndex((l) => l.lessonNum === selectedLesson.lessonNum);
                      if (idx > 0) handleSelectLesson(selectedCourse.lessons[idx - 1]);
                    }}
                    disabled={selectedLesson.lessonNum <= 1}
                    className="p-1 rounded-none hover:bg-slate-100 text-slate-500 disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowLessonPicker(true)}
                    className="flex items-center gap-1.5 px-3 py-1 text-xs font-black text-[#1E293B] hover:text-[#2563EB] cursor-pointer"
                  >
                    <ListChecks className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>CHỌN BÀI</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const idx = selectedCourse.lessons.findIndex((l) => l.lessonNum === selectedLesson.lessonNum);
                      if (idx < selectedCourse.lessons.length - 1) handleSelectLesson(selectedCourse.lessons[idx + 1]);
                    }}
                    disabled={selectedLesson.lessonNum >= selectedCourse.lessons.length}
                    className="p-1 rounded-none hover:bg-slate-100 text-slate-500 disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* TRANG CHỦ */}
                <Link
                  href="/"
                  className="px-4 py-2 rounded-none bg-[#DBEAFE] hover:bg-[#BFDBFE] text-xs sm:text-sm font-black text-[#2563EB] transition-colors cursor-pointer"
                >
                  TRANG CHỦ
                </Link>
              </div>

              {/* HEADING (ẢNH 3) */}
              <div className="text-center space-y-1">
                <h2 className="text-4xl sm:text-5xl font-bold font-jp text-[#1E3A8A] dark:text-white tracking-tight">
                  BÀI {selectedLesson.lessonNum}
                </h2>
                <p className="text-sm sm:text-base font-extrabold text-[#2563EB] tracking-wider">
                  {selectedCourse.level} • Ngữ pháp
                </p>
              </div>

              {/* GRAMMAR POINTS LIST (ẢNH 3: CÁC Ô CHỮ BO TRÒN DÀI) */}
              <div className="max-w-2xl mx-auto space-y-3.5">
                {selectedLesson.grammarPoints.map((pt, idx) => {
                  const isDone = learnedPoints[pt.id];
                  return (
                    <div
                      key={pt.id}
                      onClick={() => {
                        setSelectedPointIdx(idx);
                        setCurrentView("GRAMMAR_DETAIL");
                      }}
                      className="bg-white dark:bg-[#111827] rounded-none p-4 sm:p-5 border border-[#E2E8F0] dark:border-slate-800 shadow-xs hover:shadow-md hover:border-[#60A5FA] dark:hover:border-emerald-500 transition-all cursor-pointer flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-8 h-8 rounded-none flex items-center justify-center font-black text-xs ${
                          isDone ? "bg-emerald-100 text-emerald-700" : "bg-[#EFF6FF] text-[#2563EB]"
                        }`}>
                          {isDone ? "✓" : pt.num}
                        </div>

                        <div className="text-base sm:text-lg font-bold font-jp text-[#1E293B] dark:text-white dark:drop-shadow-[0_0_12px_rgba(255,255,255,0.35)] group-hover:text-[#2563EB] dark:group-hover:text-emerald-400 transition-colors">
                          {pt.pattern}
                        </div>
                      </div>

                      <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-[#2563EB] group-hover:translate-x-1 transition-all" />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 4. VIEW: GRAMMAR DETAIL MODAL (ẢNH 4 -> ẢNH 8: CÓ BẬT TẮT FURIGANA)      */}
          {/* ========================================================================= */}
          {currentView === "GRAMMAR_DETAIL" && (
            <div className="max-w-3xl mx-auto bg-white dark:bg-[#0c121d] rounded-none p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-6 text-[#1E293B] dark:text-white">
              {/* TOP BAR: NGỮ PHÁP 1 | TOGGLE FURIGANA | ✕ (ẢNH 4, 7) */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h3 className="text-lg sm:text-xl font-bold font-jp text-[#1E3A8A] dark:text-white">
                  NGỮ PHÁP {currentGrammar.num}
                </h3>

                {/* TOGGLE FURIGANA SWITCH (ẢNH 4, 5, 6, 7) */}
                <div className="flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => setShowFurigana(!showFurigana)}
                    className={`w-11 h-6 rounded-none transition-colors relative cursor-pointer p-0.5 ${
                      showFurigana ? "bg-[#2563EB]" : "bg-slate-300"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-none bg-white shadow-xs transition-transform ${
                        showFurigana ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 pt-0.5">
                    FURIGANA
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setCurrentView("LESSON_GRAMMAR")}
                  className="w-9 h-9 rounded-none bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* ILLUSTRATION BANNER (ẢNH 4 & ẢNH 7) */}
              {currentGrammar.illustration && (
                <div className="w-full py-8 bg-[#F8FAFC] dark:bg-[#111827] rounded-none border border-slate-100 dark:border-slate-800 flex items-center justify-center relative overflow-hidden">
                  <div className="flex items-center gap-6 sm:gap-10">
                    {/* Blue Mascot with Speech bubble */}
                    <div className="flex flex-col items-center relative">
                      <div className="absolute -top-11 left-1/2 -translate-x-1/2 bg-white dark:bg-slate-900 px-3 py-1 rounded-none border border-slate-300 dark:border-slate-700 shadow-2xs text-xs font-bold text-slate-800 dark:text-white whitespace-nowrap">
                        <span>{currentGrammar.illustration.speechLeft}</span>
                        <span className="block text-[9px] text-slate-400 font-normal">{currentGrammar.illustration.speechLeftSub}</span>
                      </div>
                      <div className="w-12 h-12 rounded-none bg-[#2563EB] text-white flex items-center justify-center text-lg font-bold shadow-md">
                        •‿•
                      </div>
                    </div>

                    {/* Center Tag */}
                    <div className="px-4 py-2 rounded-none border-2 border-orange-400 bg-white dark:bg-slate-900 font-bold text-sm text-slate-700 dark:text-white shadow-xs">
                      {currentGrammar.illustration.tagCenter}
                    </div>

                    {/* Orange Mascot */}
                    <div className="w-12 h-12 rounded-none bg-orange-500 text-white flex items-center justify-center text-lg font-bold shadow-md">
                      •‿•
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 1: CẤU TRÚC (ẢNH 4, 6) */}
              <div className="bg-[#F8FAFC] dark:bg-[#111827] rounded-none p-5 border border-slate-200/80 dark:border-slate-800 space-y-3">
                <div className="text-xs font-black uppercase tracking-wider text-[#2563EB] dark:text-sky-400">
                  CẤU TRÚC
                </div>

                <div className="flex items-center gap-2 flex-wrap text-xl sm:text-2xl font-bold font-jp text-slate-800 dark:text-white dark:drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">
                  {currentGrammar.structure.badges.map((b, i) => (
                    <React.Fragment key={i}>
                      {b.isBadge ? (
                        <span className="px-3 py-1 rounded-none bg-sky-100 dark:bg-sky-900/60 text-sky-800 dark:text-sky-200 font-mono text-base sm:text-lg border border-transparent dark:border-sky-800">
                          {b.text}
                        </span>
                      ) : (
                        <span className={b.isParticle ? "text-slate-900 dark:text-amber-400 font-bold" : "text-slate-700 dark:text-white font-bold"}>
                          {b.text}
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </div>

                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium border-t border-slate-200/60 dark:border-slate-800 pt-2 flex items-center gap-2">
                  <span className="font-bold">Chú thích:</span>
                  <span className="px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300 font-mono text-[11px] font-bold border border-transparent dark:border-sky-800">N</span>
                  <span>danh từ</span>
                </div>
              </div>

              {/* SECTION 2: Ý NGHĨA (ẢNH 4, 6) */}
              <div className="bg-[#EFF6FF]/60 dark:bg-sky-950/30 rounded-none p-5 border border-blue-100 dark:border-sky-900/40 space-y-2">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#2563EB] dark:text-sky-400">
                  <BookOpen className="w-4 h-4" />
                  <span>Ý NGHĨA</span>
                </div>
                <div className="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-100 leading-relaxed pl-1">
                  • {currentGrammar.meaningVi}
                </div>
              </div>

              {/* SECTION 3: CÁCH DÙNG (ẢNH 6) */}
              {currentGrammar.usageList.length > 0 && (
                <div className="bg-[#FBF9FE] dark:bg-purple-950/20 rounded-none p-5 border border-purple-100 dark:border-purple-900/40 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-purple-700 dark:text-purple-300">
                    <Target className="w-4 h-4" />
                    <span>CÁCH DÙNG</span>
                  </div>
                  <div className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed pl-1 font-medium">
                    {currentGrammar.usageList.map((u, i) => (
                      <p key={i}>• {u}</p>
                    ))}
                  </div>
                </div>
              )}

              {/* SECTION 4: CHÚ Ý (ẢNH 5, 6) */}
              {currentGrammar.caution && (
                <div className="bg-amber-50 dark:bg-amber-950/30 rounded-none p-4 sm:p-5 border border-amber-200 dark:border-amber-900/40 text-amber-900 dark:text-amber-200 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-800 dark:text-amber-300">
                    <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span>CHÚ Ý</span>
                  </div>
                  <p className="text-xs sm:text-sm font-semibold pl-1">
                    • {currentGrammar.caution}
                  </p>
                </div>
              )}

              {/* SECTION 5: VÍ DỤ (ẢNH 5, 8) */}
              <div className="space-y-3">
                <div className="text-xs font-black uppercase tracking-wider text-[#2563EB] dark:text-sky-400 flex items-center gap-2">
                  <span>💬 VÍ DỤ</span>
                </div>

                <div className="space-y-3">
                  {currentGrammar.examples.map((ex) => {
                    const isRevealed = revealedTranslations[ex.id];
                    return (
                      <div
                        key={ex.id}
                        className="bg-white dark:bg-[#111827] rounded-none p-4 sm:p-5 border-l-4 border-l-[#2563EB] border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2"
                      >
                        <div className="flex items-center justify-between gap-4">
                          {/* Japanese Sentence with toggleable Furigana */}
                          <div className="text-lg sm:text-xl font-bold font-jp text-slate-800 dark:text-white dark:drop-shadow-[0_0_12px_rgba(255,255,255,0.35)] leading-loose flex items-baseline gap-1 flex-wrap">
                            {ex.tokens.map((tok, ti) => {
                              if (tok.furigana) {
                                return (
                                  <ruby key={ti} className="ruby-text">
                                    <span className={tok.isParticle ? "text-[#2563EB] dark:text-sky-400 font-black" : "text-slate-800 dark:text-white"}>
                                      {tok.text}
                                    </span>
                                    {showFurigana && (
                                      <rt className="text-[10px] text-slate-500 font-normal">
                                        {tok.furigana}
                                      </rt>
                                    )}
                                  </ruby>
                                );
                              }
                              return (
                                <span
                                  key={ti}
                                  className={tok.isParticle ? "text-[#2563EB] dark:text-sky-400 font-black" : "text-slate-800 dark:text-white"}
                                >
                                  {tok.text}
                                </span>
                              );
                            })}
                          </div>

                          <button
                            type="button"
                            onClick={() => speakSentence(ex.tokens)}
                            className="p-2 rounded-none bg-blue-50 hover:bg-blue-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-blue-600 dark:text-sky-300 border border-transparent dark:border-slate-700 cursor-pointer flex-shrink-0"
                            title="Nghe phát âm câu ví dụ"
                          >
                            <Volume2 className="w-5 h-5" />
                          </button>
                        </div>

                        {/* Collapsible translation (Ảnh 5, 8: Bấm để xem bản dịch) */}
                        <div className="pt-1">
                          {!isRevealed ? (
                            <button
                              type="button"
                              onClick={() => toggleTranslation(ex.id)}
                              className="text-xs font-bold text-slate-400 dark:text-slate-400 hover:text-blue-600 dark:hover:text-sky-300 transition-colors cursor-pointer"
                            >
                              Bấm để xem bản dịch
                            </button>
                          ) : (
                            <div
                              onClick={() => toggleTranslation(ex.id)}
                              className="text-xs sm:text-sm text-slate-600 dark:text-slate-200 font-semibold cursor-pointer animate-in fade-in duration-150"
                            >
                              {ex.meaningVi}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ACTION: ĐÁNH DẤU ĐÃ HỌC (ẢNH 8) */}
              <div className="pt-3">
                <button
                  type="button"
                  onClick={() => toggleLearned(currentGrammar.id)}
                  className={`w-full py-3 px-4 rounded-none border-2 border-dashed font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    learnedPoints[currentGrammar.id]
                      ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-700 dark:text-emerald-300 shadow-xs"
                      : "bg-[#F8FAFC] dark:bg-slate-900 border-blue-300 dark:border-slate-700 text-blue-600 dark:text-sky-400 hover:bg-blue-50 dark:hover:bg-slate-800"
                  }`}
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>{learnedPoints[currentGrammar.id] ? "ĐÃ HOÀN THÀNH MẪU NGỮ PHÁP NÀY" : "ĐÁNH DẤU ĐÃ HỌC"}</span>
                </button>
              </div>

              {/* FOOTER BAR: < TRƯỚC | 1/6 | SAU > (ẢNH 4, 5, 6, 7, 8) */}
              <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setSelectedPointIdx((selectedPointIdx - 1 + selectedLesson.grammarPoints.length) % selectedLesson.grammarPoints.length)}
                  className="px-4 py-2 rounded-none bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold cursor-pointer"
                >
                  &lt; TRƯỚC
                </button>

                <span className="text-xs font-black text-slate-500 font-mono">
                  {selectedPointIdx + 1} / {selectedLesson.grammarPoints.length}
                </span>

                <button
                  type="button"
                  onClick={() => setSelectedPointIdx((selectedPointIdx + 1) % selectedLesson.grammarPoints.length)}
                  className="px-4 py-2 rounded-none bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold cursor-pointer"
                >
                  SAU &gt;
                </button>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 5. VIEW: TRỢ TỪ (KHÓA HỌC ĐẶC BIỆT QUA HÌNH ẢNH)                           */}
          {/* ========================================================================= */}
          {currentView === "TROTU_VIEW" && (
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentView("ROADMAP")}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-none text-xs font-black text-[#2563EB] bg-[#EFF6FF] hover:bg-[#DBEAFE] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Quay lại lộ trình</span>
                </button>
                <div className="text-xs font-bold text-slate-500">
                  Biên soạn: <strong>Hau Huynh</strong>
                </div>
              </div>

              <div className="text-center space-y-2">
                <span className="px-3 py-1 rounded-none bg-purple-100 text-purple-700 text-xs font-black uppercase">
                  GIÁO TRÌNH ĐẶC BIỆT
                </span>
                <h2 className="text-3xl sm:text-4xl font-bold font-jp text-[#1E3A8A] dark:text-white">
                  12 TRỢ TỪ CỐT LÕI QUA HÌNH ẢNH
                </h2>
                <p className="text-xs sm:text-sm font-semibold text-slate-600">
                  Hiểu rõ bản chất từng trợ từ tiếng Nhật mà không bị nhầm lẫn
                </p>
              </div>

              {/* 12 Particles Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 max-w-5xl mx-auto">
                {[
                  { particle: "は", reading: "wa", title: "Chủ đề câu", desc: "Đánh dấu chủ đề muốn nói đến trong câu", example: "わたしは学生です" },
                  { particle: "が", reading: "ga", title: "Chủ ngữ ngữ pháp / Hiện tượng", desc: "Nhấn mạnh chủ ngữ hoặc hiện tượng tự nhiên", example: "ねこが来ました" },
                  { particle: "を", reading: "o", title: "Tác động hành động", desc: "Đứng sau tân ngữ trực tiếp chịu tác động", example: "ごはんを食べます" },
                  { particle: "に", reading: "ni", title: "Thời điểm / Đích đến / Tồn tại", desc: "Chỉ thời gian xác định hoặc nơi chốn tồn tại", example: "７時に起きます" },
                  { particle: "へ", reading: "e", title: "Phương hướng chuyển động", desc: "Chỉ hướng đi của hành động di chuyển", example: "日本へ行きます" },
                  { particle: "で", reading: "de", title: "Nơi diễn ra hành động / Phương tiện", desc: "Địa điểm hành động hoặc bằng cách thức gì", example: "電車で行きます" },
                  { particle: "と", reading: "to", title: "Cùng với / Liệt kê toàn bộ", desc: "Đi cùng ai đó hoặc liệt kê A và B", example: "友達と話します" },
                  { particle: "も", reading: "mo", title: "Cũng", desc: "Đồng nhất tính chất với đối tượng trước", example: "わたしもベトナム人です" },
                  { particle: "から", reading: "kara", title: "Từ đâu / Bắt đầu", desc: "Điểm xuất phát về không gian hoặc thời gian", example: "ハノイから来ました" },
                  { particle: "まで", reading: "made", title: "Đến đâu / Kết thúc", desc: "Điểm giới hạn cuối cùng", example: "５時まで勉強します" },
                  { particle: "より", reading: "yori", title: "So sánh hơn", desc: "So với đối tượng kia thì hơn", example: "車より飛行機のほうが速い" },
                  { particle: "か", reading: "ka", title: "Nghi vấn / Hoặc là", desc: "Đặt cuối câu hỏi hoặc liên kết lựa chọn", example: "本かノートを買います" },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-white rounded-none p-6 border border-slate-200 shadow-sm hover:shadow-lg transition-all space-y-3 group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-none bg-blue-50 text-blue-600 font-black text-2xl flex items-center justify-center shadow-2xs group-hover:scale-110 transition-transform">
                        {item.particle}
                      </div>
                      <span className="text-xs font-mono font-bold text-slate-400">
                        /{item.reading}/
                      </span>
                    </div>

                    <div>
                      <h4 className="text-base font-bold font-jp text-slate-800 dark:text-white">
                        {item.title}
                      </h4>
                      <p className="text-xs text-slate-500 font-medium leading-relaxed pt-1">
                        {item.desc}
                      </p>
                    </div>

                    <div className="bg-slate-50 dark:bg-[#111827] p-2.5 rounded-none border border-slate-100 dark:border-slate-800 text-xs font-bold text-blue-900 dark:text-sky-300 flex items-center justify-between">
                      <span>{item.example}</span>
                      <button
                        type="button"
                        onClick={() => {
                          if (typeof window !== "undefined" && "speechSynthesis" in window) {
                            window.speechSynthesis.cancel();
                            const u = new SpeechSynthesisUtterance(item.example);
                            u.lang = "ja-JP";
                            window.speechSynthesis.speak(u);
                          }
                        }}
                        className="text-blue-500 hover:text-blue-700"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* QUICK LESSON PICKER MODAL (KHI BẤM CHỌN BÀI Ở ẢNH 3)                       */}
          {/* ========================================================================= */}
          {showLessonPicker && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
              <div className="relative w-full max-w-xl bg-white rounded-none p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-xl font-bold font-jp text-[#1E3A8A] dark:text-white">
                    CHỌN BÀI HỌC ({selectedCourse.title})
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowLessonPicker(false)}
                    className="w-8 h-8 rounded-none bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 max-h-[60vh] overflow-y-auto p-1">
                  {selectedCourse.lessons.map((l) => {
                    const isLocked = !isLessonAccessible(l);
                    return (
                      <button
                        key={l.lessonNum}
                        type="button"
                        onClick={() => handleSelectLesson(l)}
                        className={`p-3 rounded-none border text-center transition-all cursor-pointer ${
                          l.lessonNum === selectedLesson.lessonNum
                            ? "bg-blue-600 text-white border-blue-600 font-black shadow-md"
                            : isLocked
                            ? "bg-slate-50 text-slate-400 border-slate-200"
                            : "bg-white hover:bg-blue-50 text-slate-700 border-slate-200 font-bold"
                        }`}
                      >
                        <div className="text-[10px] uppercase">{isLocked ? "🔒 Khóa" : "Bài"}</div>
                        <div className="text-lg font-black">{l.lessonNum}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* LOCK MODAL DIALOG (CẦN TÀI KHOẢN HỌC VIÊN CHÍNH THỨC - KHỚP 100% ẢNH 10)  */}
          {/* ========================================================================= */}
          {showLockModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
              <div className="relative w-full max-w-md bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-amber-200 text-center space-y-4">
                <button
                  type="button"
                  onClick={() => setShowLockModal(false)}
                  className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="w-16 h-16 mx-auto rounded-2xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center shadow-inner">
                  <Lock className="w-8 h-8" />
                </div>

                <div className="space-y-1">
                  <div className="inline-block px-3.5 py-1 rounded-full bg-[#FEF3C7] dark:bg-amber-950/60 text-[#92400E] dark:text-amber-200 text-xs font-bold tracking-wide">
                    {lockedLessonTarget ? `BÀI ${lockedLessonTarget} ĐANG KHÓA` : `KHÓA HỌC ${selectedCourse.level} ĐANG KHÓA`}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                    Cần Tài Khoản Học Viên Chính Thức
                  </h3>
                </div>

                <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed text-left bg-[#FFFDF8] dark:bg-slate-900/60 p-4 rounded-xl border border-amber-100 dark:border-slate-800 space-y-2">
                  <p>
                    • <strong>Khóa học yêu cầu phê duyệt:</strong> Cần tài khoản học viên chính thức có đăng ký khóa học đã được <strong>Giáo viên phê duyệt</strong> để truy cập bài học.
                  </p>
                  <p>
                    • Học viên ở trạng thái <strong>Chờ duyệt (PENDING)</strong> hoặc <strong>Từ chối (REJECTED)</strong> sẽ không thể truy cập nội dung bài học.
                  </p>
                </div>

                <div className="bg-[#FFFBEB] dark:bg-amber-950/30 rounded-xl p-3.5 border border-[#FDE68A] dark:border-amber-900/40 text-xs text-left">
                  {user ? (
                    <>
                      <p className="font-bold text-slate-800 dark:text-slate-200">
                        Tài khoản hiện tại: <span className="text-[#92400E] dark:text-amber-400">{user.email}</span>
                      </p>
                      <p className="text-[11px] text-amber-800 dark:text-amber-300 pt-1">
                        Trạng thái: <strong>
                          {levelStatus === "PENDING"
                            ? "Đang chờ Thầy Hậu phê duyệt (PENDING). Vui lòng đợi Thầy duyệt."
                            : levelStatus === "REJECTED"
                            ? "Đơn đăng ký bị từ chối (REJECTED). Vui lòng nộp lại đơn."
                            : "Chưa được kích hoạt học viên."}
                        </strong>
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-bold text-slate-800 dark:text-slate-200">
                        Tài khoản hiện tại: <span className="text-slate-500 dark:text-slate-400">Chưa đăng nhập</span>
                      </p>
                      <p className="text-[11px] text-amber-800 dark:text-amber-300 pt-1">
                        Trạng thái: <strong>Vui lòng đăng nhập hoặc đăng ký tài khoản.</strong>
                      </p>
                    </>
                  )}
                </div>

                <div className="space-y-2 pt-1">
                  <Link
                    href={`/courses/${COURSE_SLUG_MAP[selectedCourse.level] || 'khoa-hoc-tieng-nhat-n5-nhap-mon-toan-dien'}?confirm=1`}
                    className="w-full py-3.5 px-4 rounded-xl bg-linear-to-r from-[#D97706] to-[#EA580C] hover:from-[#B45309] hover:to-[#C2410C] text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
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
                    className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] hover:from-[#4338CA] hover:to-[#6D28D9] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer"
                  >
                    <Crown className="w-4 h-4 text-amber-300" />
                    <span>Nâng cấp lên gói Plus</span>
                  </button>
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
