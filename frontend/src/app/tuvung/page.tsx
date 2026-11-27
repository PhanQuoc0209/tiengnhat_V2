"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import {
  BookOpen,
  Layers,
  Brain,
  PenTool,
  RotateCcw,
  Volume2,
  Search,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Clock,
  Lock,
  LockOpen,
  Phone,
  X,
  LogIn,
  Keyboard,
  Play,
  Pause,
  Settings,
  Eye,
  EyeOff,
  Repeat,
  Check,
  Flame,
  ListOrdered,
  ListChecks,
  Headphones,
  Pencil,
  Undo2,
  CircleCheck,
  CircleX,
  CircleAlert,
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

export interface VocabWord {
  id: string;
  word: string;
  readingHiragana: string;
  romaji: string;
  hanViet: string;
  meaningVi: string;
  partOfSpeech: string;
  exampleJp: string;
  exampleVi: string;
  furiganaHint?: string;
  dictationSentence?: string;
  dictationBlankWord?: string;
  dictationFurigana?: string;
  dictationTranslation?: string;
}

export interface VocabLesson {
  lessonNum: number;
  title: string;
  countDesc: string;
  isFreeTrial: boolean; // Bài 1 & 2 mở miễn phí, bài 3+ khóa
  words: VocabWord[];
}

export interface VocabLevelGroup {
  level: "N5" | "N4" | "N3" | "N2";
  levelTitle: string;
  levelSubtitle: string;
  totalStats: string;
  colorScheme: {
    badgeBg: string;
    bookSpine: string;
    border: string;
    text: string;
    ribbon: string;
  };
  lessons: VocabLesson[];
}

// =========================================================================
// DATASET: BÀI 1 TỪ VỰNG TANGO N5 (Khớp 100% Ảnh 1 -> 7 của người dùng)
// =========================================================================

const B1_WORDS: VocabWord[] = [
  {
    id: "w1",
    word: "私",
    readingHiragana: "わたし",
    romaji: "watashi",
    hanViet: "TƯ",
    meaningVi: "tôi (ngôi thứ nhất số ít)",
    partOfSpeech: "Đại từ",
    exampleJp: "私[わたし]はベトナム人[じん]です。",
    exampleVi: "Tôi là người Việt Nam.",
    dictationSentence: "_____ はベトナム人です。",
    dictationBlankWord: "私",
    dictationFurigana: "じん",
    dictationTranslation: "Tôi là người Việt Nam."
  },
  {
    id: "w2",
    word: "です",
    readingHiragana: "です",
    romaji: "desu",
    hanViet: "TRỢ TỪ",
    meaningVi: "là ~",
    partOfSpeech: "Trợ từ",
    exampleJp: "ホウ先生[せんせい]です。",
    exampleVi: "Là thầy Hậu Huỳnh.",
    dictationSentence: "ホウ先生 _____ 。",
    dictationBlankWord: "です",
    dictationFurigana: "せんせい",
    dictationTranslation: "Là Thầy Hậu Huỳnh."
  },
  {
    id: "w3",
    word: "さん",
    readingHiragana: "さん",
    romaji: "san",
    hanViet: "HẬU TỐ",
    meaningVi: "ông / bà / anh / chị ~",
    partOfSpeech: "Hậu tố",
    exampleJp: "アンさん、おはようございます。",
    exampleVi: "Chào bạn An (buổi sáng).",
    dictationSentence: "アン _____ 、おはようございます。",
    dictationBlankWord: "さん",
    dictationFurigana: "",
    dictationTranslation: "Chào bạn An (buổi sáng)."
  },
  {
    id: "w4",
    word: "ちゃん",
    readingHiragana: "ちゃん",
    romaji: "chan",
    hanViet: "HẬU TỐ",
    meaningVi: "bé ~",
    partOfSpeech: "Hậu tố",
    exampleJp: "さくらちゃん、こんにちは。",
    exampleVi: "Chào bé Sakura.",
    dictationSentence: "さくら _____ 、こんにちは。",
    dictationBlankWord: "ちゃん",
    dictationFurigana: "",
    dictationTranslation: "Chào bé Sakura."
  },
  {
    id: "w5",
    word: "貴方",
    readingHiragana: "あなた",
    romaji: "anata",
    hanViet: "QUÝ PHƯƠNG",
    meaningVi: "ông / bà / anh / chị / bạn (ngôi thứ hai số ít)",
    partOfSpeech: "Đại từ",
    exampleJp: "貴方[あなた]のお名前[なまえ]は何[なん]ですか。",
    exampleVi: "Tên của bạn là gì?",
    dictationSentence: "_____ のお名前は何ですか。",
    dictationBlankWord: "貴方",
    dictationFurigana: "なまえ",
    dictationTranslation: "Tên của bạn là gì?"
  },
  {
    id: "w6",
    word: "かれ",
    readingHiragana: "かれ",
    romaji: "kare",
    hanViet: "BỈ",
    meaningVi: "anh ấy (ngôi thứ ba số ít), bạn trai",
    partOfSpeech: "Đại từ",
    exampleJp: "かれは日本人[にほんじん]の学生[がくせい]です。",
    exampleVi: "Anh ấy là học sinh người Nhật.",
    dictationSentence: "_____ は日本人の学生です。",
    dictationBlankWord: "かれ",
    dictationFurigana: "にほんじん",
    dictationTranslation: "Anh ấy là học sinh người Nhật."
  },
  {
    id: "w7",
    word: "かのじょ",
    readingHiragana: "かのじょ",
    romaji: "kanojo",
    hanViet: "BỈ NỮ",
    meaningVi: "cô ấy, chị ấy (ngôi thứ ba số ít), bạn gái",
    partOfSpeech: "Đại từ",
    exampleJp: "かのじょは親切[しんせつ]な先生[せんせい]です。",
    exampleVi: "Cô ấy là một giáo viên rất tốt bụng.",
    dictationSentence: "_____ は親切な先生です。",
    dictationBlankWord: "かのじょ",
    dictationFurigana: "しんせつ",
    dictationTranslation: "Cô ấy là một giáo viên rất tốt bụng."
  },
  {
    id: "w8",
    word: "お名前",
    readingHiragana: "おなまえ",
    romaji: "onamae",
    hanViet: "DANH TIỀN",
    meaningVi: "tên (của bạn)",
    partOfSpeech: "Danh từ",
    exampleJp: "お名前[なまえ]を教[おし]えてください。",
    exampleVi: "Xin vui lòng cho tôi biết tên của bạn.",
    dictationSentence: "_____ を教えてください。",
    dictationBlankWord: "お名前",
    dictationFurigana: "おし",
    dictationTranslation: "Xin vui lòng cho tôi biết tên của bạn."
  },
  {
    id: "w9",
    word: "はい",
    readingHiragana: "はい",
    romaji: "hai",
    hanViet: "THÁN TỪ",
    meaningVi: "vâng, dạ",
    partOfSpeech: "Thán từ",
    exampleJp: "はい、分[わ]かりました。",
    exampleVi: "Vâng, tôi đã hiểu rồi.",
    dictationSentence: "_____ 、分かりました。",
    dictationBlankWord: "はい",
    dictationFurigana: "わ",
    dictationTranslation: "Vâng, tôi đã hiểu rồi."
  },
  {
    id: "w10",
    word: "ええ",
    readingHiragana: "ええ",
    romaji: "ee",
    hanViet: "THÁN TỪ",
    meaningVi: "vâng (thân mật)",
    partOfSpeech: "Thán từ",
    exampleJp: "ええ、そうですね。",
    exampleVi: "Vâng, đúng vậy nhỉ.",
    dictationSentence: "_____ 、そうですね。",
    dictationBlankWord: "ええ",
    dictationFurigana: "",
    dictationTranslation: "Vâng, đúng vậy nhỉ."
  },
  {
    id: "w11",
    word: "初めまして",
    readingHiragana: "はじめまして",
    romaji: "hajimemashite",
    hanViet: "SƠ",
    meaningVi: "Xin chào. (dùng khi lần đầu tiên gặp mặt)",
    partOfSpeech: "Chào hỏi",
    exampleJp: "初[はじ]めまして、どうぞよろしくお願[ねが]いします。",
    exampleVi: "Xin chào, rất hân hạnh được làm quen với bạn.",
    dictationSentence: "_____ 、どうぞよろしくお願いします。",
    dictationBlankWord: "初めまして",
    dictationFurigana: "ねが",
    dictationTranslation: "Xin chào, rất hân hạnh được làm quen với bạn."
  },
  {
    id: "w12",
    word: "姉",
    readingHiragana: "あね",
    romaji: "ane",
    hanViet: "TỶ",
    meaningVi: "chị (tôi), người chị",
    partOfSpeech: "Danh từ",
    exampleJp: "姉[あね]は東京[とうきょう]に住[す]んでいます。",
    exampleVi: "Chị gái tôi hiện đang sống ở Tokyo.",
    dictationSentence: "_____ は東京に住んでいます。",
    dictationBlankWord: "姉",
    dictationFurigana: "とうきょう",
    dictationTranslation: "Chị gái tôi hiện đang sống ở Tokyo."
  },
  {
    id: "w13",
    word: "弟",
    readingHiragana: "おとうと",
    romaji: "otouto",
    hanViet: "ĐỆ",
    meaningVi: "em trai (của mình)",
    partOfSpeech: "Danh từ",
    exampleJp: "弟[おとうと]はお元気[げんき]ですか。",
    exampleVi: "Em trai bạn có khỏe không?",
    dictationSentence: "_____ はお元気ですか。",
    dictationBlankWord: "弟",
    dictationFurigana: "げんき",
    dictationTranslation: "Em trai bạn có khỏe không?"
  },
  {
    id: "w14",
    word: "妹",
    readingHiragana: "いもうと",
    romaji: "imouto",
    hanViet: "MUỘI",
    meaningVi: "em gái (của mình)",
    partOfSpeech: "Danh từ",
    exampleJp: "妹[いもうと]は高校生[こうこうせい]です。",
    exampleVi: "Em gái tôi là học sinh cấp ba.",
    dictationSentence: "_____ は高校生です。",
    dictationBlankWord: "妹",
    dictationFurigana: "こうこうせい",
    dictationTranslation: "Em gái tôi là học sinh cấp ba."
  },
  {
    id: "w15",
    word: "兄",
    readingHiragana: "あに",
    romaji: "ani",
    hanViet: "HUYNH",
    meaningVi: "anh trai (của mình)",
    partOfSpeech: "Danh từ",
    exampleJp: "兄[あに]は会社員[かいしゃいん]として働[はたら]いています。",
    exampleVi: "Anh trai tôi làm việc như một nhân viên công ty.",
    dictationSentence: "_____ は会社員として働いています。",
    dictationBlankWord: "兄",
    dictationFurigana: "かいしゃいん",
    dictationTranslation: "Anh trai tôi làm việc như một nhân viên công ty."
  },
  {
    id: "w16",
    word: "父",
    readingHiragana: "ちち",
    romaji: "chichi",
    hanViet: "PHỤ",
    meaningVi: "bố, người cha (của mình)",
    partOfSpeech: "Danh từ",
    exampleJp: "父[ちち]は毎朝[まいあさ]ジョギングをします。",
    exampleVi: "Bố tôi chạy bộ vào mỗi buổi sáng.",
    dictationSentence: "_____ は毎朝ジョギングをします。",
    dictationBlankWord: "父",
    dictationFurigana: "まいあさ",
    dictationTranslation: "Bố tôi chạy bộ vào mỗi buổi sáng."
  },
  {
    id: "w17",
    word: "母",
    readingHiragana: "はは",
    romaji: "haha",
    hanViet: "MẪU",
    meaningVi: "mẹ (của mình)",
    partOfSpeech: "Danh từ",
    exampleJp: "母[はは]の料理[りょうり]はとてもおいしいです。",
    exampleVi: "Món ăn mẹ tôi nấu rất ngon.",
    dictationSentence: "_____ の料理はとてもおいしいです。",
    dictationBlankWord: "母",
    dictationFurigana: "りょうり",
    dictationTranslation: "Món ăn mẹ tôi nấu rất ngon."
  },
  {
    id: "w18",
    word: "お父さん",
    readingHiragana: "おとうさん",
    romaji: "otousan",
    hanViet: "PHỤ",
    meaningVi: "bố, người cha (của người khác)",
    partOfSpeech: "Danh từ",
    exampleJp: "田中[たなか]さんのお父[とう]さんはお医者[いしゃ]さんです。",
    exampleVi: "Bố của bạn Tanaka là bác sĩ.",
    dictationSentence: "田中さんの _____ はお医者さんです。",
    dictationBlankWord: "お父さん",
    dictationFurigana: "いしゃ",
    dictationTranslation: "Bố của bạn Tanaka là bác sĩ."
  },
  {
    id: "w19",
    word: "こんにちは",
    readingHiragana: "こんにちは",
    romaji: "konnichiwa",
    hanViet: "CHÀO BUỔI TRƯA",
    meaningVi: "xin chào. (buổi trưa)",
    partOfSpeech: "Chào hỏi",
    exampleJp: "みなさん、こんにちは。",
    exampleVi: "Xin chào tất cả mọi người.",
    dictationSentence: "みなさん、 _____ 。",
    dictationBlankWord: "こんにちは",
    dictationFurigana: "",
    dictationTranslation: "Xin chào tất cả mọi người."
  },
  {
    id: "w20",
    word: "先生",
    readingHiragana: "せんせい",
    romaji: "sensei",
    hanViet: "TIÊN SINH",
    meaningVi: "thầy giáo, cô giáo (Thầy Hậu Huỳnh)",
    partOfSpeech: "Danh từ",
    exampleJp: "ホウ先生[せんせい]は熱心[ねっしん]に日本語[にほんご]を教[おし]えています。",
    exampleVi: "Thầy Hậu Huỳnh rất nhiệt tình và tận tâm giảng dạy tiếng Nhật.",
    dictationSentence: "ホウ _____ は熱心に日本語を教えています。",
    dictationBlankWord: "先生",
    dictationFurigana: "ねっしん",
    dictationTranslation: "Thầy Hậu Huỳnh rất nhiệt tình và tận tâm giảng dạy tiếng Nhật."
  }
];

// 15 BÀI TỪ VỰNG TRÚNG TỦ N5
const N5_LESSONS: VocabLesson[] = [
  { lessonNum: 1, title: "Bài 1", countDesc: "20 từ vựng", isFreeTrial: true, words: B1_WORDS },
  { lessonNum: 2, title: "Bài 2", countDesc: "23 từ vựng", isFreeTrial: true, words: B1_WORDS },
  { lessonNum: 3, title: "Bài 3", countDesc: "25 từ vựng", isFreeTrial: false, words: B1_WORDS },
  { lessonNum: 4, title: "Bài 4", countDesc: "25 từ vựng", isFreeTrial: false, words: B1_WORDS },
  { lessonNum: 5, title: "Bài 5", countDesc: "27 từ vựng", isFreeTrial: false, words: B1_WORDS },
  { lessonNum: 6, title: "Bài 6", countDesc: "23 từ vựng", isFreeTrial: false, words: B1_WORDS },
  { lessonNum: 7, title: "Bài 7", countDesc: "19 từ vựng", isFreeTrial: false, words: B1_WORDS },
  { lessonNum: 8, title: "Bài 8", countDesc: "27 từ vựng", isFreeTrial: false, words: B1_WORDS },
  { lessonNum: 9, title: "Bài 9", countDesc: "22 từ vựng", isFreeTrial: false, words: B1_WORDS },
  { lessonNum: 10, title: "Bài 10", countDesc: "21 từ vựng", isFreeTrial: false, words: B1_WORDS },
  { lessonNum: 11, title: "Bài 11", countDesc: "18 từ vựng", isFreeTrial: false, words: B1_WORDS },
  { lessonNum: 12, title: "Bài 12", countDesc: "25 từ vựng", isFreeTrial: false, words: B1_WORDS },
  { lessonNum: 13, title: "Bài 13", countDesc: "25 từ vựng", isFreeTrial: false, words: B1_WORDS },
  { lessonNum: 14, title: "Bài 14", countDesc: "28 từ vựng", isFreeTrial: false, words: B1_WORDS },
  { lessonNum: 15, title: "Bài 15", countDesc: "26 từ vựng", isFreeTrial: false, words: B1_WORDS },
];

const LEVEL_GROUPS: VocabLevelGroup[] = [
  {
    level: "N5",
    levelTitle: "N5",
    levelSubtitle: "CƠ BẢN",
    totalStats: "15 bài • 354 từ vựng",
    colorScheme: {
      badgeBg: "bg-emerald-600",
      bookSpine: "bg-emerald-500",
      border: "border-emerald-500",
      text: "text-emerald-700",
      ribbon: "bg-emerald-600",
    },
    lessons: N5_LESSONS,
  },
  {
    level: "N4",
    levelTitle: "N4",
    levelSubtitle: "SƠ CẤP",
    totalStats: "18 bài • 460 từ vựng",
    colorScheme: {
      badgeBg: "bg-sky-500",
      bookSpine: "bg-sky-400",
      border: "border-sky-500",
      text: "text-sky-700",
      ribbon: "bg-sky-500",
    },
    lessons: N5_LESSONS.map((l) => ({ ...l, words: B1_WORDS })),
  },
  {
    level: "N3",
    levelTitle: "N3",
    levelSubtitle: "TRUNG CẤP",
    totalStats: "22 bài • 650 từ vựng",
    colorScheme: {
      badgeBg: "bg-indigo-600",
      bookSpine: "bg-indigo-500",
      border: "border-indigo-500",
      text: "text-indigo-700",
      ribbon: "bg-indigo-600",
    },
    lessons: N5_LESSONS.map((l) => ({ ...l, words: B1_WORDS })),
  },
  {
    level: "N2",
    levelTitle: "N2",
    levelSubtitle: "TRUNG CAO CẤP",
    totalStats: "25 bài • 820 từ vựng",
    colorScheme: {
      badgeBg: "bg-amber-600",
      bookSpine: "bg-amber-500",
      border: "border-amber-500",
      text: "text-amber-700",
      ribbon: "bg-amber-600",
    },
    lessons: N5_LESSONS.map((l) => ({ ...l, words: B1_WORDS })),
  },
];

type VocabView =
  | "ROADMAP"
  | "LESSONS_GRID"
  | "LESSON_MENU"      // Ảnh 1: BÀI X - TỪ VỰNG TANGO NX (7 cards)
  | "MODE_LIST"        // Ảnh 2: Danh sách từ vựng
  | "MODE_FLASHCARD"   // Ảnh 3: Dạng lật thẻ
  | "MODE_QUIZ"        // Ảnh 4: Trắc nghiệm thi
  | "MODE_ESSAY"       // Ảnh 5: Tự luận nhập cách đọc
  | "MODE_WRITING"     // Ảnh 6: Luyện viết trên ô chữ Mễ
  | "MODE_DICTATION"   // Ảnh 7: Chép chính tả
  | "MODE_TYPING";     // Luyện gõ từ vựng (thay Game)

export default function TuvungPage() {
  const { user } = useAuth();
  const [currentView, setCurrentView] = useState<VocabView>("ROADMAP");
  const [selectedLevelGroup, setSelectedLevelGroup] = useState<VocabLevelGroup>(LEVEL_GROUPS[0]);
  const [selectedLesson, setSelectedLesson] = useState<VocabLesson>(N5_LESSONS[0]);

  // Lock Modal State & Real Backend Enrollment Integration
  const { isLevelApproved, getLevelStatus, isDemo } = useEnrollments();
  const currentLevel = selectedLevelGroup.level;
  const isApproved = isLevelApproved(currentLevel);
  const levelStatus = getLevelStatus(currentLevel);

  const [showLockModal, setShowLockModal] = useState(false);
  const [subscriptionModalOpen, setSubscriptionModalOpen] = useState(false);
  const [attemptedLessonNum, setAttemptedLessonNum] = useState<number | null>(null);

  // Lesson accessibility:
  // - Teacher/Admin or approved students for this level can access all lessons.
  // - Otherwise, only lessons marked as isFreeTrial (Lessons 1 & 2 in N5) are accessible for trial.
  const isLessonAccessible = (lesson: VocabLesson) => {
    if (isApproved) return true;
    return lesson.isFreeTrial;
  };

  // Quick Lesson Picker Modal (< ⁝≡ CHỌN BÀI > ở Ảnh 1)
  const [showLessonPicker, setShowLessonPicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const COURSE_ITEMS = [
    {
      level: "N5" as const,
      code: "Từ vựng N5",
      title: "Từ vựng JLPT N5",
      subtitle: "JLPT N5 (Sơ cấp 1 • Nhập môn)",
      lessonsCount: 15,
      vocabCount: 354,
      colorAccent: "#5B51D8",
      bgArtwork: "from-[#EDEAF9] to-[#E5E0F5] dark:from-[#262233] dark:to-[#1E1A29]",
      badgeBg: "bg-[#5B51D8]",
      iconType: "fuji",
    },
    {
      level: "N4" as const,
      code: "Từ vựng N4",
      title: "Từ vựng JLPT N4",
      subtitle: "JLPT N4 (Sơ cấp 2 • Phản xạ)",
      lessonsCount: 18,
      vocabCount: 460,
      colorAccent: "#C85A78",
      bgArtwork: "from-[#FCECEF] to-[#F9E2E7] dark:from-[#332228] dark:to-[#2A1A20]",
      badgeBg: "bg-[#C85A78]",
      iconType: "torii",
    },
    {
      level: "N3" as const,
      code: "Từ vựng N3",
      title: "Từ vựng JLPT N3",
      subtitle: "JLPT N3 (Trung cấp • Thực chiến)",
      lessonsCount: 22,
      vocabCount: 650,
      colorAccent: "#3A8B78",
      bgArtwork: "from-[#EBF5F3] to-[#E0EEEB] dark:from-[#1E2E2A] dark:to-[#172421]",
      badgeBg: "bg-[#3A8B78]",
      iconType: "pagoda",
    },
    {
      level: "N2" as const,
      code: "Từ vựng N2",
      title: "Từ vựng JLPT N2",
      subtitle: "JLPT N2 (Thượng cấp • Thương mại)",
      lessonsCount: 25,
      vocabCount: 820,
      colorAccent: "#CF9556",
      bgArtwork: "from-[#FDF5EB] to-[#F7EADA] dark:from-[#33291F] dark:to-[#281F17]",
      badgeBg: "bg-[#CF9556]",
      iconType: "castle",
    },
  ];

  // Active Words
  const activeWords = selectedLesson.words.length > 0 ? selectedLesson.words : B1_WORDS;

  // Selected word detail (trong Danh sách)
  const [selectedWordDetail, setSelectedWordDetail] = useState<VocabWord | null>(null);

  // 1. Flashcard State (Ảnh 3)
  const [fcIndex, setFcIndex] = useState(0);
  const [fcFlipped, setFcFlipped] = useState(false);
  const [learningCount, setLearningCount] = useState(0);
  const [knownCount, setKnownCount] = useState(0);

  // Keyboard navigation for Flashcard (Space to flip, ArrowLeft/Right to navigate)
  useEffect(() => {
    if (currentView !== "MODE_FLASHCARD") return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (e.code === "Space" || e.key === " " || e.keyCode === 32) {
        e.preventDefault();
        e.stopPropagation();
        setFcFlipped((prev) => !prev);
      } else if (e.key === "ArrowRight" || e.key === "." || e.key === "ArrowDown") {
        e.preventDefault();
        setFcIndex((prev) => (prev + 1) % activeWords.length);
        setFcFlipped(false);
      } else if (e.key === "ArrowLeft" || e.key === "," || e.key === "ArrowUp") {
        e.preventDefault();
        setFcIndex((prev) => (prev - 1 + activeWords.length) % activeWords.length);
        setFcFlipped(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown, { capture: true, passive: false });
    return () => window.removeEventListener("keydown", handleKeyDown, { capture: true } as any);
  }, [currentView, activeWords.length]);

  // 2. Quiz State (Ảnh 4)
  const [quizIndex, setQuizIndex] = useState(0);
  const [showQuizHint, setShowQuizHint] = useState(true);
  const [quizScore, setQuizScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [answerFeedback, setAnswerFeedback] = useState<"CORRECT" | "INCORRECT" | null>(null);

  const quizChoices = useMemo(() => {
    if (activeWords.length === 0) return [];
    const current = activeWords[quizIndex] || activeWords[0];
    const correctMeaning = current.meaningVi.toUpperCase();
    const others = activeWords
      .filter((w) => w.id !== current.id)
      .map((w) => w.meaningVi.toUpperCase());
    const pool = others.slice(0, 3);
    const all = [correctMeaning, ...pool];
    const shift = quizIndex % (all.length || 1);
    return [...all.slice(shift), ...all.slice(0, shift)];
  }, [quizIndex, activeWords]);

  // 3. Essay State (Ảnh 5)
  const [essayIndex, setEssayIndex] = useState(0);
  const [essayInput, setEssayInput] = useState("");
  const [essayFeedback, setEssayFeedback] = useState<"CORRECT" | "INCORRECT" | null>(null);

  // 4. Writing Canvas State (Ảnh 6)
  const [writingIndex, setWritingIndex] = useState(0);
  const [showWatermark, setShowWatermark] = useState(true);
  const [showWritingAnswer, setShowWritingAnswer] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // 5. Dictation State (Ảnh 7)
  const [dictIndex, setDictIndex] = useState(0);
  const [dictMode, setDictMode] = useState<"BLANK" | "SINGLE">("BLANK");
  const [showDictTranslation, setShowDictTranslation] = useState(true);
  const [dictInput, setDictInput] = useState("");
  const [dictFeedback, setDictFeedback] = useState<"CORRECT" | "INCORRECT" | null>(null);
  const [showDictAnswer, setShowDictAnswer] = useState(false);
  const [isAutoRepeat, setIsAutoRepeat] = useState(false);

  // 6. Typing State (Thay thế Game)
  const [typingIndex, setTypingIndex] = useState(0);
  const [typingInput, setTypingInput] = useState("");
  const [typingStreak, setTypingStreak] = useState(0);
  const [typingScore, setTypingScore] = useState(0);
  const [typingFeedback, setTypingFeedback] = useState<"HIT" | "MISS" | null>(null);

  // Speech Synthesizer
  const speakJapanese = (text: string) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "ja-JP";
      u.rate = 0.85;
      window.speechSynthesis.speak(u);
    }
  };

  // Canvas Drawing Handlers (Luyện viết Ảnh 6)
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = "touches" in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = "touches" in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const isDark = typeof document !== "undefined" && (document.documentElement.classList.contains("dark") || document.body.classList.contains("dark"));
    ctx.strokeStyle = isDark ? "#F8FAFC" : "#1E293B";
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = "touches" in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = "touches" in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;
    ctx.lineTo(x, y);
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

  // Switch Lesson with permission check
  const handleSelectLesson = (lesson: VocabLesson) => {
    if (isLessonAccessible(lesson)) {
      setSelectedLesson(lesson);
      setCurrentView("LESSON_MENU");
      setShowLessonPicker(false);
      clearCanvas();
      setFcIndex(0);
      setQuizIndex(0);
      setEssayIndex(0);
      setWritingIndex(0);
      setDictIndex(0);
      setTypingIndex(0);
    } else {
      setAttemptedLessonNum(lesson.lessonNum);
      setShowLockModal(true);
    }
  };

  const handlePrevLesson = () => {
    const idx = selectedLevelGroup.lessons.findIndex((l) => l.lessonNum === selectedLesson.lessonNum);
    if (idx > 0) {
      handleSelectLesson(selectedLevelGroup.lessons[idx - 1]);
    }
  };

  const handleNextLesson = () => {
    const idx = selectedLevelGroup.lessons.findIndex((l) => l.lessonNum === selectedLesson.lessonNum);
    if (idx < selectedLevelGroup.lessons.length - 1) {
      handleSelectLesson(selectedLevelGroup.lessons[idx + 1]);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col font-sans transition-colors">
      <Navbar />

      <main className="flex-1 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-8">

          {/* ========================================================================= */}
          {/* 1. VIEW: ROADMAP CHỌN CẤP ĐỘ (THEO MẪU ẢNH 4, KHÔNG BO GÓC TRÒN)         */}
          {/* ========================================================================= */}
          {currentView === "ROADMAP" && (
            <div className="space-y-6">
              {/* Header Box (Ảnh 4): Tiêu đề, Kanji Flash Cards, Không bo góc tròn */}
              <div className="bg-[var(--surface)] border border-[var(--line)] p-6 sm:p-8 rounded-none shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-6 transition-colors">
                <div>
                  <div className="flex items-center gap-3">
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--ink)] tracking-tight">
                      Từ vựng
                    </h1>
                    <span className="text-2xl sm:text-3xl font-bold text-[#CF9556] dark:text-[#E5A862] font-jp">
                      語彙
                    </span>
                  </div>
                  <p className="text-sm text-[var(--ink-2)] mt-2 leading-relaxed max-w-xl">
                    Từ vựng đi theo từng bài, có phát âm và ví dụ. Học xong thì luyện gõ để nhớ mặt chữ.
                  </p>
                  <div className="mt-3 flex items-center gap-2 text-xs font-bold text-[#CF9556]">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Biên soạn: Hau Huynh</span>
                  </div>
                </div>

                {/* 5 Kanji Character Badges (Ảnh 4: 1 hàng ngang duy nhất, shrink-0) */}
                <div className="flex items-center gap-2 sm:gap-2.5 flex-nowrap shrink-0">
                  {[
                    { kanji: "先", color: "text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-900/50" },
                    { kanji: "生", color: "text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900/50" },
                    { kanji: "学", color: "text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50" },
                    { kanji: "友", color: "text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-900/50" },
                    { kanji: "人", color: "text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-900/50" },
                  ].map((k) => (
                    <div
                      key={k.kanji}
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

              {/* Danh sách khóa học (Ảnh 4): Sắp xếp thứ tự N5 -> N2, Không bo góc tròn */}
              <div className="space-y-4">
                {COURSE_ITEMS.filter(
                  (c) =>
                    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    c.level.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    c.subtitle.toLowerCase().includes(searchQuery.toLowerCase())
                ).map((c) => {
                  const lvlGroup = LEVEL_GROUPS.find((g) => g.level === c.level) || LEVEL_GROUPS[0];
                  return (
                    <div
                      key={c.code}
                      onClick={() => {
                        setSelectedLevelGroup(lvlGroup);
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
                            <span className="font-extrabold text-[#CF9556]">{c.vocabCount}</span> từ mới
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
          {/* 2. VIEW: 15 BÀI TỪ VỰNG TRÚNG TỦ (KÈM KHÓA BÀI 3+ THEO ADMIN)             */}
          {/* ========================================================================= */}
          {currentView === "LESSONS_GRID" && (
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentView("ROADMAP")}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-none text-xs font-black text-[#2563EB] hover:bg-[#EFF6FF] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Quay lại cấp độ</span>
                </button>

                <div className="text-xs font-bold text-[#CF9556] bg-[#F7F5EF] dark:bg-[#2D2833] px-3 py-1.5 border border-[#F2D0D6] dark:border-[#423847] rounded-none">
                  Biên soạn: <strong>Hau Huynh</strong>
                </div>
              </div>

              <div className="text-center space-y-1">
                <h2 className="text-3xl sm:text-4xl font-bold font-jp text-[#1E3A8A] dark:text-white">
                  TỪ VỰNG TRÚNG TỦ {selectedLevelGroup.level}
                </h2>
                <p className="text-base sm:text-lg font-bold text-[#2563EB]">
                  Tổng hợp từ đề thi các năm
                </p>
                <p className="text-xs font-semibold text-[#64748B]">
                  {selectedLevelGroup.totalStats}
                </p>
              </div>

              {/* Strict Lock Alert Banner when user not approved (Image 9) */}
              {!isApproved && (
                <div className="w-full bg-[#FFFDF0] dark:bg-[#2E281E] border border-[#FDE68A] dark:border-[#524424] rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-[#92400E] dark:text-[#FCD34D] shadow-2xs mb-6">
                  <div className="flex items-center gap-2.5">
                    <Lock className="w-4 h-4 text-[#D97706] shrink-0" />
                    <span>
                      Khóa học <strong>{selectedLevelGroup.level}</strong> chưa được kích hoạt. Bạn cần đăng ký khóa học và chờ Giáo viên phê duyệt để vào học.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAttemptedLessonNum(null);
                      setShowLockModal(true);
                    }}
                    className="shrink-0 px-4 py-2 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
                  >
                    Xem yêu cầu mở khóa
                  </button>
                </div>
              )}

              {/* 15 Lesson Cards Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5 sm:gap-4">
                {selectedLevelGroup.lessons.map((lesson) => {
                  const isLocked = !isLessonAccessible(lesson);
                  return (
                    <div
                      key={lesson.lessonNum}
                      onClick={() => handleSelectLesson(lesson)}
                      className={`relative bg-white rounded-none p-4 sm:p-5 border shadow-xs transition-all cursor-pointer text-center space-y-1 group ${
                        isLocked
                          ? "border-slate-200 bg-slate-50/70 hover:border-amber-400"
                          : "border-[#E2E8F0] hover:shadow-md hover:border-[#60A5FA]"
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
          {/* 3. VIEW: BÀI X - TỪ VỰNG TANGO NX (7 MỤC HỌC ĐẦY ĐỦ - ẢNH 1)              */}
          {/* ========================================================================= */}
          {currentView === "LESSON_MENU" && (
            <div className="space-y-10">
              {/* TOP HEADER: ← TỪ VỰNG N5 | < ⁝≡ CHỌN BÀI > | TRANG CHỦ (ẢNH 1) */}
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentView("LESSONS_GRID")}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-none text-xs sm:text-sm font-black text-[#2563EB] bg-[#EFF6FF] hover:bg-[#DBEAFE] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>TỪ VỰNG {selectedLevelGroup.level}</span>
                </button>

                {/* < ⁝≡ CHỌN BÀI > */}
                <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-none border border-[#CBD5E1] shadow-2xs">
                  <button
                    type="button"
                    onClick={handlePrevLesson}
                    disabled={selectedLesson.lessonNum <= 1}
                    className="p-1 rounded-none hover:bg-slate-100 text-slate-500 disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowLessonPicker(true)}
                    className="flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-[#1E293B] dark:text-slate-200 hover:text-[#2563EB] dark:hover:text-emerald-400 cursor-pointer"
                  >
                    <ListChecks className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>CHỌN BÀI</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNextLesson}
                    disabled={selectedLesson.lessonNum >= selectedLevelGroup.lessons.length}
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

              {/* HEADING (ẢNH 1) */}
              <div className="text-center space-y-1">
                <h2 className="text-4xl sm:text-5xl font-black text-[#1E3A8A] dark:text-[#60a5fa] tracking-tight">
                  BÀI {selectedLesson.lessonNum}
                </h2>
                <p className="text-sm sm:text-base font-extrabold text-[#2563EB] dark:text-[#38bdf8] tracking-wider uppercase">
                  TỪ VỰNG TANGO {selectedLevelGroup.level}
                </p>
                <div className="flex items-center justify-center gap-1.5 pt-0.5">
                  <span className="text-xs font-bold text-[#CF9556] bg-[#F7F5EF] dark:bg-[#1a2333] px-2.5 py-0.5 border border-[#F2D0D6] dark:border-[#2c3b52] rounded-none">
                    Biên soạn: Hau Huynh
                  </span>
                </div>
              </div>

              {/* 7 LEARNING MODE CARDS (ẢNH 1: 4 TRÊN, 3 DƯỚI) */}
              <div className="max-w-4xl mx-auto space-y-4">
                {/* HÀNG 1: 4 CARDS */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {/* 1. DANH SÁCH (ẢNH 2) */}
                  <div
                    onClick={() => setCurrentView("MODE_LIST")}
                    className="bg-white dark:bg-[#0c121d] rounded-none p-6 sm:p-7 border border-[#E2E8F0] dark:border-slate-800 shadow-xs hover:shadow-lg hover:border-[#60A5FA] dark:hover:border-[#22C55E] transition-all cursor-pointer flex flex-col items-center justify-center space-y-3 group text-center"
                  >
                    <div className="w-12 h-12 rounded-none bg-blue-50 dark:bg-emerald-950/40 border border-blue-100 dark:border-emerald-800/50 flex items-center justify-center text-blue-600 dark:text-emerald-400 shadow-2xs group-hover:scale-105 transition-transform">
                      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect width="18" height="20" x="3" y="2" rx="3" />
                        <line x1="7" x2="17" y1="6" y2="6" strokeWidth="3" />
                        <circle cx="8" cy="11" r="1" fill="currentColor" />
                        <circle cx="12" cy="11" r="1" fill="currentColor" />
                        <circle cx="16" cy="11" r="1" fill="currentColor" />
                        <circle cx="8" cy="15" r="1" fill="currentColor" />
                        <circle cx="12" cy="15" r="1" fill="currentColor" />
                        <circle cx="16" cy="15" r="1" fill="currentColor" />
                      </svg>
                    </div>
                    <span className="text-xs sm:text-sm font-black text-[#1E293B] dark:text-[#22C55E] tracking-wider uppercase group-hover:text-emerald-500 dark:group-hover:text-[#4ade80] transition-colors drop-shadow-[0_1px_4px_rgba(34,197,94,0.3)]">
                      DANH SÁCH
                    </span>
                  </div>

                  {/* 2. FLASHCARD (ẢNH 3) */}
                  <div
                    onClick={() => {
                      setFcIndex(0);
                      setFcFlipped(false);
                      setCurrentView("MODE_FLASHCARD");
                    }}
                    className="bg-white dark:bg-[#0c121d] rounded-none p-6 sm:p-7 border border-[#E2E8F0] dark:border-slate-800 shadow-xs hover:shadow-lg hover:border-[#60A5FA] dark:hover:border-[#22C55E] transition-all cursor-pointer flex flex-col items-center justify-center space-y-3 group text-center"
                  >
                    <div className="w-12 h-12 rounded-none bg-blue-50 dark:bg-emerald-950/40 border border-blue-100 dark:border-emerald-800/50 flex items-center justify-center text-blue-600 dark:text-emerald-400 shadow-2xs group-hover:scale-105 transition-transform">
                      <span className="font-serif font-black text-xl border-2 border-blue-400 dark:border-emerald-500 rounded-none w-7 h-8 flex items-center justify-center text-blue-500 dark:text-emerald-400">字</span>
                    </div>
                    <span className="text-xs sm:text-sm font-black text-[#1E293B] dark:text-[#22C55E] tracking-wider uppercase group-hover:text-emerald-500 dark:group-hover:text-[#4ade80] transition-colors drop-shadow-[0_1px_4px_rgba(34,197,94,0.3)]">
                      FLASHCARD
                    </span>
                  </div>

                  {/* 3. TRẮC NGHIỆM (ẢNH 4) */}
                  <div
                    onClick={() => {
                      setQuizIndex(0);
                      setQuizScore(0);
                      setCurrentView("MODE_QUIZ");
                    }}
                    className="bg-white dark:bg-[#0c121d] rounded-none p-6 sm:p-7 border border-[#E2E8F0] dark:border-slate-800 shadow-xs hover:shadow-lg hover:border-[#60A5FA] dark:hover:border-[#22C55E] transition-all cursor-pointer flex flex-col items-center justify-center space-y-3 group text-center"
                  >
                    <div className="w-12 h-12 rounded-none bg-blue-50 dark:bg-emerald-950/40 border border-blue-100 dark:border-emerald-800/50 flex items-center justify-center text-blue-600 dark:text-emerald-400 shadow-2xs group-hover:scale-105 transition-transform">
                      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect width="16" height="20" x="4" y="2" rx="2" />
                        <circle cx="8" cy="7" r="1" fill="currentColor" />
                        <line x1="12" x2="16" y1="7" y2="7" />
                        <polyline points="7 12 8 13 10 11" stroke="#2563EB" strokeWidth="2.5" />
                        <line x1="12" x2="16" y1="12" y2="12" />
                        <circle cx="8" cy="17" r="1" fill="currentColor" />
                        <line x1="12" x2="16" y1="17" y2="17" />
                      </svg>
                    </div>
                    <span className="text-xs sm:text-sm font-black text-[#1E293B] dark:text-[#22C55E] tracking-wider uppercase group-hover:text-emerald-500 dark:group-hover:text-[#4ade80] transition-colors drop-shadow-[0_1px_4px_rgba(34,197,94,0.3)]">
                      TRẮC NGHIỆM
                    </span>
                  </div>

                  {/* 4. TỰ LUẬN (ẢNH 5) */}
                  <div
                    onClick={() => {
                      setEssayIndex(0);
                      setEssayInput("");
                      setEssayFeedback(null);
                      setCurrentView("MODE_ESSAY");
                    }}
                    className="bg-white dark:bg-[#0c121d] rounded-none p-6 sm:p-7 border border-[#E2E8F0] dark:border-slate-800 shadow-xs hover:shadow-lg hover:border-[#60A5FA] dark:hover:border-[#22C55E] transition-all cursor-pointer flex flex-col items-center justify-center space-y-3 group text-center"
                  >
                    <div className="w-12 h-12 rounded-none bg-blue-50 dark:bg-emerald-950/40 border border-blue-100 dark:border-emerald-800/50 flex items-center justify-center text-blue-600 dark:text-emerald-400 shadow-2xs group-hover:scale-105 transition-transform relative">
                      <svg className="w-6 h-6 text-blue-500 dark:text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                        <line x1="8" x2="16" y1="13" y2="13" />
                        <line x1="8" x2="13" y1="17" y2="17" />
                      </svg>
                      <span className="absolute -bottom-1 -right-1 text-sm">✏️</span>
                    </div>
                    <span className="text-xs sm:text-sm font-black text-[#1E293B] dark:text-[#22C55E] tracking-wider uppercase group-hover:text-emerald-500 dark:group-hover:text-[#4ade80] transition-colors drop-shadow-[0_1px_4px_rgba(34,197,94,0.3)]">
                      TỰ LUẬN
                    </span>
                  </div>
                </div>

                {/* HÀNG 2: 3 CARDS (CÂN GIỮA) */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
                  {/* 5. LUYỆN VIẾT (ẢNH 6) */}
                  <div
                    onClick={() => {
                      setWritingIndex(0);
                      clearCanvas();
                      setCurrentView("MODE_WRITING");
                    }}
                    className="bg-white dark:bg-[#0c121d] rounded-none p-6 sm:p-7 border border-[#E2E8F0] dark:border-slate-800 shadow-xs hover:shadow-lg hover:border-[#60A5FA] dark:hover:border-[#22C55E] transition-all cursor-pointer flex flex-col items-center justify-center space-y-3 group text-center"
                  >
                    <div className="w-12 h-12 rounded-none bg-blue-50 dark:bg-emerald-950/40 border border-blue-100 dark:border-emerald-800/50 flex items-center justify-center text-blue-600 dark:text-emerald-400 shadow-2xs group-hover:scale-105 transition-transform">
                      <div className="w-7 h-7 border border-dashed border-blue-300 dark:border-emerald-600 rounded flex items-center justify-center font-serif font-black text-sm text-blue-600 dark:text-emerald-400">
                        木
                      </div>
                    </div>
                    <span className="text-xs sm:text-sm font-black text-[#1E293B] dark:text-[#22C55E] tracking-wider uppercase group-hover:text-emerald-500 dark:group-hover:text-[#4ade80] transition-colors drop-shadow-[0_1px_4px_rgba(34,197,94,0.3)]">
                      LUYỆN VIẾT
                    </span>
                  </div>

                  {/* 6. CHÉP CHÍNH TẢ (ẢNH 7) */}
                  <div
                    onClick={() => {
                      setDictIndex(0);
                      setDictInput("");
                      setDictFeedback(null);
                      setShowDictAnswer(false);
                      setCurrentView("MODE_DICTATION");
                    }}
                    className="bg-white dark:bg-[#0c121d] rounded-none p-6 sm:p-7 border border-[#E2E8F0] dark:border-slate-800 shadow-xs hover:shadow-lg hover:border-[#60A5FA] dark:hover:border-[#22C55E] transition-all cursor-pointer flex flex-col items-center justify-center space-y-3 group text-center"
                  >
                    <div className="w-12 h-12 rounded-none bg-blue-50 dark:bg-emerald-950/40 border border-blue-100 dark:border-emerald-800/50 flex items-center justify-center text-blue-600 dark:text-emerald-400 shadow-2xs group-hover:scale-105 transition-transform">
                      <svg className="w-6 h-6 text-blue-600 dark:text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" />
                      </svg>
                    </div>
                    <span className="text-xs sm:text-sm font-black text-[#1E293B] dark:text-[#22C55E] tracking-wider uppercase group-hover:text-emerald-500 dark:group-hover:text-[#4ade80] transition-colors drop-shadow-[0_1px_4px_rgba(34,197,94,0.3)]">
                      CHÉP CHÍNH TẢ
                    </span>
                  </div>

                  {/* 7. LUYỆN GÕ (THAY THẾ GAME THEO YÊU CẦU NGƯỜI DÙNG) */}
                  <div
                    onClick={() => {
                      setTypingIndex(0);
                      setTypingInput("");
                      setTypingStreak(0);
                      setTypingScore(0);
                      setCurrentView("MODE_TYPING");
                    }}
                    className="bg-white dark:bg-[#0c121d] rounded-none p-6 sm:p-7 border border-[#E2E8F0] dark:border-slate-800 shadow-xs hover:shadow-lg hover:border-[#60A5FA] dark:hover:border-[#22C55E] transition-all cursor-pointer flex flex-col items-center justify-center space-y-3 group text-center"
                  >
                    <div className="w-12 h-12 rounded-none bg-blue-50 dark:bg-emerald-950/40 border border-blue-100 dark:border-emerald-800/50 flex items-center justify-center text-blue-600 dark:text-emerald-400 shadow-2xs group-hover:scale-105 transition-transform">
                      <Keyboard className="w-6 h-6 text-blue-600 dark:text-emerald-400" />
                    </div>
                    <span className="text-xs sm:text-sm font-black text-[#1E293B] dark:text-[#22C55E] tracking-wider uppercase group-hover:text-emerald-500 dark:group-hover:text-[#4ade80] transition-colors drop-shadow-[0_1px_4px_rgba(34,197,94,0.3)]">
                      LUYỆN GÕ
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 4. MODE: DANH SÁCH (ẢNH 2)                                                */}
          {/* ========================================================================= */}
          {currentView === "MODE_LIST" && (
            <div className="max-w-4xl mx-auto bg-white dark:bg-[#0c121d] rounded-2xl p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-6">
              {/* Header: DANH SÁCH + ✕ */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h3 className="text-xl sm:text-2xl font-black text-[#1E3A8A] dark:text-white uppercase font-jp">
                  DANH SÁCH
                </h3>
                <button
                  type="button"
                  onClick={() => setCurrentView("LESSON_MENU")}
                  className="w-9 h-9 rounded-none bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Subheader (Ảnh 2) */}
              <div className="text-center space-y-1">
                <h4 className="text-2xl sm:text-3xl font-black text-[#1E3A8A] dark:text-white font-jp">
                  BÀI {selectedLesson.lessonNum}
                </h4>
                <div className="text-xs sm:text-sm font-bold text-[#64748B] dark:text-slate-400">
                  {activeWords.length} từ vựng
                </div>
                <p className="text-xs sm:text-sm font-bold text-red-500 pt-0.5">
                  Bấm vào từ vựng để xem chi tiết
                </p>
              </div>

              {/* 2-Column Grid (Ảnh 2) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4 max-h-[60vh] overflow-y-auto pr-1">
                {activeWords.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      speakJapanese(item.word || item.readingHiragana);
                      setSelectedWordDetail(item);
                    }}
                    className="bg-white dark:bg-[#111827] rounded-xl p-4 sm:p-5 border border-[#E2E8F0] dark:border-slate-800 hover:border-[#3B82F6] dark:hover:border-emerald-500 hover:shadow-md transition-all cursor-pointer space-y-1 group"
                  >
                    <div className="text-xl sm:text-2xl font-bold font-jp text-[#1E293B] dark:text-white dark:drop-shadow-[0_0_10px_rgba(255,255,255,0.35)] group-hover:text-[#2563EB] dark:group-hover:text-emerald-400 transition-colors">
                      {item.word}
                    </div>
                    {item.readingHiragana && item.readingHiragana !== item.word && (
                      <div className="text-xs sm:text-sm font-semibold font-jp text-[#2563EB] dark:text-sky-300">
                        {item.readingHiragana}
                      </div>
                    )}
                    <div className="text-xs sm:text-sm text-[#475569] dark:text-slate-300 font-medium leading-relaxed pt-0.5">
                      {item.meaningVi}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 5. MODE: FLASHCARD (ẢNH 3 - DARK THEME)                                   */}
          {/* ========================================================================= */}
          {currentView === "MODE_FLASHCARD" && (
            <div className="max-w-2xl mx-auto bg-[#182232] rounded-none p-6 sm:p-10 shadow-2xl text-white space-y-8">
              {/* Top Bar: 1/51 | Progress | ⚙️ | [→ THOÁT */}
              <div className="flex items-center justify-between gap-4">
                <span className="px-3 py-1 bg-white/10 rounded-none text-xs font-mono font-bold text-slate-300">
                  {fcIndex + 1}/{activeWords.length}
                </span>

                <div className="flex-1 h-2 bg-white/10 rounded-none overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-none transition-all duration-300"
                    style={{ width: `${((fcIndex + 1) / activeWords.length) * 100}%` }}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => speakJapanese(activeWords[fcIndex]?.word || "")}
                    className="p-1.5 rounded-none hover:bg-white/10 text-slate-300"
                    title="Cài đặt phát âm"
                  >
                    <Settings className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setCurrentView("LESSON_MENU")}
                    className="flex items-center gap-1 px-3 py-1 bg-white/10 hover:bg-white/20 rounded-none text-xs font-bold text-slate-200 cursor-pointer"
                  >
                    <span>[→ THOÁT</span>
                  </button>
                </div>
              </div>

              {/* Big White Flashcard (Ảnh 3) */}
              <div
                onClick={() => setFcFlipped(!fcFlipped)}
                className="bg-white dark:bg-[#0c121d] text-[#1E293B] dark:text-white rounded-none p-8 sm:p-12 shadow-2xl min-h-[320px] flex flex-col items-center justify-between cursor-pointer border border-slate-200 dark:border-slate-800 select-none relative group transition-transform active:scale-[0.99]"
              >
                {!fcFlipped ? (
                  /* MẶT TRƯỚC (ẢNH 3) */
                  <>
                    <div className="w-full flex justify-end">
                      <span className="text-[11px] font-bold text-slate-400 dark:text-slate-300">
                        {activeWords[fcIndex]?.partOfSpeech}
                      </span>
                    </div>

                    <div className="text-center space-y-4 my-auto">
                      <div className="text-6xl sm:text-7xl font-bold font-jp text-[#1E293B] dark:text-white drop-shadow-[0_0_24px_rgba(255,255,255,0.55)] tracking-wide">
                        {activeWords[fcIndex]?.word}
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakJapanese(activeWords[fcIndex]?.word || "");
                        }}
                        className="inline-flex items-center justify-center p-2 rounded-none hover:bg-slate-100 dark:hover:bg-slate-800 text-[#2563EB] dark:text-sky-400 cursor-pointer"
                      >
                        <Volume2 className="w-6 h-6" />
                      </button>

                      <div className="text-xs font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-300">
                        CHẠM ĐỂ LẬT • SPACE
                      </div>
                    </div>

                    <div className="w-full flex items-center justify-between text-slate-400 dark:text-slate-300">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFcIndex((fcIndex - 1 + activeWords.length) % activeWords.length);
                          setFcFlipped(false);
                        }}
                        className="p-1 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                        title="Từ trước (←)"
                      >
                        <Undo2 className="w-4 h-4" />
                      </button>

                      <div className="w-8 h-8 rounded-none bg-blue-50 dark:bg-emerald-950/40 text-blue-600 dark:text-emerald-400 border border-blue-100 dark:border-emerald-800/50 flex items-center justify-center font-bold text-xs">
                        ⇅
                      </div>
                    </div>
                  </>
                ) : (
                  /* MẶT SAU (LẬT THẺ) */
                  <div className="w-full my-auto text-center space-y-4 animate-in fade-in zoom-in-95 duration-200">
                    <div className="text-3xl font-bold font-jp text-[#2563EB] dark:text-sky-400 dark:drop-shadow-[0_0_12px_rgba(56,189,248,0.4)]">
                      {activeWords[fcIndex]?.readingHiragana}
                    </div>

                    <div className="inline-block px-3 py-1 rounded-none bg-blue-50 dark:bg-sky-950/50 text-blue-700 dark:text-sky-300 border border-transparent dark:border-sky-800/40 text-xs font-black">
                      HÁN VIỆT: {activeWords[fcIndex]?.hanViet}
                    </div>

                    <div className="text-2xl font-black text-[#1E293B] dark:text-white">
                      {activeWords[fcIndex]?.meaningVi}
                    </div>

                    <div className="text-xs text-slate-600 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/80 p-3 rounded-none border border-slate-100 dark:border-slate-700 text-left space-y-1">
                      <div className="font-bold text-blue-900 dark:text-sky-300">{activeWords[fcIndex]?.exampleJp}</div>
                      <div className="text-slate-500 dark:text-slate-400">{activeWords[fcIndex]?.exampleVi}</div>
                    </div>

                    <div className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-300">
                      CHẠM ĐỂ LẬT LẠI MẶT TRƯỚC • SPACE
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Status Buttons (Ảnh 3: ĐANG HỌC 0 | ĐÃ BIẾT 0) */}
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setLearningCount(learningCount + 1);
                    setFcIndex((fcIndex + 1) % activeWords.length);
                    setFcFlipped(false);
                  }}
                  className="py-3.5 px-6 rounded-none bg-[#2D1B24] border border-red-900/60 hover:bg-red-900/40 text-red-300 font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>ĐANG HỌC</span>
                  <span className="w-5 h-5 rounded-none bg-red-600 text-white text-xs flex items-center justify-center">
                    {learningCount}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setKnownCount(knownCount + 1);
                    setFcIndex((fcIndex + 1) % activeWords.length);
                    setFcFlipped(false);
                  }}
                  className="py-3.5 px-6 rounded-none bg-[#132A22] border border-emerald-900/60 hover:bg-emerald-900/40 text-emerald-300 font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>ĐÃ BIẾT</span>
                  <span className="w-5 h-5 rounded-none bg-emerald-600 text-white text-xs flex items-center justify-center">
                    {knownCount}
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 6. MODE: TRẮC NGHIỆM (ẢNH 4 - DARK THEME)                                  */}
          {/* ========================================================================= */}
          {currentView === "MODE_QUIZ" && (
            <div className="max-w-2xl mx-auto bg-[#182232] rounded-none p-6 sm:p-10 shadow-2xl text-white space-y-6">
              {/* Top Bar: 0/51 | Progress | [→ THOÁT */}
              <div className="flex items-center justify-between gap-4">
                <span className="px-3 py-1 bg-white/10 rounded-none text-xs font-mono font-bold text-slate-300">
                  {quizIndex + 1}/{activeWords.length}
                </span>

                <div className="flex-1 h-2 bg-white/10 rounded-none overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-none transition-all duration-300"
                    style={{ width: `${((quizIndex + 1) / activeWords.length) * 100}%` }}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setCurrentView("LESSON_MENU")}
                  className="flex items-center gap-1 px-3 py-1 bg-white/10 hover:bg-white/20 rounded-none text-xs font-bold text-slate-200 cursor-pointer"
                >
                  <span>[→ THOÁT</span>
                </button>
              </div>

              {/* Center White Card (Ảnh 4) */}
              <div className="bg-white dark:bg-[#0c121d] text-[#1E293B] dark:text-white rounded-2xl p-8 sm:p-12 shadow-2xl text-center space-y-4 border border-transparent dark:border-slate-800">
                <div className="text-5xl sm:text-6xl font-bold font-jp text-[#1E293B] dark:text-white dark:drop-shadow-[0_0_24px_rgba(255,255,255,0.55)]">
                  {activeWords[quizIndex]?.word}
                </div>

                {/* Furigana Pill with Eye toggle button */}
                <div className="flex items-center justify-center gap-2">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-sky-300 text-sm font-bold font-jp">
                    <span>{showQuizHint ? activeWords[quizIndex]?.readingHiragana : "••••••"}</span>
                    <button
                      type="button"
                      onClick={() => setShowQuizHint(!showQuizHint)}
                      className="text-slate-400 hover:text-slate-600"
                    >
                      {showQuizHint ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => speakJapanese(activeWords[quizIndex]?.word || "")}
                    className="p-1.5 rounded-none bg-blue-50 text-blue-600 hover:bg-blue-100"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* 4 Choices Grid (Ảnh 4: 2x2 DARK BUTTONS) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {quizChoices.map((choice, i) => {
                  const isCorrect = choice === activeWords[quizIndex]?.meaningVi.toUpperCase();
                  const isChosen = selectedAnswer === choice;

                  let btnStyle = "bg-[#253246] hover:bg-[#2e3e57] text-slate-200 border border-slate-700";
                  if (selectedAnswer) {
                    if (isCorrect) {
                      btnStyle = "bg-emerald-600 text-white border-emerald-400";
                    } else if (isChosen) {
                      btnStyle = "bg-rose-600 text-white border-rose-400";
                    }
                  }

                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={selectedAnswer !== null}
                      onClick={() => {
                        setSelectedAnswer(choice);
                        if (isCorrect) {
                          setQuizScore(quizScore + 1);
                          setAnswerFeedback("CORRECT");
                        } else {
                          setAnswerFeedback("INCORRECT");
                        }

                        setTimeout(() => {
                          setQuizIndex((quizIndex + 1) % activeWords.length);
                          setSelectedAnswer(null);
                          setAnswerFeedback(null);
                        }, 900);
                      }}
                      className={`min-h-[70px] p-4 rounded-none font-black text-xs sm:text-sm tracking-wide transition-all uppercase text-center flex items-center justify-center cursor-pointer ${btnStyle}`}
                    >
                      {choice}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 7. MODE: TỰ LUẬN (ẢNH 5)                                                  */}
          {/* ========================================================================= */}
          {currentView === "MODE_ESSAY" && (
            <div className="max-w-lg mx-auto bg-white dark:bg-[#0c121d] rounded-2xl p-8 sm:p-10 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-6 text-center">
              {/* Header: 0/51 | Progress | ✕ */}
              <div className="flex items-center justify-between gap-3">
                <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-none text-xs font-mono font-bold">
                  {essayIndex + 1} / {activeWords.length}
                </span>

                <div className="flex-1 h-2 bg-slate-100 rounded-none overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-none transition-all"
                    style={{ width: `${((essayIndex + 1) / activeWords.length) * 100}%` }}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setCurrentView("LESSON_MENU")}
                  className="w-8 h-8 rounded-none bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Big Word in Center (Ảnh 5) */}
              <div className="py-8 space-y-2">
                <div className="text-6xl sm:text-7xl font-bold font-jp text-[#1E293B] dark:text-white dark:drop-shadow-[0_0_24px_rgba(255,255,255,0.55)]">
                  {activeWords[essayIndex]?.word}
                </div>
                <button
                  type="button"
                  onClick={() => speakJapanese(activeWords[essayIndex]?.word || "")}
                  className="p-1.5 rounded-none hover:bg-slate-100 text-blue-600 inline-block"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              </div>

              {/* Input: Nhập cách đọc... (Ảnh 5) */}
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Nhập cách đọc..."
                  value={essayInput}
                  onChange={(e) => {
                    setEssayInput(e.target.value);
                    setEssayFeedback(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const ans = essayInput.trim().toLowerCase();
                      const correctHiragana = activeWords[essayIndex]?.readingHiragana.toLowerCase();
                      const correctRomaji = activeWords[essayIndex]?.romaji.toLowerCase();
                      if (ans === correctHiragana || ans === correctRomaji) {
                        setEssayFeedback("CORRECT");
                        setTimeout(() => {
                          setEssayInput("");
                          setEssayFeedback(null);
                          setEssayIndex((essayIndex + 1) % activeWords.length);
                        }, 750);
                      } else {
                        setEssayFeedback("INCORRECT");
                      }
                    }
                  }}
                  className="w-full text-center py-4 px-4 rounded-xl border-2 border-blue-400 dark:border-slate-700 bg-white dark:bg-[#111827] text-lg font-bold font-jp text-slate-800 dark:text-white focus:outline-none focus:ring-4 focus:ring-blue-100 dark:focus:ring-emerald-950"
                />

                {essayFeedback === "CORRECT" && (
                  <div className="text-xs font-bold text-emerald-600 animate-in zoom-in-95">
                    ✓ Chính xác! ({activeWords[essayIndex]?.readingHiragana} - {activeWords[essayIndex]?.meaningVi})
                  </div>
                )}

                {essayFeedback === "INCORRECT" && (
                  <div className="text-xs font-bold text-rose-500 animate-in zoom-in-95">
                    ✕ Chưa chính xác! Cách đọc đúng: {activeWords[essayIndex]?.readingHiragana}
                  </div>
                )}

                <div className="text-xs font-black uppercase text-slate-400 tracking-wider">
                  NHẤN ENTER ĐỂ KIỂM TRA
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 8. MODE: LUYỆN VIẾT (ẢNH 6)                                               */}
          {/* ========================================================================= */}
          {currentView === "MODE_WRITING" && (
            <div className="max-w-md mx-auto bg-white rounded-none p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 text-center">
              {/* Header: 1/17 | ✕ */}
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-none text-xs font-mono font-bold">
                  {writingIndex + 1} / {activeWords.length}
                </span>

                <button
                  type="button"
                  onClick={() => setCurrentView("LESSON_MENU")}
                  className="w-8 h-8 rounded-none bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Word Display (Luyện viết đồng bộ font rõ nét) */}
              <div className="space-y-1">
                <div className="text-3xl font-bold font-jp text-slate-800 dark:text-white dark:drop-shadow-[0_0_16px_rgba(255,255,255,0.45)]">
                  <span>
                    {activeWords[writingIndex]?.readingHiragana || activeWords[writingIndex]?.word}
                  </span>
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                  {activeWords[writingIndex]?.meaningVi}
                </div>
              </div>

              {/* Ô chữ Mễ Canvas (Ảnh 6) */}
              <div className="relative w-64 h-64 sm:w-72 sm:h-72 mx-auto rounded-none border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111827] overflow-hidden shadow-inner flex items-center justify-center">
                {/* 8-segment Dashed Grid (Chữ Mễ 米) */}
                <div className="absolute inset-0 pointer-events-none">
                  <div className="w-full h-[1px] border-t-2 border-dashed border-slate-200 dark:border-slate-800 absolute top-1/2 -translate-y-1/2" />
                  <div className="h-full w-[1px] border-l-2 border-dashed border-slate-200 dark:border-slate-800 absolute left-1/2 -translate-x-1/2" />
                  <div className="w-[141%] h-[1px] border-t-2 border-dashed border-slate-200 dark:border-slate-800 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-45" />
                  <div className="w-[141%] h-[1px] border-t-2 border-dashed border-slate-200 dark:border-slate-800 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-45" />
                </div>

                {/* Watermark character */}
                {showWatermark && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                    <span className="text-8xl sm:text-9xl font-jp font-bold text-slate-200 dark:text-slate-700">
                      {activeWords[writingIndex]?.word[0] || activeWords[writingIndex]?.readingHiragana[0]}
                    </span>
                  </div>
                )}

                {/* Answer character reveal */}
                {showWritingAnswer && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                    <span className="text-8xl sm:text-9xl font-serif font-black text-blue-600/80 dark:text-emerald-400/90">
                      {activeWords[writingIndex]?.word[0] || activeWords[writingIndex]?.readingHiragana[0]}
                    </span>
                  </div>
                )}

                <canvas
                  ref={canvasRef}
                  width={300}
                  height={300}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                  className="relative z-10 w-full h-full cursor-crosshair touch-none"
                />
              </div>

              {/* 3 Action Buttons (GỢI Ý | ĐÁP ÁN | XÓA) */}
              <div className="grid grid-cols-3 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowWatermark(!showWatermark)}
                  className="py-2.5 px-3 rounded-none bg-blue-50 hover:bg-blue-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-blue-700 dark:text-sky-300 font-black text-xs cursor-pointer border border-transparent dark:border-slate-700"
                >
                  GỢI Ý
                </button>

                <button
                  type="button"
                  onClick={() => setShowWritingAnswer(!showWritingAnswer)}
                  className="py-2.5 px-3 rounded-none bg-indigo-50 hover:bg-indigo-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-indigo-700 dark:text-indigo-300 font-black text-xs cursor-pointer border border-transparent dark:border-slate-700"
                >
                  ĐÁP ÁN
                </button>

                <button
                  type="button"
                  onClick={clearCanvas}
                  className="py-2.5 px-3 rounded-none bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-900/40 text-red-600 dark:text-red-400 font-black text-xs cursor-pointer border border-transparent dark:border-red-900/30"
                >
                  XÓA
                </button>
              </div>

              {/* Next word button */}
              <div className="flex justify-between items-center pt-2 text-xs font-bold text-slate-500">
                <button
                  type="button"
                  onClick={() => {
                    setWritingIndex((writingIndex - 1 + activeWords.length) % activeWords.length);
                    clearCanvas();
                    setShowWritingAnswer(false);
                  }}
                  className="hover:text-blue-600 cursor-pointer"
                >
                  ← Từ trước
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setWritingIndex((writingIndex + 1) % activeWords.length);
                    clearCanvas();
                    setShowWritingAnswer(false);
                  }}
                  className="hover:text-blue-600 cursor-pointer"
                >
                  Từ tiếp theo →
                </button>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 9. MODE: CHÉP CHÍNH TẢ (ẢNH 7)                                            */}
          {/* ========================================================================= */}
          {currentView === "MODE_DICTATION" && (
            <div className="max-w-2xl mx-auto bg-white rounded-none p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6">
              {/* Header: CHÉP CHÍNH TẢ | 1/51 | ✕ (Ảnh 7) */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-xl font-bold font-jp text-[#1E3A8A] dark:text-white uppercase font-jp">
                  CHÉP CHÍNH TẢ
                </h3>

                <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-none text-xs font-mono font-bold">
                  {dictIndex + 1} / {activeWords.length}
                </span>

                <button
                  type="button"
                  onClick={() => setCurrentView("LESSON_MENU")}
                  className="w-8 h-8 rounded-none bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Controls row: TỪ ĐƠN / TỪ BỊ ẨN | 文A Dịch • | 🔁 Lặp • (Ảnh 7) */}
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-none text-xs font-bold text-slate-600">
                  <button
                    type="button"
                    onClick={() => setDictMode("SINGLE")}
                    className={`px-3 py-1 rounded-none transition-all ${
                      dictMode === "SINGLE" ? "bg-white text-blue-600 shadow-2xs font-black" : "text-slate-500"
                    }`}
                  >
                    TỪ ĐƠN
                  </button>
                  <button
                    type="button"
                    onClick={() => setDictMode("BLANK")}
                    className={`px-3 py-1 rounded-none transition-all ${
                      dictMode === "BLANK" ? "bg-white text-blue-600 shadow-2xs font-black" : "text-slate-500"
                    }`}
                  >
                    TỪ BỊ ẨN
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowDictTranslation(!showDictTranslation)}
                    className={`px-3 py-1 rounded-none text-xs font-bold border transition-colors cursor-pointer ${
                      showDictTranslation ? "bg-blue-50 text-blue-600 border-blue-200" : "bg-white text-slate-500 border-slate-200"
                    }`}
                  >
                    文A Dịch •
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsAutoRepeat(!isAutoRepeat)}
                    className={`px-3 py-1 rounded-none text-xs font-bold border transition-colors cursor-pointer ${
                      isAutoRepeat ? "bg-blue-50 text-blue-600 border-blue-200" : "bg-white text-slate-500 border-slate-200"
                    }`}
                  >
                    🔁 Lặp •
                  </button>
                </div>
              </div>

              {/* Big Blue Play Button & Sentence with Blank (Ảnh 7) */}
              <div className="py-6 text-center space-y-4">
                <button
                  type="button"
                  onClick={() => {
                    const text = dictMode === "BLANK"
                      ? (activeWords[dictIndex]?.exampleJp.replace(/\[.*?\]/g, "") || activeWords[dictIndex]?.word)
                      : activeWords[dictIndex]?.word;
                    speakJapanese(text);
                  }}
                  className="w-16 h-16 rounded-none bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shadow-lg mx-auto cursor-pointer transition-transform active:scale-95"
                >
                  <Play className="w-8 h-8 fill-current ml-1" />
                </button>

                {/* Sentence Display */}
                <div className="text-2xl sm:text-3xl font-bold font-jp text-slate-800 dark:text-white dark:drop-shadow-[0_0_16px_rgba(255,255,255,0.45)] flex items-center justify-center gap-2 flex-wrap">
                  {dictMode === "BLANK" ? (
                    <>
                      <span className="w-20 h-9 rounded-none bg-slate-200 inline-block shadow-inner" />
                      <span>{activeWords[dictIndex]?.dictationSentence || "はお元気ですか。"}</span>
                    </>
                  ) : (
                    <span className="text-slate-400 tracking-widest">[ • • • ]</span>
                  )}
                </div>

                {/* Translation Display */}
                {showDictTranslation && (
                  <p className="text-xs sm:text-sm text-slate-500 font-medium">
                    {activeWords[dictIndex]?.dictationTranslation || activeWords[dictIndex]?.exampleVi}
                  </p>
                )}
              </div>

              {/* Input: Gõ lại từ bị ẩn (Ảnh 7) */}
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Gõ lại từ bị ẩn"
                  value={dictInput}
                  onChange={(e) => {
                    setDictInput(e.target.value);
                    setDictFeedback(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const inp = dictInput.trim().toLowerCase();
                      const targetWord = (activeWords[dictIndex]?.dictationBlankWord || activeWords[dictIndex]?.word).toLowerCase();
                      const targetHiragana = activeWords[dictIndex]?.readingHiragana.toLowerCase();
                      const targetRomaji = activeWords[dictIndex]?.romaji.toLowerCase();

                      if (inp === targetWord || inp === targetHiragana || inp === targetRomaji) {
                        setDictFeedback("CORRECT");
                        setTimeout(() => {
                          setDictInput("");
                          setDictFeedback(null);
                          setShowDictAnswer(false);
                          setDictIndex((dictIndex + 1) % activeWords.length);
                        }, 750);
                      } else {
                        setDictFeedback("INCORRECT");
                      }
                    }
                  }}
                  className="w-full text-center py-3.5 px-4 rounded-xl border-2 border-blue-400 dark:border-slate-700 bg-white dark:bg-[#111827] text-base font-bold font-jp text-slate-800 dark:text-white focus:outline-none focus:ring-4 focus:ring-blue-100"
                />

                {dictFeedback === "CORRECT" && (
                  <div className="text-xs font-bold text-emerald-600 text-center animate-in zoom-in-95">
                    ✓ Chính xác! ({activeWords[dictIndex]?.dictationBlankWord || activeWords[dictIndex]?.word})
                  </div>
                )}

                {dictFeedback === "INCORRECT" && (
                  <div className="text-xs font-bold text-rose-500 text-center animate-in zoom-in-95">
                    ✕ Chưa chính xác! Bấm nút &ldquo;ĐÁP ÁN&rdquo; bên dưới để xem.
                  </div>
                )}

                {showDictAnswer && (
                  <div className="text-xs font-bold text-blue-600 text-center bg-blue-50 py-2 rounded-none">
                    Đáp án: <strong>{activeWords[dictIndex]?.dictationBlankWord || activeWords[dictIndex]?.word}</strong> ({activeWords[dictIndex]?.readingHiragana})
                  </div>
                )}

                <div className="text-center text-xs font-black uppercase text-slate-400 tracking-wider">
                  ↵ BẤM ENTER ĐỂ KIỂM TRA
                </div>
              </div>

              {/* Footer bar: < TRƯỚC | ✔ ĐÁP ÁN | SAU > (Ảnh 7) */}
              <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setDictIndex((dictIndex - 1 + activeWords.length) % activeWords.length);
                    setDictInput("");
                    setDictFeedback(null);
                    setShowDictAnswer(false);
                  }}
                  className="px-4 py-2 rounded-none bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold cursor-pointer"
                >
                  &lt; TRƯỚC
                </button>

                <button
                  type="button"
                  onClick={() => setShowDictAnswer(true)}
                  className="px-5 py-2 rounded-none bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-black flex items-center gap-1.5 cursor-pointer"
                >
                  <CircleCheck className="w-4 h-4 text-blue-600" />
                  <span>ĐÁP ÁN</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDictIndex((dictIndex + 1) % activeWords.length);
                    setDictInput("");
                    setDictFeedback(null);
                    setShowDictAnswer(false);
                  }}
                  className="px-4 py-2 rounded-none bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold cursor-pointer"
                >
                  SAU &gt;
                </button>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 10. MODE: LUYỆN GÕ TỪ VỰNG (THAY THẾ GAME THEO YÊU CẦU NGƯỜI DÙNG)          */}
          {/* ========================================================================= */}
          {currentView === "MODE_TYPING" && (
            <div className="max-w-2xl mx-auto bg-[#182232] rounded-none p-6 sm:p-10 shadow-2xl text-white space-y-6">
              {/* Header with WPM, Streak, Close */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-white/10 rounded-none text-xs font-mono font-bold text-slate-300">
                    {typingIndex + 1}/{activeWords.length}
                  </span>
                  <div className="flex items-center gap-1 px-3 py-1 rounded-none bg-orange-500/20 text-orange-400 text-xs font-black">
                    <Flame className="w-3.5 h-3.5 fill-current" />
                    <span>{typingStreak}x Combo</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setCurrentView("LESSON_MENU")}
                  className="w-8 h-8 rounded-none bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Prompt Card */}
              <div className="bg-white dark:bg-[#0c121d] text-[#1E293B] dark:text-white rounded-2xl p-8 shadow-2xl text-center space-y-3 border border-transparent dark:border-slate-800">
                <div className="text-5xl sm:text-6xl font-bold font-jp text-[#1E293B] dark:text-white dark:drop-shadow-[0_0_24px_rgba(255,255,255,0.55)]">
                  {activeWords[typingIndex]?.word}
                </div>
                <div className="text-sm font-bold font-jp text-blue-600 dark:text-sky-300">
                  {activeWords[typingIndex]?.readingHiragana} ({activeWords[typingIndex]?.romaji})
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-300 font-medium">
                  {activeWords[typingIndex]?.meaningVi}
                </div>
              </div>

              {/* Typing Input */}
              <div className="space-y-3">
                <input
                  type="text"
                  autoFocus
                  placeholder="Gõ Romaji hoặc Hiragana tương ứng..."
                  value={typingInput}
                  onChange={(e) => {
                    const val = e.target.value.toLowerCase();
                    setTypingInput(val);
                    const targetWord = activeWords[typingIndex]?.word.toLowerCase();
                    const targetHiragana = activeWords[typingIndex]?.readingHiragana.toLowerCase();
                    const targetRomaji = activeWords[typingIndex]?.romaji.toLowerCase();

                    if (val === targetRomaji || val === targetHiragana || val === targetWord) {
                      setTypingStreak(typingStreak + 1);
                      setTypingScore(typingScore + 10);
                      setTypingFeedback("HIT");
                      speakJapanese(activeWords[typingIndex]?.word || "");

                      setTimeout(() => {
                        setTypingInput("");
                        setTypingFeedback(null);
                        setTypingIndex((typingIndex + 1) % activeWords.length);
                      }, 400);
                    }
                  }}
                  className="w-full text-center py-4 px-4 rounded-none border-2 border-blue-400 bg-white/10 text-xl font-mono font-bold text-white placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-500/30"
                />

                <div className="flex justify-between text-xs text-slate-400 font-mono">
                  <span>Điểm: {typingScore}</span>
                  <span>Gõ nhanh không cần Enter • Tự động chuyển từ</span>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* QUICK LESSON PICKER MODAL (KHI BẤM CHỌN BÀI Ở ẢNH 1)                       */}
          {/* ========================================================================= */}
          {showLessonPicker && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
              <div className="relative w-full max-w-xl bg-white dark:bg-[#0c121d] rounded-2xl p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 text-slate-800 dark:text-white">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-xl font-bold font-jp text-[#1E3A8A] dark:text-white">
                    CHỌN BÀI HỌC ({selectedLevelGroup.level})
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
                  {selectedLevelGroup.lessons.map((l) => {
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
                  <div className="inline-block px-3.5 py-1 rounded-full bg-[#FEF3C7] text-[#92400E] text-xs font-bold tracking-wide">
                    {attemptedLessonNum ? `BÀI ${attemptedLessonNum} ĐANG KHÓA` : `KHÓA HỌC ${selectedLevelGroup.level} ĐANG KHÓA`}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold font-jp text-slate-900 dark:text-white">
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
                      <p className="font-bold text-slate-800 dark:text-white">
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
                      <p className="font-bold text-slate-800 dark:text-white">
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
                    href={`/courses/${COURSE_SLUG_MAP[selectedLevelGroup.level] || 'khoa-hoc-tieng-nhat-n5-nhap-mon-toan-dien'}?confirm=1`}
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

          {/* ========================================================================= */}
          {/* WORD DETAIL MODAL (KHI BẤM VÀO TỪ VỰNG TRONG DANH SÁCH)                    */}
          {/* ========================================================================= */}
          {selectedWordDetail && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
              <div className="relative w-full max-w-md bg-white dark:bg-[#0c121d] rounded-2xl p-6 sm:p-7 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 text-slate-800 dark:text-white">
                <button
                  type="button"
                  onClick={() => setSelectedWordDetail(null)}
                  className="absolute top-4 right-4 w-8 h-8 rounded-none bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="text-center space-y-2">
                  <div className="text-4xl sm:text-5xl font-bold font-jp text-[#1E293B] dark:text-white dark:drop-shadow-[0_0_20px_rgba(255,255,255,0.5)]">
                    {selectedWordDetail.word}
                  </div>
                  <div className="text-lg font-bold font-jp text-[#2563EB] dark:text-sky-400">
                    {selectedWordDetail.readingHiragana} ({selectedWordDetail.romaji})
                  </div>
                  <div className="inline-block px-3 py-1 rounded-none bg-blue-50 dark:bg-sky-950/50 text-blue-700 dark:text-sky-300 border border-transparent dark:border-sky-800/40 text-xs font-bold">
                    HÁN VIỆT: {selectedWordDetail.hanViet}
                  </div>
                  <div className="text-xl font-bold text-slate-800 dark:text-white pt-1">
                    {selectedWordDetail.meaningVi}
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-[#111827] p-4 rounded-xl border border-slate-100 dark:border-slate-800 space-y-1.5 text-xs text-left">
                  <div className="font-bold text-slate-700 dark:text-slate-300">Ví dụ câu:</div>
                  <div className="text-blue-900 dark:text-sky-300 font-jp font-bold text-sm">{selectedWordDetail.exampleJp}</div>
                  <div className="text-slate-500 dark:text-slate-300">{selectedWordDetail.exampleVi}</div>
                </div>

                <button
                  type="button"
                  onClick={() => speakJapanese(selectedWordDetail.word || selectedWordDetail.readingHiragana)}
                  className="w-full py-3 rounded-none bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer shadow-md"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Phát âm tiếng Nhật</span>
                </button>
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
