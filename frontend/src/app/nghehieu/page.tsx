"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Headphones,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Lock,
  LockOpen,
  Phone,
  LogIn,
  X,
  Volume2,
  Check,
  CircleCheck,
  CircleX,
  LayoutGrid,
  Settings,
  Flame,
  Radio,
  Search,
  ArrowRight,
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

export interface ListeningQuestion {
  id: string;
  qNum: number;
  questionText: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ListeningExercise {
  id: string;
  itemNum: number;
  title: string;
  audioDuration: string;
  scriptJp: string;
  scriptVi: string;
  hasIllustration?: boolean;
  illustrationType?: "SHELF_CUPS" | "CLOCK" | "MAP";
  questions: ListeningQuestion[];
}

export interface ListeningLesson {
  lessonNum: number;
  title: string;
  durationInfo: string;
  countDesc: string;
  isFreeTrial: boolean;
  exercises: ListeningExercise[];
}

export interface ListeningMondai {
  id: "MONDAI_1" | "MONDAI_2" | "MONDAI_3" | "MONDAI_4";
  num: number;
  title: string;
  subtitle: string;
  stats: string;
  lessons: ListeningLesson[];
}

export interface ListeningCourse {
  level: "N5" | "N4" | "N3" | "N2";
  title: string;
  code?: string;
  lessonsCount: string;
  questionsCount: string;
  colorScheme: {
    bookSpine: string;
    ribbon: string;
    text: string;
  };
  mondais: ListeningMondai[];
}

// =========================================================================
// DATASET: N5 NGHE HIỂU (KHỚP 100% ẢNH 1 ĐẾN ẢNH 4)
// =========================================================================

// EXERCISE 1 (ẢNH 4: TRANH CÁI GIÁ ĐỰNG 4 CHIẾC CỐC)
const EXERCISE_1_CUPS: ListeningExercise = {
  id: "ex-n5-1",
  itemNum: 1,
  title: "1番",
  audioDuration: "06:55",
  scriptJp: `男の人と女の人が話しています。男の人はどのコップを取りますか。
男：「棚にあるコップを取ってくれる？」
女：「ええ、どれ？ 白いコップ？ それとも黒いの？」
男：「黒いほう。大きいほうだよ。」
女：「はい、どうぞ。」
男の人はどのコップを取りますか。`,
  scriptVi: `Người đàn ông và người phụ nữ đang nói chuyện. Người đàn ông lấy chiếc cốc nào?
Nam: "Lấy hộ anh cái cốc trên giá được không?"
Nữ: "Vâng, cái nào ạ? Cái cốc màu trắng? Hay là cái màu đen?"
Nam: "Cái màu đen ấy. Cái to hơn nhé."
Nữ: "Vâng, của anh đây."
Câu hỏi: Người đàn ông lấy chiếc cốc nào?`,
  hasIllustration: true,
  illustrationType: "SHELF_CUPS",
  questions: [
    {
      id: "q-cup-1",
      qNum: 1,
      questionText: "",
      options: ["1 1", "2 2", "3 3", "4 4"],
      correctIndex: 3, // Cốc số 4: Màu đen, to hơn (黒いほう、大きいほう)
      explanation: "Người đàn ông yêu cầu: '黒いほう。大きいほうだよ' (Cái màu đen, cái to hơn). Trên giá: 1 là cốc trắng cao, 2 là cốc trắng tròn, 3 là cốc đen nhỏ, 4 là cốc đen to có quai. Vậy đáp án chính xác là cốc số 4.",
    },
  ],
};

const EXERCISE_2_TIME: ListeningExercise = {
  id: "ex-n5-2",
  itemNum: 2,
  title: "2番",
  audioDuration: "01:20",
  scriptJp: `男の人と女の人が話しています。二人は何時に会いますか。
男：「明日の映画は何時から？」
女：「２時からよ。１時半に駅で会おうか。」
男：「ちょっと早いね。１時４５分にしよう。」
女：「分かった。じゃ、そうしよう。」
二人は何時に会いますか。`,
  scriptVi: `Hai người sẽ gặp nhau lúc mấy giờ?
Nam: "Phim ngày mai mấy giờ chiếu?"
Nữ: "2 giờ. Gặp nhau lúc 1 rưỡi ở nhà ga nhé."
Nam: "Hơi sớm đấy. Để 1 giờ 45 đi."
Nữ: "Được rồi, thế nhé."
Câu hỏi: Hai người sẽ gặp nhau lúc mấy giờ?`,
  hasIllustration: false,
  questions: [
    {
      id: "q-time-2",
      qNum: 2,
      questionText: "二人は何時に会いますか。",
      options: ["1 1:00", "2 1:30", "3 1:45", "4 2:00"],
      correctIndex: 2, // 1:45
      explanation: "Người phụ nữ đề xuất 1:30, nhưng người đàn ông bảo sớm quá và đề nghị '1時45分にしよう' (Hãy hẹn lúc 1:45). Người phụ nữ đồng ý. Vậy hai người gặp nhau lúc 1:45.",
    },
  ],
};

// 10 BÀI CHO MONDAI 1 (ẢNH 3)
const MONDAI_1_LESSONS: ListeningLesson[] = [
  { lessonNum: 1, title: "BÀI 1", durationInfo: "7 câu • 7 phút", countDesc: "7 câu", isFreeTrial: true, exercises: [EXERCISE_1_CUPS, EXERCISE_2_TIME] },
  { lessonNum: 2, title: "BÀI 2", durationInfo: "7 câu • 8 phút", countDesc: "7 câu", isFreeTrial: false, exercises: [EXERCISE_1_CUPS, EXERCISE_2_TIME] },
  { lessonNum: 3, title: "BÀI 3", durationInfo: "7 câu • 7 phút", countDesc: "7 câu", isFreeTrial: false, exercises: [EXERCISE_1_CUPS, EXERCISE_2_TIME] },
  { lessonNum: 4, title: "BÀI 4", durationInfo: "7 câu • 7 phút", countDesc: "7 câu", isFreeTrial: false, exercises: [EXERCISE_1_CUPS, EXERCISE_2_TIME] },
  { lessonNum: 5, title: "BÀI 5", durationInfo: "7 câu • 8 phút", countDesc: "7 câu", isFreeTrial: false, exercises: [EXERCISE_1_CUPS, EXERCISE_2_TIME] },
  { lessonNum: 6, title: "BÀI 6", durationInfo: "8 câu • 8 phút", countDesc: "8 câu", isFreeTrial: false, exercises: [EXERCISE_1_CUPS, EXERCISE_2_TIME] },
  { lessonNum: 7, title: "BÀI 7", durationInfo: "8 câu • 7 phút", countDesc: "8 câu", isFreeTrial: false, exercises: [EXERCISE_1_CUPS, EXERCISE_2_TIME] },
  { lessonNum: 8, title: "BÀI 8", durationInfo: "15 câu • 17 phút", countDesc: "15 câu", isFreeTrial: false, exercises: [EXERCISE_1_CUPS, EXERCISE_2_TIME] },
  { lessonNum: 9, title: "BÀI 9", durationInfo: "7 câu • 9 phút", countDesc: "7 câu", isFreeTrial: false, exercises: [EXERCISE_1_CUPS, EXERCISE_2_TIME] },
  { lessonNum: 10, title: "BÀI 10", durationInfo: "7 câu • 8 phút", countDesc: "7 câu", isFreeTrial: false, exercises: [EXERCISE_1_CUPS, EXERCISE_2_TIME] },
];

// 4 MONDAI N5 (ẢNH 2)
const N5_MONDAIS: ListeningMondai[] = [
  {
    id: "MONDAI_1",
    num: 1,
    title: "MONDAI 1",
    subtitle: "Việc cần làm tiếp theo",
    stats: "10 bài • 80 câu",
    lessons: MONDAI_1_LESSONS,
  },
  {
    id: "MONDAI_2",
    num: 2,
    title: "MONDAI 2",
    subtitle: "Nghe lý do, điểm chính",
    stats: "10 bài • 67 câu",
    lessons: MONDAI_1_LESSONS,
  },
  {
    id: "MONDAI_3",
    num: 3,
    title: "MONDAI 3",
    subtitle: "Xem tranh chọn câu nói",
    stats: "10 bài • 59 câu",
    lessons: MONDAI_1_LESSONS,
  },
  {
    id: "MONDAI_4",
    num: 4,
    title: "MONDAI 4",
    subtitle: "Chọn câu đáp lại",
    stats: "10 bài • 69 câu",
    lessons: MONDAI_1_LESSONS,
  },
];

// 4 COURSES (ẢNH 1: N5 -> N2)
const LISTENING_COURSES: ListeningCourse[] = [
  {
    level: "N5",
    title: "Nghe hiểu N5",
    code: "Nghe hiểu N5",
    lessonsCount: "40 bài nghe",
    questionsCount: "275 câu",
    colorScheme: {
      bookSpine: "bg-emerald-500",
      ribbon: "bg-emerald-600",
      text: "text-emerald-700",
    },
    mondais: N5_MONDAIS,
  },
  {
    level: "N4",
    title: "Nghe hiểu N4",
    code: "Nghe hiểu N4",
    lessonsCount: "52 bài nghe",
    questionsCount: "390 câu",
    colorScheme: {
      bookSpine: "bg-sky-500",
      ribbon: "bg-sky-600",
      text: "text-sky-700",
    },
    mondais: N5_MONDAIS,
  },
  {
    level: "N3",
    title: "Nghe hiểu N3",
    code: "Nghe hiểu N3",
    lessonsCount: "130 bài nghe",
    questionsCount: "725 câu",
    colorScheme: {
      bookSpine: "bg-indigo-600",
      ribbon: "bg-indigo-700",
      text: "text-indigo-700",
    },
    mondais: N5_MONDAIS,
  },
  {
    level: "N2",
    title: "Nghe hiểu N2",
    code: "Nghe hiểu N2",
    lessonsCount: "124 bài nghe",
    questionsCount: "767 câu",
    colorScheme: {
      bookSpine: "bg-amber-600",
      ribbon: "bg-amber-700",
      text: "text-amber-700",
    },
    mondais: N5_MONDAIS,
  },
];

type NghehieuView =
  | "LEVEL_HUB"       // Ảnh 1: 4 Cấp độ N5 -> N2
  | "MONDAI_HUB"      // Ảnh 2: 4 Mondai (Mondai 1 -> Mondai 4)
  | "LESSONS_GRID"    // Ảnh 3: Danh sách Bài 1..10 có bộ lọc và khóa bài 2..10
  | "EXAM_RUNNER";    // Ảnh 4: Màn hình nghe hiểu tranh vẽ có audio player

export default function NghehieuPage() {
  const { user } = useAuth();
  const [currentView, setCurrentView] = useState<NghehieuView>("LEVEL_HUB");
  const [selectedCourse, setSelectedCourse] = useState<ListeningCourse>(LISTENING_COURSES[0]);
  const [selectedMondai, setSelectedMondai] = useState<ListeningMondai>(N5_MONDAIS[0]);
  const [selectedLesson, setSelectedLesson] = useState<ListeningLesson>(MONDAI_1_LESSONS[0]);

  // Filter Tabs on Lessons Grid (Ảnh 3: TẤT CẢ 10 | CHƯA LÀM 10 | ĐÃ LÀM 0)
  const [lessonFilter, setLessonFilter] = useState<"ALL" | "UNFINISHED" | "FINISHED">("ALL");

  // Top Bar Tools on Exam Runner (Ảnh 4)
  const [showFurigana, setShowFurigana] = useState(true);
  const [showProgressDrawer, setShowProgressDrawer] = useState(false);

  // Audio Player State (Ảnh 4 thanh phát dưới đáy)
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0); // 0 to 100
  const [currentTimeStr, setCurrentTimeStr] = useState("0:00");
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);

  // User answers & submission
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showScript, setShowScript] = useState(false);

  // Finished lessons tracking
  const [finishedLessons, setFinishedLessons] = useState<Record<string, boolean>>({});

  // Lock Modal State & Real Backend Enrollment Integration
  const { isLevelApproved, getLevelStatus, isDemo } = useEnrollments();
  const currentLevel = selectedCourse.level;
  const isApproved = isLevelApproved(currentLevel);
  const levelStatus = getLevelStatus(currentLevel);

  const [showLockModal, setShowLockModal] = useState(false);
  const [subscriptionModalOpen, setSubscriptionModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [lockedLessonTarget, setLockedLessonTarget] = useState<number | null>(null);

  // Lesson accessibility:
  // - Teacher/Admin or approved students for this level can access all lessons.
  // - Otherwise, only lessons marked as isFreeTrial (Lessons 1 & 2 in N5) are accessible for trial.
  const isLessonAccessible = (lesson: ListeningLesson) => {
    if (isApproved) return true;
    return lesson.isFreeTrial;
  };

  // Speech Synthesizer simulation for listening practice
  const playAudioSimulation = (text: string) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      if (!isPlaying) {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = "ja-JP";
        u.rate = playbackRate * 0.85;
        u.onend = () => {
          setIsPlaying(false);
          setAudioProgress(100);
        };
        window.speechSynthesis.speak(u);
        setIsPlaying(true);
      } else {
        window.speechSynthesis.cancel();
        setIsPlaying(false);
      }
    }
  };

  const handleSelectLesson = (lesson: ListeningLesson) => {
    if (isLessonAccessible(lesson)) {
      setSelectedLesson(lesson);
      setUserAnswers({});
      setIsSubmitted(false);
      setIsPlaying(false);
      setAudioProgress(0);
      setCurrentTimeStr("0:00");
      setCurrentView("EXAM_RUNNER");
    } else {
      setLockedLessonTarget(lesson.lessonNum);
      setShowLockModal(true);
    }
  };

  const handleSubmitExam = () => {
    setIsSubmitted(true);
    setFinishedLessons((prev) => ({
      ...prev,
      [`${selectedMondai.id}-${selectedLesson.lessonNum}`]: true,
    }));
  };

  const togglePlaybackRate = () => {
    if (playbackRate === 1.0) setPlaybackRate(1.2);
    else if (playbackRate === 1.2) setPlaybackRate(0.8);
    else setPlaybackRate(1.0);
  };

  const filteredLessons = selectedMondai.lessons.filter((l) => {
    const isDone = finishedLessons[`${selectedMondai.id}-${l.lessonNum}`];
    if (lessonFilter === "UNFINISHED") return !isDone;
    if (lessonFilter === "FINISHED") return isDone;
    return true;
  });

  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#34383D] flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-8">

          {/* ========================================================================= */}
          {/* 1. VIEW: LEVEL HUB (Nghe hiểu 聴解 - Image 4 Standard Style)              */}
          {/* ========================================================================= */}
          {currentView === "LEVEL_HUB" && (
            <div className="space-y-6">
              {/* Header Container (Image 4 Style, rounded-none) */}
              <div className="p-6 sm:p-8 rounded-none bg-white dark:bg-[#221E26] border border-[#F2D0D6] dark:border-[#3D3645] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2 max-w-xl">
                  <h1 className="text-2xl sm:text-3xl font-black text-[var(--ink)] tracking-tight">
                    Nghe hiểu <span className="font-jp text-[#CF9556]">聴解</span>
                  </h1>
                  <p className="text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed">
                    Luyện nghe tiếng Nhật bám sát xu hướng ra đề thi JLPT từ N5 đến N2, audio giọng đọc bản xứ chuẩn Tokyo.
                  </p>
                  <div className="mt-3 flex items-center gap-2 text-xs font-bold text-[#CF9556]">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Biên soạn: Hau Huynh</span>
                  </div>
                </div>

                {/* 5 Japanese Listening Badges (rounded-none, strictly 1 horizontal row) */}
                <div className="flex items-center gap-2 sm:gap-2.5 flex-nowrap shrink-0 overflow-x-auto py-1">
                  {[
                    { kanji: "聴", label: "Thính", color: "text-[#5B51D8] bg-[#EDEAF9] dark:bg-[#262233] border-[#D4CEF0] dark:border-[#3D3554]" },
                    { kanji: "解", label: "Giải", color: "text-[#C85A78] bg-[#FCECEF] dark:bg-[#332228] border-[#F2CAD4] dark:border-[#52333E]" },
                    { kanji: "会", label: "Hội", color: "text-[#3A8B78] bg-[#EBF5F3] dark:bg-[#1E2E2A] border-[#C2E3DC] dark:border-[#2D4A42]" },
                    { kanji: "話", label: "Thoại", color: "text-[#CF9556] bg-[#FDF5EB] dark:bg-[#33291F] border-[#F2D0D6] dark:border-[#4D3C2A]" },
                    { kanji: "音", label: "Âm", color: "text-[#5B51D8] bg-[#EDEAF9] dark:bg-[#262233] border-[#D4CEF0] dark:border-[#3D3554]" },
                  ].map((b, idx) => (
                    <div
                      key={idx}
                      className={`w-13 h-14 sm:w-14 sm:h-15 rounded-none border ${b.color} flex flex-col items-center justify-center shadow-2xs shrink-0 select-none transition-transform hover:scale-105`}
                    >
                      <span className="font-jp font-black text-lg sm:text-xl leading-none">
                        {b.kanji}
                      </span>
                      <span className="text-[9px] font-bold tracking-tight opacity-75 mt-0.5">
                        {b.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Search Bar (rounded-none with / shortcut) */}
              <div className="relative">
                <Search className="w-4 h-4 text-[var(--ink-3)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm khoá theo mã hoặc tên giáo trình..."
                  className="w-full pl-11 pr-12 py-3 bg-white dark:bg-[#221E26] rounded-none border border-[#F2D0D6] dark:border-[#3D3645] text-xs sm:text-sm text-[var(--ink)] placeholder:text-[var(--ink-3)] focus:outline-hidden focus:border-[#CF9556] transition-colors shadow-2xs"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded-none border border-[#F2D0D6] dark:border-[#3D3645] text-[10px] font-mono font-bold text-[var(--ink-3)] bg-[var(--surface-2)]">
                  /
                </span>
              </div>

              {/* Course Cards List (Ordered N5 -> N2, Image 4 Standard Style, rounded-none) */}
              <div className="space-y-3.5">
                {LISTENING_COURSES.filter((course) => {
                  if (!searchQuery) return true;
                  const q = searchQuery.toLowerCase();
                  return (
                    course.title.toLowerCase().includes(q) ||
                    (course.code && course.code.toLowerCase().includes(q)) ||
                    course.level.toLowerCase().includes(q)
                  );
                }).map((course) => (
                  <div
                    key={course.level}
                    onClick={() => {
                      setSelectedCourse(course);
                      setCurrentView("MONDAI_HUB");
                    }}
                    className="p-4 sm:p-5 rounded-none bg-white dark:bg-[#221E26] border border-[#F2D0D6] dark:border-[#3D3645] hover:border-[#CF9556] dark:hover:border-[#CF9556] transition-all shadow-2xs hover:shadow-sm cursor-pointer group flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 sm:gap-5 min-w-0">
                      {/* Left Artwork Banner (rounded-none) */}
                      <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-none bg-linear-to-br from-[#F7F5EF] to-[#F5E8D8] dark:from-[#262233] dark:to-[#1E1A29] border border-[#F2D0D6] dark:border-[#3D3645] p-2 flex flex-col justify-between shrink-0 group-hover:scale-102 transition-transform">
                        <span className="px-1.5 py-0.5 rounded-none bg-[#CF9556] text-white text-[9px] font-extrabold tracking-wider w-fit">
                          {course.level}
                        </span>
                        <div className="text-center font-jp font-black text-xl sm:text-2xl text-[var(--ink)]">
                          聴
                        </div>
                      </div>

                      {/* Center Info */}
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#CF9556]">
                            {course.code || course.title}
                          </span>
                        </div>
                        <h3 className="font-bold text-base sm:text-lg text-[var(--ink)] tracking-tight truncate group-hover:text-[#CF9556] transition-colors">
                          {course.title}
                        </h3>
                        <p className="text-xs text-[var(--ink-2)] truncate">
                          Chuyên đề luyện nghe thi JLPT {course.level}
                        </p>
                        <div className="flex items-center gap-3 pt-1 text-[11px] text-[var(--ink-3)] font-medium">
                          <span>{course.lessonsCount}</span>
                          <span>•</span>
                          <span>{course.questionsCount}</span>
                          <span className="text-[#CF9556] font-bold">• Biên soạn: Hau Huynh</span>
                        </div>
                      </div>
                    </div>

                    {/* Right Arrow Button (rounded-none) */}
                    <div className="shrink-0">
                      <div className="w-10 h-10 rounded-none border border-[#F2D0D6] dark:border-[#3D3645] bg-[#F7F5EF] dark:bg-[#2D2833] flex items-center justify-center text-[var(--ink)] group-hover:bg-[#CF9556] group-hover:text-white group-hover:border-[#CF9556] transition-all shadow-2xs">
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 2. VIEW: MONDAI HUB (MONDAI 1..4 - ẢNH 2)                                 */}
          {/* ========================================================================= */}
          {currentView === "MONDAI_HUB" && (
            <div className="space-y-10">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentView("LEVEL_HUB")}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-black text-[#2563EB] bg-[#EFF6FF] hover:bg-[#DBEAFE] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Quay lại cấp độ</span>
                </button>
                <div className="text-xs font-bold text-slate-500">
                  Biên soạn: <strong>Hau Huynh</strong>
                </div>
              </div>

              {/* Title (Ảnh 2) */}
              <div className="text-center space-y-1">
                <h2 className="text-4xl sm:text-5xl font-bold font-jp text-[#1E3A8A] dark:text-white tracking-tight">
                  {selectedCourse.title}
                </h2>
                <p className="text-sm font-bold text-[#2563EB]">
                  {selectedCourse.lessonsCount} • {selectedCourse.questionsCount}
                </p>
              </div>

              {/* 4 Mondais Grid 2x2 (Ảnh 2: Mondai 1 -> Mondai 4) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-4xl mx-auto">
                {selectedCourse.mondais.map((m) => (
                  <div
                    key={m.id}
                    onClick={() => {
                      setSelectedMondai(m);
                      setCurrentView("LESSONS_GRID");
                    }}
                    className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E2E8F0] shadow-sm hover:shadow-xl hover:border-[#60A5FA] transition-all cursor-pointer flex items-center gap-5 group"
                  >
                    {/* Icon with 問題 X & Soundwave (Ảnh 2) */}
                    <div className="relative w-16 h-18 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between p-2 flex-shrink-0 group-hover:scale-105 transition-transform">
                      <div className="w-full h-4 bg-emerald-600 rounded text-white text-[8px] font-black flex items-center justify-center">
                        問題 {m.num}
                      </div>
                      <div className="flex items-center justify-center gap-1 text-emerald-600 my-auto">
                        <span className="w-1 h-3 bg-emerald-500 rounded-full animate-pulse" />
                        <span className="w-1 h-5 bg-emerald-500 rounded-full" />
                        <span className="w-1 h-2 bg-emerald-500 rounded-full" />
                        <span className="w-1 h-4 bg-emerald-500 rounded-full animate-pulse" />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-xl font-bold font-jp text-[#1E3A8A] dark:text-white">
                        {m.title}
                      </h4>
                      <p className="text-xs sm:text-sm font-bold text-[#64748B]">
                        {m.subtitle}
                      </p>
                      <p className="text-xs font-bold text-[#2563EB]">
                        {m.stats}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 3. VIEW: LESSONS GRID (DANH SÁCH BÀI 1..10 CÓ KHÓA - ẢNH 3)               */}
          {/* ========================================================================= */}
          {currentView === "LESSONS_GRID" && (
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentView("MONDAI_HUB")}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-black text-[#2563EB] bg-[#EFF6FF] hover:bg-[#DBEAFE] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Quay lại Mondai</span>
                </button>
                <div className="text-xs font-bold text-slate-500">
                  {selectedCourse.title} • Biên soạn: <strong>Hau Huynh</strong>
                </div>
              </div>

              {/* Title (Ảnh 3) */}
              <div className="text-center space-y-1">
                <h2 className="text-4xl sm:text-5xl font-bold font-jp text-[#1E3A8A] dark:text-white">
                  {selectedMondai.title}
                </h2>
                <p className="text-sm sm:text-base font-bold text-[#2563EB]">
                  Nghe hiểu {selectedCourse.level}
                </p>
              </div>

              {/* Filter Tabs (Ảnh 3: TẤT CẢ 10 | CHƯA LÀM 10 | ĐÃ LÀM 0) */}
              <div className="flex items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setLessonFilter("ALL")}
                  className={`px-4 py-2 rounded-full text-xs font-black transition-all cursor-pointer ${
                    lessonFilter === "ALL"
                      ? "bg-[#2563EB] text-white shadow-sm"
                      : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  TẤT CẢ {selectedMondai.lessons.length}
                </button>

                <button
                  type="button"
                  onClick={() => setLessonFilter("UNFINISHED")}
                  className={`px-4 py-2 rounded-full text-xs font-black transition-all cursor-pointer ${
                    lessonFilter === "UNFINISHED"
                      ? "bg-[#2563EB] text-white shadow-sm"
                      : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  CHƯA LÀM {selectedMondai.lessons.length}
                </button>

                <button
                  type="button"
                  onClick={() => setLessonFilter("FINISHED")}
                  className={`px-4 py-2 rounded-full text-xs font-black transition-all cursor-pointer ${
                    lessonFilter === "FINISHED"
                      ? "bg-[#2563EB] text-white shadow-sm"
                      : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  ĐÃ LÀM 0
                </button>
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

              {/* Grid 10 Bài (Ảnh 3: BÀI 1..10) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5 sm:gap-4">
                {filteredLessons.map((lesson) => {
                  const isLocked = !isLessonAccessible(lesson);
                  const isDone = finishedLessons[`${selectedMondai.id}-${lesson.lessonNum}`];

                  return (
                    <div
                      key={lesson.lessonNum}
                      onClick={() => handleSelectLesson(lesson)}
                      className={`relative bg-white rounded-2xl p-4 sm:p-5 border shadow-xs transition-all cursor-pointer text-center space-y-1 group ${
                        isLocked
                          ? "border-slate-200 bg-slate-50/70 hover:border-amber-400"
                          : isDone
                          ? "border-emerald-300 bg-emerald-50/30"
                          : "border-[#E2E8F0] dark:border-slate-800 hover:shadow-md hover:border-[#60A5FA] dark:hover:border-emerald-500"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black uppercase text-[#64748B] tracking-wider">
                          BÀI
                        </span>
                        {isLocked ? (
                          <span className="text-amber-600 bg-amber-50 p-1 rounded-md" title="Cần tài khoản học viên">
                            <Lock className="w-3.5 h-3.5" />
                          </span>
                        ) : isDone ? (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                            Đã làm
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
                        {lesson.durationInfo}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 4. VIEW: EXAM RUNNER (MÀN HÌNH NGHE HIỂU CÓ AUDIO - ẢNH 4)                 */}
          {/* ========================================================================= */}
          {currentView === "EXAM_RUNNER" && (
            <div className="space-y-6 pb-28 relative">
              {/* Top Header Bar: ← | NỘP BÀI | FURIGANA | TIẾN ĐỘ (Ảnh 4) */}
              <div className="sticky top-16 z-30 bg-white/95 backdrop-blur-xs py-3 px-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== "undefined" && "speechSynthesis" in window) {
                      window.speechSynthesis.cancel();
                    }
                    setCurrentView("LESSONS_GRID");
                  }}
                  className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 cursor-pointer"
                  title="Quay lại danh sách bài"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>

                {/* NỘP BÀI BUTTON (Ảnh 4) */}
                <button
                  type="button"
                  onClick={handleSubmitExam}
                  className="px-6 py-2 rounded-xl bg-[#4338CA] hover:bg-[#3730A3] text-white font-black text-xs sm:text-sm shadow-md cursor-pointer tracking-wider"
                >
                  NỘP BÀI
                </button>

                <div className="flex items-center gap-3">
                  {/* FURIGANA TOGGLE */}
                  <div className="flex flex-col items-center">
                    <button
                      type="button"
                      onClick={() => setShowFurigana(!showFurigana)}
                      className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer p-0.5 ${
                        showFurigana ? "bg-[#2563EB]" : "bg-slate-300"
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full bg-white shadow-xs transition-transform ${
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
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                  >
                    <LayoutGrid className="w-4 h-4 text-blue-600" />
                  </button>
                </div>
              </div>

              {/* LISTENING EXERCISES CONTAINER */}
              <div className="max-w-4xl mx-auto space-y-8">
                {selectedLesson.exercises.map((ex) => (
                  <div
                    key={ex.id}
                    className="bg-white dark:bg-[#0c121d] rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 dark:border-slate-800 space-y-6 text-slate-800 dark:text-white"
                  >
                    {/* Header: 1  1番 (Ảnh 4) */}
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center text-xs font-black">
                        {ex.itemNum}
                      </span>
                      <h4 className="text-xl font-bold font-jp text-slate-800 dark:text-white">
                        {ex.title}
                      </h4>
                    </div>

                    {/* ILLUSTRATION PICTURE (ẢNH 4: TRANH CÁI GIÁ ĐỰNG 4 CHIẾC CỐC) */}
                    {ex.hasIllustration && ex.illustrationType === "SHELF_CUPS" && (
                      <div className="bg-[#FAFBFD] border border-slate-200 rounded-3xl p-6 sm:p-8 flex items-center justify-center">
                        <div className="w-full max-w-md bg-[#DFB37A] rounded-2xl p-4 shadow-md border-4 border-[#C2965D] relative">
                          {/* Shelf top bar */}
                          <div className="w-full h-3 bg-[#B0844D] rounded mb-3" />

                          {/* 4 Cups Container */}
                          <div className="grid grid-cols-4 gap-3 sm:gap-4 items-end justify-items-center min-h-[140px] px-2">
                            {/* Cup 1: Tall White Mug */}
                            <div className="flex flex-col items-center space-y-1">
                              <span className="text-xs font-black text-slate-800">1</span>
                              <div className="w-10 h-16 bg-white rounded-t-sm rounded-b-lg border-2 border-slate-400 relative shadow-sm">
                                <div className="w-3 h-8 border-2 border-slate-400 rounded-r-full absolute top-2 -right-3.5" />
                              </div>
                            </div>

                            {/* Cup 2: Rounded White Cup */}
                            <div className="flex flex-col items-center space-y-1">
                              <span className="text-xs font-black text-slate-800">2</span>
                              <div className="w-12 h-12 bg-white rounded-full border-2 border-slate-400 relative shadow-sm">
                                <div className="w-3 h-6 border-2 border-slate-400 rounded-r-full absolute top-1 -right-3" />
                              </div>
                            </div>

                            {/* Cup 3: Small Black Cup */}
                            <div className="flex flex-col items-center space-y-1">
                              <span className="text-xs font-black text-slate-800">3</span>
                              <div className="w-8 h-8 bg-slate-800 rounded-b-md border-2 border-slate-900 relative shadow-sm">
                                <div className="w-2.5 h-4 border-2 border-slate-900 rounded-r-full absolute top-1 -right-2.5" />
                              </div>
                            </div>

                            {/* Cup 4: Big Black Mug (CORRECT) */}
                            <div className="flex flex-col items-center space-y-1">
                              <span className="text-xs font-black text-slate-800">4</span>
                              <div className="w-14 h-16 bg-slate-900 rounded-b-xl border-2 border-black relative shadow-sm">
                                <div className="w-3.5 h-8 border-2 border-black rounded-r-full absolute top-2 -right-4" />
                              </div>
                            </div>
                          </div>

                          {/* Shelf bottom cabinet doors */}
                          <div className="w-full h-12 bg-[#C2965D] border-t-2 border-[#966C36] mt-4 rounded-b flex divide-x divide-[#966C36]">
                            <div className="flex-1 flex items-center justify-end pr-2">
                              <div className="w-2 h-2 rounded-full bg-slate-700" />
                            </div>
                            <div className="flex-1 flex items-center justify-start pl-2">
                              <div className="w-2 h-2 rounded-full bg-slate-700" />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* QUESTIONS & 4 OPTIONS (ẢNH 4: 1 1 | 2 2 | 3 3 | 4 4) */}
                    <div className="space-y-4 pt-2">
                      {ex.questions.map((q) => {
                        const chosenOpt = userAnswers[q.id];
                        return (
                          <div key={q.id} className="space-y-3">
                            {q.questionText && (
                              <div className="font-bold font-jp text-base sm:text-lg text-slate-800 dark:text-white">
                                {q.questionText}
                              </div>
                            )}

                            {/* 4 Choices */}
                            <div className="space-y-2.5">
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
                                    className={`p-4 rounded-2xl border transition-all cursor-pointer text-sm sm:text-base flex items-center gap-3 ${optStyle}`}
                                  >
                                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0 text-xs font-bold ${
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

                            {/* Explanation & Script if submitted */}
                            {isSubmitted && (
                              <div className="p-5 rounded-2xl bg-blue-50 border border-blue-100 text-xs sm:text-sm text-blue-950 space-y-3 animate-in fade-in">
                                <div>
                                  <div className="font-black text-blue-800">GIẢI THÍCH ĐÁP ÁN:</div>
                                  <p className="leading-relaxed pt-1">{q.explanation}</p>
                                </div>

                                <div className="border-t border-blue-200/60 pt-3 space-y-1">
                                  <div className="font-black text-blue-800">TRANSCRIPT HỘI THOẠI:</div>
                                  <pre className="whitespace-pre-wrap font-sans text-slate-700 bg-white/70 p-3 rounded-xl border border-blue-100">
                                    {ex.scriptJp}
                                  </pre>
                                  <div className="font-bold text-slate-500 pt-1">BẢN DỊCH TIẾNG VIỆT:</div>
                                  <pre className="whitespace-pre-wrap font-sans text-slate-600 bg-white/70 p-3 rounded-xl border border-blue-100">
                                    {ex.scriptVi}
                                  </pre>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* BOTTOM STICKY AUDIO PLAYER (ẢNH 4: ↺ | ▶ | ↻ | 0:00 / 6:55 | 1x) */}
              <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-full max-w-xl px-4">
                <div className="bg-white/95 backdrop-blur-md rounded-2xl p-3 border border-indigo-200 shadow-2xl flex items-center gap-3">
                  {/* Rewind 10s */}
                  <button
                    type="button"
                    onClick={() => setAudioProgress(Math.max(0, audioProgress - 10))}
                    className="p-1.5 rounded-full hover:bg-slate-100 text-slate-600"
                    title="Lùi 10 giây"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>

                  {/* Play / Pause button */}
                  <button
                    type="button"
                    onClick={() => playAudioSimulation(selectedLesson.exercises[0]?.scriptJp || "")}
                    className="w-10 h-10 rounded-full bg-[#4338CA] hover:bg-[#3730A3] text-white flex items-center justify-center shadow-md cursor-pointer transition-transform active:scale-95"
                  >
                    {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
                  </button>

                  {/* Forward 10s */}
                  <button
                    type="button"
                    onClick={() => setAudioProgress(Math.min(100, audioProgress + 10))}
                    className="p-1.5 rounded-full hover:bg-slate-100 text-slate-600 scale-x-[-1]"
                    title="Tua 10 giây"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>

                  {/* Progress slider bar */}
                  <div className="flex-1 flex items-center gap-2">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={audioProgress}
                      onChange={(e) => setAudioProgress(Number(e.target.value))}
                      className="w-full accent-indigo-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Time indicator */}
                  <span className="text-[11px] font-mono font-bold text-slate-500 whitespace-nowrap">
                    {currentTimeStr} / {selectedLesson.exercises[0]?.audioDuration || "6:55"}
                  </span>

                  {/* Speed button (1x) */}
                  <button
                    type="button"
                    onClick={togglePlaybackRate}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-mono font-bold text-slate-700 cursor-pointer"
                  >
                    {playbackRate}x
                  </button>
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
                  <div className="inline-block px-3.5 py-1 rounded-full bg-[#FEF3C7] text-[#92400E] text-xs font-bold tracking-wide">
                    {lockedLessonTarget ? `BÀI ${lockedLessonTarget} ĐANG KHÓA` : `KHÓA HỌC ${selectedCourse.level} ĐANG KHÓA`}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                    Cần Tài Khoản Học Viên Chính Thức
                  </h3>
                </div>

                <div className="text-xs sm:text-sm text-slate-600 leading-relaxed text-left bg-[#FFFDF8] p-4 rounded-xl border border-amber-100 space-y-2">
                  <p>
                    • <strong>Khóa học yêu cầu phê duyệt:</strong> Cần tài khoản học viên chính thức có đăng ký khóa học đã được <strong>Giáo viên phê duyệt</strong> để truy cập bài học.
                  </p>
                  <p>
                    • Học viên ở trạng thái <strong>Chờ duyệt (PENDING)</strong> hoặc <strong>Từ chối (REJECTED)</strong> sẽ không thể truy cập nội dung bài học.
                  </p>
                </div>

                <div className="bg-[#FFFBEB] rounded-xl p-3.5 border border-[#FDE68A] text-xs text-left">
                  {user ? (
                    <>
                      <p className="font-bold text-slate-800">
                        Tài khoản hiện tại: <span className="text-[#92400E]">{user.email}</span>
                      </p>
                      <p className="text-[11px] text-amber-800 pt-1">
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
                      <p className="font-bold text-slate-800">
                        Tài khoản hiện tại: <span className="text-slate-500">Chưa đăng nhập</span>
                      </p>
                      <p className="text-[11px] text-amber-800 pt-1">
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
