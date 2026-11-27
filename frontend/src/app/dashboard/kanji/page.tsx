"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  PenTool,
  BookOpen,
  Sparkles,
  HelpCircle,
  CheckCircle2,
  XCircle,
  Volume2,
  Layers,
  Eraser,
  PenLine,
} from "lucide-react";
import { fetchApi } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import {
  PageHeader,
  SearchInput,
  ProgressBar,
  EmptyState,
  KanjiCardSkeleton,
  JLPTBadge,
} from "@/components/ui";

export interface KanjiItem {
  id: string;
  character: string;
  hanViet: string;
  onyomi: string;
  kunyomi: string;
  meaningVi: string;
  strokeCount: number;
  radical?: string;
  mnemonic?: string;
  level?: string;
  examplesJson?: {
    word: string;
    reading: string;
    meaning: string;
  }[];
}

const FALLBACK_KANJI: Record<string, KanjiItem[]> = {
  N5: [
    {
      id: "k-n5-1",
      character: "日",
      hanViet: "NHẬT",
      onyomi: "ニチ, ジツ",
      kunyomi: "ひ, -び, -か",
      meaningVi: "Mặt trời, ngày, Nhật Bản",
      strokeCount: 4,
      radical: "日 (Nhật)",
      mnemonic: "Hình vẽ mặt trời tròn trịa với tia sáng ở giữa, sau này vuông vắn lại thành chữ 日.",
      examplesJson: [
        { word: "日本", reading: "にほん", meaning: "Nước Nhật" },
        { word: "日曜日", reading: "にちようび", meaning: "Chủ nhật" },
        { word: "毎日", reading: "まいにち", meaning: "Mỗi ngày" },
      ],
    },
    {
      id: "k-n5-2",
      character: "本",
      hanViet: "BẢN / BỔN",
      onyomi: "ホン",
      kunyomi: "もと",
      meaningVi: "Sách, gốc rễ, nguồn gốc",
      strokeCount: 5,
      radical: "木 (Mộc)",
      mnemonic: "Chữ Mộc (木 - cây) được gạch một nét ngang ở gốc rễ để chỉ 'cội nguồn, gốc rễ'.",
      examplesJson: [
        { word: "本", reading: "ほん", meaning: "Quyển sách" },
        { word: "山本", reading: "やまもと", meaning: "Họ Yamamoto" },
        { word: "本人", reading: "ほんにん", meaning: "Bản thân người đó" },
      ],
    },
    {
      id: "k-n5-3",
      character: "人",
      hanViet: "NHÂN",
      onyomi: "ジン, ニン",
      kunyomi: "ひと",
      meaningVi: "Người, con người",
      strokeCount: 2,
      radical: "人 (Nhân)",
      mnemonic: "Hình ảnh người đứng hai chân vững chãi bước đi nghiêng về phía trước.",
      examplesJson: [
        { word: "日本人", reading: "にほんじん", meaning: "Người Nhật" },
        { word: "三人", reading: "さんにん", meaning: "3 người" },
        { word: "大人", reading: "おとな", meaning: "Người lớn" },
      ],
    },
    {
      id: "k-n5-4",
      character: "学",
      hanViet: "HỌC",
      onyomi: "ガク",
      kunyomi: "まな・ぶ",
      meaningVi: "Học tập, trường học, tri thức",
      strokeCount: 8,
      radical: "子 (Tử)",
      mnemonic: "Đứa trẻ (子) dưới mái nhà học tập kiến thức từ người thầy.",
      examplesJson: [
        { word: "学生", reading: "がくせい", meaning: "Học sinh, sinh viên" },
        { word: "大学", reading: "だいがく", meaning: "Đại học" },
        { word: "学校", reading: "がっこう", meaning: "Trường học" },
      ],
    },
    {
      id: "k-n5-5",
      character: "生",
      hanViet: "SINH",
      onyomi: "セイ, ショウ",
      kunyomi: "い・きる, う・まれる, なま",
      meaningVi: "Sinh sống, sinh ra, tươi sống",
      strokeCount: 5,
      radical: "生 (Sinh)",
      mnemonic: "Mầm cây non vừa nhú lên khỏi mặt đất tràn đầy sức sống non trẻ.",
      examplesJson: [
        { word: "先生", reading: "せんせい", meaning: "Thầy cô giáo" },
        { word: "誕生日", reading: "たんじょうび", meaning: "Ngày sinh nhật" },
        { word: "生きる", reading: "いきる", meaning: "Sống" },
      ],
    },
    {
      id: "k-n5-6",
      character: "先",
      hanViet: "TIÊN",
      onyomi: "セン",
      kunyomi: "さき",
      meaningVi: "Trước, đi trước, dẫn đầu",
      strokeCount: 6,
      radical: "儿 (Nhân đi)",
      mnemonic: "Người đi trước dẫn đường cho những người bước theo sau.",
      examplesJson: [
        { word: "先生", reading: "せんせい", meaning: "Giáo viên, tiên sinh" },
        { word: "先週", reading: "せんしゅう", meaning: "Tuần trước" },
        { word: "お先に", reading: "おさきに", meaning: "Xin phép đi trước" },
      ],
    },
  ],
  N4: [
    {
      id: "k-n4-1",
      character: "会",
      hanViet: "HỘI",
      onyomi: "カイ, エ",
      kunyomi: "あ・う",
      meaningVi: "Gặp gỡ, tụ họp, hội thảo",
      strokeCount: 6,
      radical: "人 (Nhân)",
      mnemonic: "Nhiều người tập trung dưới một mái che để hội họp trò chuyện.",
      examplesJson: [
        { word: "会社", reading: "かいしゃ", meaning: "Công ty" },
        { word: "会話", reading: "かいわ", meaning: "Hội thoại" },
        { word: "会う", reading: "あう", meaning: "Gặp gỡ" },
      ],
    },
    {
      id: "k-n4-2",
      character: "社",
      hanViet: "XÃ",
      onyomi: "シャ",
      kunyomi: "やしろ",
      meaningVi: "Đền thờ thần, xã hội, công ty",
      strokeCount: 7,
      radical: "示 (Kỳ)",
      mnemonic: "Bàn thờ thổ thần cúng tế cho cả cộng đồng xã hội.",
      examplesJson: [
        { word: "社員", reading: "しゃいん", meaning: "Nhân viên công ty" },
        { word: "社会", reading: "しゃかい", meaning: "Xã hội" },
        { word: "神社", reading: "じんじゃ", meaning: "Đền Thần đạo Shinto" },
      ],
    },
  ],
  N3: [
    {
      id: "k-n3-1",
      character: "政",
      hanViet: "CHÍNH",
      onyomi: "セイ, ショウ",
      kunyomi: "まつりごと",
      meaningVi: "Chính trị, phép tắc nhà nước",
      strokeCount: 9,
      radical: "攴 (Phác)",
      mnemonic: "Dùng roi phép tắc uốn nắn hành vi cho đúng đắn công chính.",
      examplesJson: [
        { word: "政治", reading: "せいじ", meaning: "Chính trị" },
        { word: "政府", reading: "せいふ", meaning: "Chính phủ" },
        { word: "政策", reading: "せいさく", meaning: "Chính sách" },
      ],
    },
  ],
  N2: [
    {
      id: "k-n2-1",
      character: "際",
      hanViet: "TẾ",
      onyomi: "サイ",
      kunyomi: "きわ",
      meaningVi: "Dịp, ranh giới, quốc tế",
      strokeCount: 14,
      radical: "阜 (Phụ)",
      mnemonic: "Bờ thành tế lễ giao lưu giữa hai vùng biên giới.",
      examplesJson: [
        { word: "国際", reading: "こくさい", meaning: "Quốc tế" },
        { word: "実際", reading: "じっさい", meaning: "Thực tế" },
        { word: "交際", reading: "こうさい", meaning: "Giao tiếp, hẹn hò" },
      ],
    },
  ],
};

type ViewTab = "list" | "flashcard" | "quiz" | "canvas";

export default function KanjiPage() {
  const { user } = useAuth();
  const currentLevel = (user?.profile?.targetLevel || "N5") as "N5" | "N4" | "N3" | "N2";
  const [level, setLevel] = useState<"N5" | "N4" | "N3" | "N2">(currentLevel);
  const [activeTab, setActiveTab] = useState<ViewTab>("list");
  const [search, setSearch] = useState("");
  const [kanjiList, setKanjiList] = useState<KanjiItem[]>([]);
  const [selectedKanji, setSelectedKanji] = useState<KanjiItem | null>(null);
  const [loading, setLoading] = useState(false);

  // Flashcard state
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);

  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  // Canvas drawing state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // Load Kanji from Backend API with fallback
  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const res = await fetchApi<KanjiItem[]>(`/learning/kanji?level=${level}`);
        if (res && Array.isArray(res) && res.length > 0) {
          setKanjiList(res);
          setSelectedKanji(res[0]);
        } else {
          const fallback = FALLBACK_KANJI[level] || FALLBACK_KANJI.N5;
          setKanjiList(fallback);
          setSelectedKanji(fallback[0]);
        }
      } catch {
        const fallback = FALLBACK_KANJI[level] || FALLBACK_KANJI.N5;
        setKanjiList(fallback);
        setSelectedKanji(fallback[0]);
      } finally {
        setLoading(false);
        setCardIndex(0);
        setCardFlipped(false);
        setQuizIndex(0);
        setSelectedOption(null);
        setQuizScore(0);
        setQuizFinished(false);
      }
    }
    loadData();
  }, [level]);

  // Canvas Drawing logic
  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  useEffect(() => {
    if (activeTab === "canvas" && canvasRef.current) {
      clearCanvas();
    }
  }, [activeTab, selectedKanji]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = "touches" in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = "touches" in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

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

    ctx.strokeStyle = "#34383D";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const playSpeech = (text: string) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "ja-JP";
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Filtered list
  const filtered = kanjiList.filter((k) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      k.character.includes(q) ||
      k.hanViet.toLowerCase().includes(q) ||
      k.onyomi.toLowerCase().includes(q) ||
      k.kunyomi.toLowerCase().includes(q) ||
      k.meaningVi.toLowerCase().includes(q)
    );
  });

  // Quiz helper
  const currentQuizKanji = kanjiList[quizIndex] || kanjiList[0];

  const currentOptions = useMemo(() => {
    if (!currentQuizKanji) return [];
    const correct = `${currentQuizKanji.hanViet} (${currentQuizKanji.meaningVi})`;
    const others = kanjiList
      .filter((k) => k.id !== currentQuizKanji.id)
      .map((k) => `${k.hanViet} (${k.meaningVi})`)
      .slice(0, 3);
    const set = [correct, ...others];
    // Pure deterministic shuffle using character code so it is pure and idempotent
    const seed = currentQuizKanji.character.charCodeAt(0) || 7;
    return set
      .map((opt, i) => ({ opt, rank: (seed * (i + 1) * 31) % 17 }))
      .sort((a, b) => a.rank - b.rank)
      .map((item) => item.opt);
  }, [currentQuizKanji, kanjiList]);

  const handleSelectQuizOption = (opt: string) => {
    if (selectedOption !== null || !currentQuizKanji) return;
    setSelectedOption(opt);
    const isCorrect = opt.startsWith(currentQuizKanji.hanViet);
    if (isCorrect) setQuizScore((s) => s + 1);
  };

  const nextQuizQuestion = () => {
    if (quizIndex + 1 < kanjiList.length) {
      setQuizIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      setQuizFinished(true);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* PAGE HEADER */}
      <PageHeader
        tag="HÁN TỰ JLPT"
        role="STUDENT"
        title="Tra cứu & Học Kanji JLPT"
        subtitle="Giải mã từng nét chữ, âm Hán Việt, câu chuyện tượng hình và luyện viết nét chuẩn"
        breadcrumbs={[
          { label: "Bàn học", href: "/dashboard" },
          { label: "Hán tự JLPT" },
        ]}
        actions={
          <div className="flex items-center gap-1.5 bg-[#FCFAF6] p-1.5 rounded-2xl border border-[#EADBCA] shadow-2xs">
            <span className="text-[11px] font-bold text-[#725B30] uppercase px-2">Cấp độ:</span>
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
        }
      />

      {/* MODE TABS */}
      <div className="flex items-center gap-2 border-b border-[#EADBCA] pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab("list")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            activeTab === "list"
              ? "bg-[#B99B62] text-white shadow-2xs"
              : "bg-white text-[#666C73] hover:bg-[#F6F2E9] border border-[#EADBCA]"
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Danh sách & Tra cứu</span>
          <span className="text-[10px] bg-black/10 px-1.5 py-0.5 rounded-full">
            {filtered.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("flashcard")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            activeTab === "flashcard"
              ? "bg-[#B99B62] text-white shadow-2xs"
              : "bg-white text-[#666C73] hover:bg-[#F6F2E9] border border-[#EADBCA]"
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Flashcard Kanji</span>
        </button>

        <button
          onClick={() => setActiveTab("quiz")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            activeTab === "quiz"
              ? "bg-[#B99B62] text-white shadow-2xs"
              : "bg-white text-[#666C73] hover:bg-[#F6F2E9] border border-[#EADBCA]"
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>Trắc nghiệm nhận diện</span>
        </button>

        <button
          onClick={() => setActiveTab("canvas")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            activeTab === "canvas"
              ? "bg-[#B99B62] text-white shadow-2xs"
              : "bg-white text-[#666C73] hover:bg-[#F6F2E9] border border-[#EADBCA]"
          }`}
        >
          <PenLine className="w-4 h-4" />
          <span>Luyện viết nét</span>
        </button>
      </div>

      {/* TAB 1: LIST & DETAIL VIEW */}
      {activeTab === "list" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT: SEARCH & GRID */}
          <div className="lg:col-span-5 space-y-4">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Tìm chữ Hán, Hán Việt, âm đọc hoặc nghĩa..."
            />

            {loading ? (
              <div className="grid grid-cols-2 gap-3">
                <KanjiCardSkeleton />
                <KanjiCardSkeleton />
              </div>
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={<BookOpen className="w-7 h-7" />}
                title="Không tìm thấy chữ Hán nào"
                description="Thử tìm kiếm với từ khóa khác hoặc chuyển sang cấp độ JLPT khác."
                action={
                  <button
                    onClick={() => setSearch("")}
                    className="px-4 py-2 rounded-xl bg-[#B99B62] text-white text-xs font-bold hover:bg-[#A5874E] cursor-pointer shadow-2xs transition-all"
                  >
                    Xóa tìm kiếm
                  </button>
                }
              />
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 max-h-[580px] overflow-y-auto p-1">
                {filtered.map((item) => {
                  const isSelected = selectedKanji?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setSelectedKanji(item)}
                      className={`p-3 rounded-2xl border transition-all text-center flex flex-col items-center justify-center cursor-pointer ${
                        isSelected
                          ? "bg-[#B99B62] text-white border-[#A5874E] shadow-sm scale-102"
                          : "bg-white text-[#34383D] border-[#EADBCA] hover:border-[#B99B62] hover:bg-[#FCFAF6]"
                      }`}
                    >
                      <span className="font-jp text-3xl font-bold japanese-char select-none">{item.character}</span>
                      <span
                        className={`text-xs font-bold mt-1 tracking-wider ${
                          isSelected ? "text-white/90" : "text-[#725B30]"
                        }`}
                      >
                        {item.hanViet}
                      </span>
                      <span
                        className={`text-[10px] truncate max-w-full ${
                          isSelected ? "text-white/80" : "text-[#666C73]"
                        }`}
                      >
                        {item.strokeCount} nét
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT: KANJI DEEP INSPECTION CARD */}
          <div className="lg:col-span-7">
            {selectedKanji ? (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EADBCA] shadow-2xs space-y-6 sticky top-6">
                {/* Character Big Box & Basic Info */}
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pb-6 border-b border-[#EADBCA]">
                  <div className="w-28 h-28 rounded-3xl bg-[#FCFAF6] border-2 border-[#D8C7A8] flex flex-col items-center justify-center relative shadow-inner shrink-0 group">
                    <span className="font-jp text-6xl font-black text-[#34383D] japanese-char select-none">
                      {selectedKanji.character}
                    </span>
                    <button
                      onClick={() => playSpeech(selectedKanji.character)}
                      className="absolute bottom-1.5 right-1.5 p-1.5 rounded-xl bg-white border border-[#EADBCA] text-[#725B30] hover:bg-[#B99B62] hover:text-white transition-all cursor-pointer shadow-2xs"
                      title="Phát âm"
                      aria-label={`Phát âm chữ ${selectedKanji.character}`}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex-1 text-center sm:text-left space-y-2">
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                      <span className="px-3 py-1 bg-[#F6F2E9] text-[#725B30] text-sm font-extrabold rounded-xl border border-[#D8C7A8]">
                        {selectedKanji.hanViet}
                      </span>
                      <span className="px-2.5 py-1 bg-[#FCFAF6] text-[#666C73] text-xs font-semibold rounded-xl border border-[#EADBCA]">
                        {selectedKanji.strokeCount} Nét
                      </span>
                      {selectedKanji.radical && (
                        <span className="px-2.5 py-1 bg-[#FCFAF6] text-[#666C73] text-xs font-semibold rounded-xl border border-[#EADBCA]">
                          Bộ: {selectedKanji.radical}
                        </span>
                      )}
                      <JLPTBadge level={level} size="sm" />
                    </div>
                    <div className="text-base sm:text-lg font-bold text-[#34383D]">
                      {selectedKanji.meaningVi}
                    </div>
                  </div>
                </div>

                {/* Readings: On and Kun */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-[#FCFAF6] border border-[#EADBCA] space-y-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#B99B62] block">
                      Âm On (Onyomi - Âm Hán)
                    </span>
                    <div className="font-jp text-base font-bold text-[#34383D] japanese-char">
                      {selectedKanji.onyomi || "—"}
                    </div>
                    <p className="text-[11px] text-[#666C73]">
                      Thường dùng khi ghép với các chữ Hán khác
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#FCFAF6] border border-[#EADBCA] space-y-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#725B30] block">
                      Âm Kun (Kunyomi - Âm Nhật thuần)
                    </span>
                    <div className="font-jp text-base font-bold text-[#34383D] japanese-char">
                      {selectedKanji.kunyomi || "—"}
                    </div>
                    <p className="text-[11px] text-[#666C73]">
                      Thường dùng khi đứng một mình hoặc kèm okurigana
                    </p>
                  </div>
                </div>

                {/* Mnemonic / Story */}
                {selectedKanji.mnemonic && (
                  <div className="p-4 rounded-2xl bg-[#F6F2E9] border border-[#D8C7A8] space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#725B30]">
                      <Sparkles className="w-4 h-4 text-[#B99B62]" />
                      <span>Câu chuyện tượng hình gợi nhớ (Mnemonic)</span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#34383D] leading-relaxed">
                      {selectedKanji.mnemonic}
                    </p>
                  </div>
                )}

                {/* Compound Words */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#725B30] flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-[#B99B62]" />
                    <span>Từ ghép &amp; Ví dụ thực tế:</span>
                  </h3>

                  <div className="space-y-2">
                    {selectedKanji.examplesJson && selectedKanji.examplesJson.length > 0 ? (
                      selectedKanji.examplesJson.map((ex, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-3 rounded-xl bg-[#FCFAF6] border border-[#EADBCA] hover:border-[#B99B62] transition-all"
                        >
                          <div className="flex items-center gap-3">
                            <span className="font-jp text-base font-bold text-[#34383D] japanese-char">
                              {ex.word}
                            </span>
                            <span className="text-xs text-[#725B30] font-medium">
                              【{ex.reading}】
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs sm:text-sm text-[#34383D] font-medium">
                              {ex.meaning}
                            </span>
                            <button
                              onClick={() => playSpeech(ex.word)}
                              className="p-1 rounded-lg text-[#666C73] hover:text-[#B99B62] hover:bg-white cursor-pointer"
                              aria-label={`Nghe từ ${ex.word}`}
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-[#666C73] italic">
                        Chưa có từ ghép cho chữ Hán này.
                      </p>
                    )}
                  </div>
                </div>

                {/* Action button: Try writing */}
                <button
                  onClick={() => setActiveTab("canvas")}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#FCFAF6] hover:bg-[#F6F2E9] border border-[#D8C7A8] text-xs font-bold text-[#725B30] flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <PenLine className="w-4 h-4 text-[#B99B62]" />
                  <span>Tập vẽ chữ &ldquo;{selectedKanji.character}&rdquo; ngay trên bảng vẽ</span>
                </button>
              </div>
            ) : (
              <div className="bg-white rounded-3xl p-12 text-center border border-[#EADBCA] text-[#666C73]">
                Chọn một chữ Hán từ danh sách bên trái để xem chi tiết
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: FLASHCARD KANJI */}
      {activeTab === "flashcard" && kanjiList.length > 0 && (
        <div className="max-w-xl mx-auto space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[#666C73] font-bold">
              <span>
                Thẻ {cardIndex + 1} / {kanjiList.length}
              </span>
              <span className="bg-[#FCFAF6] px-3 py-1 rounded-full border border-[#EADBCA]">
                Cấp độ: {level}
              </span>
            </div>
            <ProgressBar value={cardIndex + 1} max={kanjiList.length} size="sm" />
          </div>

          {/* 3D Flip Card */}
          <div
            onClick={() => setCardFlipped(!cardFlipped)}
            className="w-full min-h-[320px] bg-white rounded-3xl border-2 border-[#D8C7A8] p-8 flex flex-col items-center justify-center text-center cursor-pointer shadow-md hover:border-[#B99B62] transition-all relative select-none"
          >
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#B99B62] absolute top-4 left-6">
              {cardFlipped ? "Mặt sau: Giải nghĩa & Âm đọc" : "Mặt trước: Chữ Hán"}
            </div>

            {!cardFlipped ? (
              <div className="space-y-4">
                <span className="font-jp text-8xl font-black text-[#34383D] japanese-char select-none">
                  {kanjiList[cardIndex]?.character}
                </span>
                <p className="text-xs text-[#666C73] flex items-center justify-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#B99B62]" />
                  Bấm vào thẻ để lật xem Hán Việt và nghĩa
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-w-sm">
                <div className="text-2xl font-black text-[#B99B62]">
                  {kanjiList[cardIndex]?.hanViet}
                </div>
                <div className="text-base font-bold text-[#34383D]">
                  {kanjiList[cardIndex]?.meaningVi}
                </div>
                <div className="pt-2 text-xs text-[#666C73] space-y-1">
                  <div>
                    <span className="font-bold text-[#725B30]">On:</span>{" "}
                    {kanjiList[cardIndex]?.onyomi}
                  </div>
                  <div>
                    <span className="font-bold text-[#725B30]">Kun:</span>{" "}
                    {kanjiList[cardIndex]?.kunyomi}
                  </div>
                  <div>
                    <span className="font-bold text-[#725B30]">Số nét:</span>{" "}
                    {kanjiList[cardIndex]?.strokeCount} nét
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Flashcard Controls */}
          <div className="flex items-center justify-between gap-4">
            <button
              onClick={() => {
                setCardIndex((i) => Math.max(0, i - 1));
                setCardFlipped(false);
              }}
              disabled={cardIndex === 0}
              className="px-4 py-2.5 rounded-xl border border-[#EADBCA] bg-white text-xs font-bold text-[#34383D] hover:bg-[#F6F2E9] disabled:opacity-40 cursor-pointer"
            >
              Thẻ trước
            </button>

            <button
              onClick={() => playSpeech(kanjiList[cardIndex]?.character || "")}
              className="p-2.5 rounded-xl border border-[#D8C7A8] bg-white text-[#B99B62] hover:bg-[#F6F2E9] cursor-pointer"
              title="Phát âm"
              aria-label="Phát âm chữ Hán hiện tại"
            >
              <Volume2 className="w-5 h-5" />
            </button>

            <button
              onClick={() => {
                setCardIndex((i) => Math.min(kanjiList.length - 1, i + 1));
                setCardFlipped(false);
              }}
              disabled={cardIndex >= kanjiList.length - 1}
              className="px-4 py-2.5 rounded-xl bg-[#B99B62] text-white text-xs font-bold hover:bg-[#A5874E] disabled:opacity-40 cursor-pointer shadow-2xs"
            >
              Thẻ kế tiếp
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: RECOGNITION QUIZ */}
      {activeTab === "quiz" && (
        <div className="max-w-xl mx-auto bg-white rounded-3xl p-6 sm:p-8 border border-[#EADBCA] shadow-2xs space-y-6">
          {!quizFinished ? (
            <>
              <div className="space-y-3 border-b border-[#EADBCA] pb-3">
                <div className="flex items-center justify-between text-xs text-[#666C73] font-bold">
                  <span>
                    Câu hỏi {quizIndex + 1} / {kanjiList.length}
                  </span>
                  <span className="text-[#B99B62] font-extrabold">Điểm: {quizScore}</span>
                </div>
                <ProgressBar value={quizIndex + 1} max={kanjiList.length} size="sm" />
              </div>

              {/* Big Kanji Question */}
              <div className="text-center py-6 space-y-2">
                <span className="font-jp text-7xl font-black text-[#34383D] japanese-char select-none block">
                  {currentQuizKanji?.character}
                </span>
                <span className="text-xs text-[#666C73]">
                  Chữ Hán này có âm Hán Việt và ý nghĩa nào dưới đây?
                </span>
              </div>

              {/* Options */}
              <div className="space-y-2.5">
                {currentOptions.map((opt, idx) => {
                  const isChosen = selectedOption === opt;
                  const isCorrect = opt.startsWith(currentQuizKanji?.hanViet || "");
                  let btnStyle = "bg-[#FCFAF6] text-[#34383D] border-[#EADBCA] hover:bg-[#F6F2E9]";

                  if (selectedOption !== null) {
                    if (isCorrect) {
                      btnStyle = "bg-[#EEF7F2] text-[#2E7D32] border-[#2E7D32] font-bold";
                    } else if (isChosen) {
                      btnStyle = "bg-[#FDF2F2] text-[#D32F2F] border-[#D32F2F]";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectQuizOption(opt)}
                      disabled={selectedOption !== null}
                      className={`w-full p-3.5 rounded-2xl border text-left text-xs sm:text-sm font-semibold transition-all flex items-center justify-between cursor-pointer ${btnStyle}`}
                    >
                      <span>{opt}</span>
                      {selectedOption !== null && isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" />
                      )}
                      {selectedOption !== null && isChosen && !isCorrect && (
                        <XCircle className="w-4 h-4 text-[#D32F2F]" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Next Question CTA */}
              {selectedOption !== null && (
                <button
                  onClick={nextQuizQuestion}
                  className="w-full py-3 px-4 rounded-xl bg-[#B99B62] text-white text-xs sm:text-sm font-bold hover:bg-[#A5874E] cursor-pointer shadow-2xs transition-all"
                >
                  {quizIndex + 1 < kanjiList.length ? "Câu tiếp theo" : "Xem kết quả"}
                </button>
              )}
            </>
          ) : (
            <div className="text-center py-8 space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#FCFAF6] border-2 border-[#B99B62] text-[#B99B62] mx-auto flex items-center justify-center font-bold text-2xl">
                {quizScore}/{kanjiList.length}
              </div>
              <h2 className="text-xl font-bold text-[#34383D]">
                Hoàn thành bài trắc nghiệm Kanji!
              </h2>
              <p className="text-xs sm:text-sm text-[#666C73]">
                Bạn đã đạt {Math.round((quizScore / (kanjiList.length || 1)) * 100)}% độ chính xác.
              </p>
              <button
                onClick={() => {
                  setQuizIndex(0);
                  setSelectedOption(null);
                  setQuizScore(0);
                  setQuizFinished(false);
                }}
                className="py-2.5 px-6 rounded-xl bg-[#B99B62] text-white text-xs font-bold hover:bg-[#A5874E] cursor-pointer shadow-2xs"
              >
                Luyện tập lại
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: CANVAS STROKE WRITING PRACTICE */}
      {activeTab === "canvas" && (
        <div className="max-w-2xl mx-auto bg-white rounded-3xl p-6 sm:p-8 border border-[#EADBCA] shadow-2xs space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#34383D]">
                Luyện viết nét chữ Hán: {selectedKanji?.character || "日"}
              </h2>
              <p className="text-xs text-[#666C73]">
                Hán Việt: <span className="font-bold text-[#B99B62]">{selectedKanji?.hanViet}</span>{" "}
                • {selectedKanji?.strokeCount} nét
              </p>
            </div>
            <button
              onClick={clearCanvas}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#EADBCA] bg-[#FCFAF6] text-xs font-bold text-[#725B30] hover:bg-[#F6F2E9] cursor-pointer"
            >
              <Eraser className="w-3.5 h-3.5 text-[#B99B62]" />
              Xóa bảng vẽ
            </button>
          </div>

          {/* Canvas Board with Grid & Watermark Ghost Outline */}
          <div className="relative w-full aspect-square max-w-[380px] mx-auto border-2 border-dashed border-[#D8C7A8] rounded-3xl bg-[#FCFAF6] overflow-hidden flex items-center justify-center">
            {/* Watermark character outline behind */}
            <span className="font-jp text-9xl font-black text-[#EADBCA]/70 select-none pointer-events-none absolute japanese-char">
              {selectedKanji?.character || "日"}
            </span>

            {/* Cross guideline lines */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="w-full h-1/2 border-b border-dashed border-[#D8C7A8]/50"></div>
              <div className="h-full w-1/2 border-r border-dashed border-[#D8C7A8]/50 absolute top-0 left-0"></div>
            </div>

            {/* Drawing Canvas */}
            <canvas
              ref={canvasRef}
              width={380}
              height={380}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
              className="absolute inset-0 w-full h-full cursor-crosshair touch-none"
            />
          </div>

          <div className="text-center text-xs text-[#666C73] space-y-1">
            <p>Dùng chuột hoặc ngón tay để vẽ đè lên hình mờ chữ Hán theo đúng thứ tự nét.</p>
            <p className="text-[11px] text-[#B99B62] font-semibold">
              Quy tắc viết: Từ trên xuống dưới • Từ trái qua phải • Ngang trước sổ sau • Vào nhà trước đóng cửa sau
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
