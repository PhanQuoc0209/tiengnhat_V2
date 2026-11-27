"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import {
  FileText,
  PenTool,
  GraduationCap,
  Eye,
  Headphones,
  BookOpen,
  Layers,
  Copy,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  X,
  Sparkles,
  Zap,
  Check,
  FolderPlus,
  ArrowRight,
  UploadCloud,
} from "lucide-react";
import { fetchApi } from "@/lib/api";

type ContentTab = "VOCABULARY" | "KANJI" | "GRAMMAR" | "READING" | "LISTENING";

interface TestSectionItem {
  id: string;
  level: "N5" | "N4" | "N3" | "N2" | "N1";
  title: string;
  subType: string;
  questionCount: number;
}

export default function ContentManagementPage() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams?.get("tab") as ContentTab) || "VOCABULARY";

  const [activeTab, setActiveTab] = useState<ContentTab>(initialTab);
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteModalItem, setDeleteModalItem] = useState<any | null>(null);

  // AI Prompt & Batch Import State (Matching Image 8 & 9)
  const [copiedPromptKey, setCopiedPromptKey] = useState<string | null>(null);
  const [aiInputText, setAiInputText] = useState("");
  const [isImporting, setIsImporting] = useState(false);

  // Single Question Generator State (Section 2)
  const [selectedExamSet, setSelectedExamSet] = useState("");
  const [selectedJlptType, setSelectedJlptType] = useState("Trắc nghiệm JLPT (Từ vựng / Ngữ pháp / Đọc hiểu)");
  const [customExamName, setCustomExamName] = useState("");

  // Exam Sections State (Section 3 - Matching Image 9)
  const [newSectionTitle, setNewSectionTitle] = useState("");
  const [newSectionLevel, setNewSectionLevel] = useState<"N5" | "N4" | "N3" | "N2" | "N1">("N3");
  const [testSections, setTestSections] = useState<TestSectionItem[]>([
    {
      id: "sec-1",
      level: "N5",
      title: "N5 • Từ vựng Bài 1–5: Chào hỏi, Thời gian & Địa điểm",
      subType: "Trắc nghiệm",
      questionCount: 5,
    },
    {
      id: "sec-2",
      level: "N3",
      title: "N3 • Đề chuẩn JLPT đủ dạng: Kanji, Ngữ pháp, Dấu sao ★, Đọc hiểu",
      subType: "Trắc nghiệm • Đọc hiểu • Đúng / Sai • Ghép cặp",
      questionCount: 5,
    },
    {
      id: "sec-3",
      level: "N5",
      title: "N5 • Minna Bài 1: Giới thiệu bản thân (50 câu)",
      subType: "Trắc nghiệm",
      questionCount: 50,
    },
    {
      id: "sec-4",
      level: "N5",
      title: "N5 • Minna Bài 2: Đồ vật & Sở hữu (50 câu)",
      subType: "Trắc nghiệm",
      questionCount: 50,
    },
    {
      id: "sec-5",
      level: "N5",
      title: "N5 • Minna Bài 3: Địa điểm & Mua sắm (50 câu)",
      subType: "Trắc nghiệm",
      questionCount: 50,
    },
    {
      id: "sec-6",
      level: "N5",
      title: "N5 • Minna Bài 4: Thời gian & Công việc (50 câu)",
      subType: "Trắc nghiệm",
      questionCount: 50,
    },
    {
      id: "sec-7",
      level: "N5",
      title: "N5 • Minna Bài 5: Đi lại & Ngày tháng (50 câu)",
      subType: "Trắc nghiệm",
      questionCount: 50,
    },
    {
      id: "sec-8",
      level: "N5",
      title: "N5 • Minna Bài 6: Ăn uống & Sinh hoạt (50 câu)",
      subType: "Trắc nghiệm",
      questionCount: 50,
    },
    {
      id: "sec-9",
      level: "N5",
      title: "N5 • Minna Bài 7: Cho & Nhận (50 câu)",
      subType: "Trắc nghiệm",
      questionCount: 50,
    },
    {
      id: "sec-10",
      level: "N5",
      title: "N5 • Minna Bài 8: Tính từ & Miêu tả (50 câu)",
      subType: "Trắc nghiệm",
      questionCount: 50,
    },
  ]);

  // Form State
  const [vocabForm, setVocabForm] = useState({
    word: "",
    readingHiragana: "",
    hanViet: "",
    meaningVi: "",
    exampleJp: "",
    exampleVi: "",
  });

  const [kanjiForm, setKanjiForm] = useState({
    character: "",
    hanViet: "",
    onyomi: "",
    kunyomi: "",
    strokeCount: 4,
    radical: "",
    mnemonicStory: "",
  });

  const [grammarForm, setGrammarForm] = useState({
    titlePattern: "",
    meaningVi: "",
    explanation: "",
    usageRules: "",
  });

  const showToast = (type: "success" | "error", msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  // Pre-trained Prompt Templates (Matching Image 8)
  const PROMPTS = {
    VOCAB_KANJI: `Bạn là một chuyên gia khảo thí tiếng Nhật JLPT. Hãy tạo 5 câu hỏi trắc nghiệm Chữ Hán & Từ vựng (文字・語彙) theo đúng định dạng sau:

LEVEL: N3
SKILL: Từ vựng
TITLE: N3 • Chữ Hán & Từ vựng Đợt 1
---
TYPE: Trắc nghiệm
Q: 彼（かれ）は**約束（やくそく）**の時間（じかん）に 遅れ（おくれ）た。
MEANING: Anh ấy đã đến trễ giờ hẹn.
A: Căn dặn
B: Hẹn ước
C: Kế hoạch
D: Lời hứa
KEY: B
EXPLANATION: 約束 (やくそく) nghĩa là hẹn ước, lời hứa.
---
(Tiếp tục thêm 4 câu tương tự với định dạng trên)`,

    GRAMMAR: `Bạn là chuyên gia khảo thí tiếng Nhật JLPT. Hãy tạo 5 câu hỏi trắc nghiệm Ngữ pháp & Dấu sao ★ (文法) theo đúng định dạng sau:

LEVEL: N3
SKILL: Ngữ pháp
TITLE: N3 • Ngữ pháp & Dấu sao Đợt 1
---
TYPE: Trắc nghiệm
Q: 忙しい___、旅行に行きました。
MEANING: Dù bận rộn nhưng tôi vẫn đi du lịch.
A: にもかかわらず
B: につれて
C: に反して
D: にかけて
KEY: A
EXPLANATION: Mẫu ngữ pháp にもかかわらず mang nghĩa "mặc dù... nhưng...".
---
(Tiếp tục thêm 4 câu tương tự với định dạng trên)`,

    READING: `Bạn là chuyên gia biên soạn đề thi tiếng Nhật JLPT. Hãy tạo 1 bài Đọc hiểu ngắn kèm 3 câu hỏi trắc nghiệm theo đúng định dạng sau:

LEVEL: N3
SKILL: Đọc hiểu
TITLE: N3 • Đọc hiểu Đoạn văn ngắn Đợt 1
---
PASSAGE: 日本の生活で驚いたことは、時間の正確さです。電車もバスもほとんど遅れません。
MEANING: Điều làm tôi ngạc nhiên nhất trong cuộc sống ở Nhật là tính chính xác về thời gian. Cả tàu điện lẫn xe buýt hầu như không bao giờ trễ.
---
TYPE: Trắc nghiệm
Q: Tác giả ngạc nhiên nhất về điều gì khi đến Nhật?
A: Đồ ăn ngon
B: Thời gian cực kỳ chính xác
C: Đường sá rộng rãi
D: Thời tiết mát mẻ
KEY: B
EXPLANATION: Trong bài viết nêu rõ: 時間の正確さです.`,

    PAIRING: `Bạn là chuyên gia giảng dạy tiếng Nhật. Hãy tạo 5 câu hỏi dạng Đúng/Sai, Điền từ và Ghép cặp Từ - Nghĩa theo định dạng:

LEVEL: N4
SKILL: Ghép cặp & Phản xạ
TITLE: N4 • Ôn tập phản xạ nhanh Đợt 1
---
TYPE: Ghép cặp
Q: Ghép từ vựng với nghĩa tiếng Việt tương ứng:
PAIR 1: 案内する - Hướng dẫn
PAIR 2: 相談する - Thảo luận
PAIR 3: 遠慮する - Ngại ngùng, khách khí
PAIR 4: 連絡する - Liên lạc
KEY: ALL
EXPLANATION: Các động từ nhóm 3 thông dụng cấp độ N4.`,

    LISTENING: `Bạn là chuyên gia biên soạn đề thi Choukai JLPT. Hãy tạo 1 đoạn hội thoại nghe hiểu kèm câu hỏi trắc nghiệm theo định dạng:

LEVEL: N3
SKILL: Nghe hiểu
TITLE: N3 • Hội thoại tại công ty
---
TRANSCRIPT:
男の人：山田さん、明日の会議の資料はもうできましたか。
女の人：はい、印刷も終わって机の上に置いてあります。
MEANING: Người nam hỏi người nữ tài liệu cuộc họp ngày mai đã chuẩn bị xong chưa.
---
TYPE: Trắc nghiệm
Q: Tài liệu cuộc họp hiện đang ở đâu?
A: Trên bàn làm việc
B: Trong máy in
C: Chưa in xong
D: Đã gửi qua email
KEY: A
EXPLANATION: Người nữ trả lời: 机の上に置いてあります (Đã để trên bàn làm việc).`,
  };

  const handleCopyPrompt = (key: keyof typeof PROMPTS, title: string) => {
    try {
      navigator.clipboard.writeText(PROMPTS[key]);
      setCopiedPromptKey(key);
      showToast("success", `Đã copy Prompt [${title}]! Hãy dán vào AI để tạo nội dung.`);
      setTimeout(() => setCopiedPromptKey(null), 3000);
    } catch {
      showToast("error", "Không thể truy cập clipboard.");
    }
  };

  const handleBatchImport = () => {
    if (!aiInputText.trim()) {
      showToast("error", "Vui lòng dán đoạn text phản hồi từ AI vào ô trước khi nạp.");
      return;
    }

    setIsImporting(true);

    try {
      // 1. Check if user pasted JSON
      let parsedCount = 0;
      if (aiInputText.trim().startsWith("[") || aiInputText.trim().startsWith("{")) {
        try {
          const parsed = JSON.parse(aiInputText.trim());
          const arr = Array.isArray(parsed) ? parsed : [parsed];
          parsedCount = arr.length;
          setItems((prev) => [...arr.map((item, idx) => ({ id: `imported-json-${Date.now()}-${idx}`, ...item })), ...prev]);
        } catch {
          // fallback to text parsing
        }
      }

      // 2. Parse Structured Text (LEVEL / Q: ... / A: B: C: D: KEY:)
      if (parsedCount === 0) {
        const blocks = aiInputText.split(/---|\n\n(?=TYPE:|Q:)/i).filter((b) => b.trim().length > 0);
        const newItems: any[] = [];

        blocks.forEach((block, idx) => {
          const qMatch = block.match(/Q:\s*(.+)/i);
          const meaningMatch = block.match(/MEANING:\s*(.+)/i);
          const keyMatch = block.match(/KEY:\s*([A-D]|ALL)/i);
          const expMatch = block.match(/EXPLANATION:\s*(.+)/i);

          if (qMatch) {
            newItems.push({
              id: `imported-q-${Date.now()}-${idx}`,
              word: qMatch[1].trim().replace(/\*\*/g, ""),
              readingHiragana: qMatch[1].match(/（([^）]+)）/)?.[1] || "—",
              hanViet: keyMatch ? `ĐÁP ÁN: ${keyMatch[1]}` : "JLPT",
              meaningVi: meaningMatch ? meaningMatch[1].trim() : qMatch[1].trim(),
              exampleJp: expMatch ? expMatch[1].trim() : block.trim().slice(0, 100),
              exampleVi: "Đã nạp tự động qua Prompt AI",
              character: qMatch[1].replace(/[^\u4e00-\u9faf]/g, "").slice(0, 2) || "語",
              titlePattern: qMatch[1].slice(0, 40),
            });
          }
        });

        if (newItems.length > 0) {
          parsedCount = newItems.length;
          setItems((prev) => [...newItems, ...prev]);
        } else {
          // Line by line vocab fallback (Từ | Đọc | Nghĩa)
          const lines = aiInputText.split("\n").filter((l) => l.trim().length > 0);
          const fallbackItems = lines.map((line, idx) => {
            const parts = line.split(/[|,\t]/);
            return {
              id: `imported-line-${Date.now()}-${idx}`,
              word: parts[0]?.trim() || line.trim(),
              readingHiragana: parts[1]?.trim() || "—",
              hanViet: "TỰ ĐỘNG",
              meaningVi: parts[2]?.trim() || "Nội dung tạo từ AI",
              exampleJp: line.trim(),
              exampleVi: "Nạp qua Prompt AI",
              character: parts[0]?.trim().slice(0, 1) || "字",
              titlePattern: parts[0]?.trim() || "Mẫu câu",
            };
          });
          parsedCount = fallbackItems.length;
          setItems((prev) => [...fallbackItems, ...prev]);
        }
      }

      // 3. Add to test sections list (Matching Image 9)
      const detectedLevelMatch = aiInputText.match(/LEVEL:\s*(N[1-5])/i);
      const levelCode = (detectedLevelMatch ? detectedLevelMatch[1].toUpperCase() : "N3") as "N5" | "N4" | "N3" | "N2" | "N1";
      const titleMatch = aiInputText.match(/TITLE:\s*(.+)/i);
      const titleStr = titleMatch ? titleMatch[1].trim() : `${levelCode} • Phần bài học nạp bằng Prompt AI (${parsedCount} câu)`;

      setTestSections((prev) => [
        {
          id: `sec-new-${Date.now()}`,
          level: levelCode,
          title: titleStr,
          subType: "Trắc nghiệm • Prompt AI",
          questionCount: parsedCount,
        },
        ...prev,
      ]);

      showToast("success", `⚡ Đã nạp thành công ${parsedCount} mục vào bài học & kho lưu trữ!`);
      setAiInputText("");
    } catch (e: any) {
      showToast("error", "Lỗi khi xử lý dữ liệu: " + (e?.message || "Định dạng không hợp lệ"));
    } finally {
      setIsImporting(false);
    }
  };

  const handleAddSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSectionTitle.trim()) {
      showToast("error", "Vui lòng nhập tên phần đề.");
      return;
    }
    setTestSections((prev) => [
      {
        id: `sec-${Date.now()}`,
        level: newSectionLevel,
        title: newSectionTitle.trim(),
        subType: "Trắc nghiệm • Đề thi mới",
        questionCount: 0,
      },
      ...prev,
    ]);
    showToast("success", `Đã thêm phần đề: ${newSectionTitle}`);
    setNewSectionTitle("");
  };

  const handleDeleteSection = (id: string) => {
    setTestSections((prev) => prev.filter((s) => s.id !== id));
    showToast("success", "Đã xóa phần đề.");
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const endpoint =
        activeTab === "VOCABULARY"
          ? "/admin/vocabulary?limit=15"
          : activeTab === "KANJI"
          ? "/admin/kanji"
          : activeTab === "GRAMMAR"
          ? "/admin/grammar"
          : activeTab === "READING"
          ? "/admin/reading"
          : "/admin/listening";

      const res = await fetchApi<any>(endpoint);
      if (res && (Array.isArray(res) || res.data)) {
        setItems(Array.isArray(res) ? res : res.data);
      } else {
        fallbackData();
      }
    } catch {
      fallbackData();
    } finally {
      setLoading(false);
    }
  };

  const fallbackData = () => {
    if (activeTab === "VOCABULARY") {
      setItems([
        {
          id: "v-1",
          word: "私",
          readingHiragana: "わたし",
          hanViet: "TƯ",
          meaningVi: "Tôi, bản thân tôi",
          exampleJp: "私は日本語を勉強しています。",
          exampleVi: "Tôi đang học tiếng Nhật.",
        },
        {
          id: "v-2",
          word: "学生",
          readingHiragana: "がくせい",
          hanViet: "HỌC SINH",
          meaningVi: "Học sinh, sinh viên",
          exampleJp: "彼は大学の学生です。",
          exampleVi: "Anh ấy là sinh viên đại học.",
        },
        {
          id: "v-3",
          word: "約束",
          readingHiragana: "やくそく",
          hanViet: "ƯỚC THÚC",
          meaningVi: "Lời hứa, hẹn ước",
          exampleJp: "友達と約束があります。",
          exampleVi: "Tôi có hẹn với bạn bè.",
        },
      ]);
    } else if (activeTab === "KANJI") {
      setItems([
        {
          id: "k-1",
          character: "日",
          hanViet: "NHẬT",
          onyomi: "ニチ, ジツ",
          kunyomi: "ひ, -び",
          strokeCount: 4,
          radical: "日",
          mnemonicStory: "Mặt trời tròn sau đó vuông vắn lại.",
        },
        {
          id: "k-2",
          character: "本",
          hanViet: "BẢN",
          onyomi: "ホン",
          kunyomi: "もと",
          strokeCount: 5,
          radical: "木",
          mnemonicStory: "Gốc rễ của cây.",
        },
      ]);
    } else if (activeTab === "GRAMMAR") {
      setItems([
        {
          id: "g-1",
          titlePattern: "～は～です",
          meaningVi: "Khẳng định: N1 là N2",
          explanation: "Trợ từ は biểu thị chủ đề câu khẳng định lịch sự.",
        },
        {
          id: "g-2",
          titlePattern: "V-て + から",
          meaningVi: "Sau khi làm V1 thì làm V2",
          explanation: "Trình tự thời gian hai hành động liên tiếp.",
        },
      ]);
    } else if (activeTab === "READING") {
      setItems([
        {
          id: "r-1",
          title: "私の新しい部屋 (Căn phòng mới của tôi)",
          contentJp: "わたしの新しい部屋は広くて、とても明るいです...",
        },
      ]);
    } else {
      setItems([
        {
          id: "l-1",
          title: "Hỏi đường tại ga tàu Shinjuku",
          audioUrl: "https://example.com/audio1.mp3",
          transcriptJp: "男の人：すみません、この電車は新宿へ行きますか...",
        },
      ]);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const handleSaveVocab = (e: React.FormEvent) => {
    e.preventDefault();
    const newItem = { id: `v-new-${Date.now()}`, ...vocabForm };
    setItems((prev) => [newItem, ...prev]);
    showToast("success", `Đã lưu từ vựng: ${vocabForm.word}`);
    setIsModalOpen(false);
    setVocabForm({
      word: "",
      readingHiragana: "",
      hanViet: "",
      meaningVi: "",
      exampleJp: "",
      exampleVi: "",
    });
  };

  const handleSaveKanji = (e: React.FormEvent) => {
    e.preventDefault();
    const newItem = { id: `k-new-${Date.now()}`, ...kanjiForm };
    setItems((prev) => [newItem, ...prev]);
    showToast("success", `Đã lưu chữ Hán: ${kanjiForm.character}`);
    setIsModalOpen(false);
  };

  const handleSaveGrammar = (e: React.FormEvent) => {
    e.preventDefault();
    const newItem = { id: `g-new-${Date.now()}`, ...grammarForm };
    setItems((prev) => [newItem, ...prev]);
    showToast("success", `Đã lưu mẫu ngữ pháp: ${grammarForm.titlePattern}`);
    setIsModalOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteModalItem) return;
    setItems((prev) => prev.filter((i) => i.id !== deleteModalItem.id));
    showToast("success", "Đã xóa mục thành công.");
    setDeleteModalItem(null);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16 px-2 sm:px-4">
      {/* 1. TOP HEADER (Matching Image 6 & 7) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-7 rounded-3xl border border-[#EADBCA] shadow-2xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#725B30] uppercase tracking-wider mb-1">
            <FileText className="w-4 h-4 text-[#B99B62]" />
            <span>Quản Lý Học Liệu Chuyên Môn • Sensei Hậu Huỳnh</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#34383D] font-serif">
            Nội Dung Học Tập &amp; Ngân Hàng Kiến Thức
          </h1>
          <p className="text-xs sm:text-sm text-[#666C73] mt-1">
            Tích hợp toàn diện Từ vựng, Chữ Hán Kanji, Mẫu ngữ pháp, Đọc hiểu và Nghe hiểu với công nghệ AI Prompt.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#725B30] hover:bg-[#594623] text-white text-xs sm:text-sm font-bold shadow-xs cursor-pointer transition-all shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm mục mới</span>
          </button>
        </div>
      </div>

      {/* TOAST ALERT */}
      {toast && (
        <div
          className={`p-4 rounded-2xl border text-xs sm:text-sm font-semibold flex items-center gap-2 animate-in fade-in ${
            toast.type === "success"
              ? "bg-[#EEF7F2] border-[#2E7D32] text-[#2E7D32]"
              : "bg-[#FDF2F2] border-[#D32F2F] text-[#D32F2F]"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="w-5 h-5 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0" />
          )}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 1: TẠO HÀNG LOẠT ĐỀ THI JLPT BẰNG PROMPT AI (ẢNH 8)                */}
      {/* ========================================================================= */}
      <div className="bg-white dark:bg-[#0c121d] rounded-3xl p-6 sm:p-8 border border-[#EADBCA] dark:border-slate-800 shadow-sm space-y-6">
        <div>
          <div className="flex items-center gap-2 text-[#E65100] font-black text-sm uppercase tracking-wide">
            <Zap className="w-4 h-4 fill-current" />
            <span>1. Tạo hàng loạt đề thi JLPT &amp; Bài học (Đầy đủ các dạng bài)</span>
          </div>
          <p className="text-xs sm:text-sm text-[#666C73] mt-1">
            Chọn đúng dạng bài bên dưới để copy Prompt đã huấn luyện riêng cấu trúc cho dạng đó, sau đó dán kết quả vào ô bên dưới là nhập được ngay.
          </p>
        </div>

        {/* 4/5 Prompt Cards Matching Image 8 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Chữ Hán & Từ vựng */}
          <div className="bg-[#FAF8F5] dark:bg-[#111827] border border-[#EADBCA] dark:border-slate-700/80 rounded-2xl p-4 flex flex-col justify-between space-y-3 hover:border-[#B99B62] dark:hover:border-slate-500 transition-colors">
            <div className="space-y-1">
              <h4 className="font-bold text-xs sm:text-sm text-[#34383D] dark:text-white">
                1. Chữ Hán &amp; Từ vựng (文字・語彙)
              </h4>
              <p className="text-[11px] text-[#666C73] dark:text-slate-300 leading-relaxed">
                Cách đọc Kanji, viết Kanji, từ đồng nghĩa, cách dùng từ.
              </p>
            </div>
            <button
              onClick={() => handleCopyPrompt("VOCAB_KANJI", "Chữ Hán & Từ vựng")}
              className={`w-full py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                copiedPromptKey === "VOCAB_KANJI"
                  ? "bg-[#2E7D32] text-white"
                  : "bg-[#2D6A4F] hover:bg-[#1B4332] text-white shadow-xs"
              }`}
            >
              {copiedPromptKey === "VOCAB_KANJI" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedPromptKey === "VOCAB_KANJI" ? "Đã copy Prompt!" : "Copy Prompt Từ vựng/Kanji"}</span>
            </button>
          </div>

          {/* Card 2: Ngữ pháp & Dấu sao */}
          <div className="bg-[#FAF8F5] dark:bg-[#111827] border border-[#EADBCA] dark:border-slate-700/80 rounded-2xl p-4 flex flex-col justify-between space-y-3 hover:border-[#B99B62] dark:hover:border-slate-500 transition-colors">
            <div className="space-y-1">
              <h4 className="font-bold text-xs sm:text-sm text-[#34383D] dark:text-white">
                2. Ngữ pháp &amp; Dấu sao ★ (文法)
              </h4>
              <p className="text-[11px] text-[#666C73] dark:text-slate-300 leading-relaxed">
                Chọn mẫu ngữ pháp, sắp xếp câu dấu sao ★, ngữ pháp đoạn văn.
              </p>
            </div>
            <button
              onClick={() => handleCopyPrompt("GRAMMAR", "Ngữ pháp & Dấu sao")}
              className={`w-full py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                copiedPromptKey === "GRAMMAR"
                  ? "bg-[#2E7D32] text-white"
                  : "bg-[#2D6A4F] hover:bg-[#1B4332] text-white shadow-xs"
              }`}
            >
              {copiedPromptKey === "GRAMMAR" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedPromptKey === "GRAMMAR" ? "Đã copy Prompt!" : "Copy Prompt Ngữ pháp / ★"}</span>
            </button>
          </div>

          {/* Card 3: Đọc hiểu */}
          <div className="bg-[#FAF8F5] dark:bg-[#111827] border border-[#EADBCA] dark:border-slate-700/80 rounded-2xl p-4 flex flex-col justify-between space-y-3 hover:border-[#B99B62] dark:hover:border-slate-500 transition-colors">
            <div className="space-y-1">
              <h4 className="font-bold text-xs sm:text-sm text-[#34383D] dark:text-white">
                3. Đọc hiểu (読解)
              </h4>
              <p className="text-[11px] text-[#666C73] dark:text-slate-300 leading-relaxed">
                Đoạn văn ngắn/trung/dài, tìm kiếm thông tin, so sánh đoạn văn.
              </p>
            </div>
            <button
              onClick={() => handleCopyPrompt("READING", "Đọc hiểu")}
              className={`w-full py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                copiedPromptKey === "READING"
                  ? "bg-[#2E7D32] text-white"
                  : "bg-[#2D6A4F] hover:bg-[#1B4332] text-white shadow-xs"
              }`}
            >
              {copiedPromptKey === "READING" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedPromptKey === "READING" ? "Đã copy Prompt!" : "Copy Prompt Đọc hiểu"}</span>
            </button>
          </div>

          {/* Card 4: Đúng/Sai • Điền đáp án • Ghép cặp */}
          <div className="bg-[#FAF8F5] dark:bg-[#111827] border border-[#EADBCA] dark:border-slate-700/80 rounded-2xl p-4 flex flex-col justify-between space-y-3 hover:border-[#B99B62] dark:hover:border-slate-500 transition-colors">
            <div className="space-y-1">
              <h4 className="font-bold text-xs sm:text-sm text-[#34383D] dark:text-white">
                4. Đúng/Sai • Điền đáp án • Ghép cặp
              </h4>
              <p className="text-[11px] text-[#666C73] dark:text-slate-300 leading-relaxed">
                Ôn tập phản xạ nhanh, chia thể động từ, ghép từ - nghĩa.
              </p>
            </div>
            <button
              onClick={() => handleCopyPrompt("PAIRING", "Đúng/Sai & Ghép cặp")}
              className={`w-full py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                copiedPromptKey === "PAIRING"
                  ? "bg-[#2E7D32] text-white"
                  : "bg-[#2D6A4F] hover:bg-[#1B4332] text-white shadow-xs"
              }`}
            >
              {copiedPromptKey === "PAIRING" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedPromptKey === "PAIRING" ? "Đã copy Prompt!" : "Copy Prompt Đúng/Sai & Ghép cặp"}</span>
            </button>
          </div>
        </div>

        {/* AI Textarea Input Area (Matching Image 8) */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-[#666C73]">
            Dán đoạn text từ AI vào đây (hỗ trợ gắn furigana trực tiếp trên chữ Hán bằng cú pháp 漢字[かんじ] hoặc 漢字 (かんじ), hoặc định dạng JSON):
          </label>
          <textarea
            rows={5}
            value={aiInputText}
            onChange={(e) => setAiInputText(e.target.value)}
            placeholder={`LEVEL: N3\nSKILL: Từ vựng\nTITLE: N3 • Chữ Hán & Từ vựng Đợt 1\n---\nTYPE: Trắc nghiệm\nQ: 彼（かれ）は**約束（やくそく）**の時間（じかん）に 遅れ（おくれ）た。\nMEANING: Anh ấy đã đến trễ giờ hẹn.\nA: Căn dặn\nB: Hẹn ước\nC: Kế hoạch\nD: Lời hứa\nKEY: B\nEXPLANATION: 約束 (やくそく) nghĩa là hẹn ước, lời hứa.`}
            className="w-full p-4 rounded-2xl border border-[#D8C7A8] bg-[#FCFAF6] font-mono text-xs text-[#34383D] focus:bg-white focus:border-[#725B30] outline-none transition-colors"
          />

          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] text-[#A0A4A8]">
              {aiInputText ? `${aiInputText.length} ký tự sẵn sàng nạp` : "Chưa có nội dung"}
            </span>

            <button
              onClick={handleBatchImport}
              disabled={isImporting || !aiInputText.trim()}
              className="px-6 py-2.5 rounded-xl bg-[#2D6A4F] hover:bg-[#1B4332] disabled:opacity-50 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-xs cursor-pointer transition-all"
            >
              <Zap className="w-4 h-4 fill-current text-amber-300" />
              <span>{isImporting ? "Đang xử lý..." : "⚡ Nạp hàng loạt để test ngay"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 2: NHẬP BỔ SUNG TỪNG CÂU HỎI (ẢNH 8)                               */}
      {/* ========================================================================= */}
      <div className="bg-white dark:bg-[#0c121d] rounded-3xl p-6 sm:p-7 border border-[#EADBCA] dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2 text-[#E65100] font-black text-sm uppercase tracking-wide">
            <Zap className="w-4 h-4 fill-current" />
            <span>2. Nhập bổ sung từng câu hỏi</span>
          </div>

          <button
            onClick={() => handleCopyPrompt("VOCAB_KANJI", "1 câu lẻ")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#EADBCA] hover:bg-[#FCFAF6] text-xs font-bold text-[#725B30] cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Copy Prompt 1 câu lẻ</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#666C73]">Chọn bộ đề có sẵn</label>
            <select
              value={selectedExamSet}
              onChange={(e) => setSelectedExamSet(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8C7A8] bg-[#FCFAF6] text-xs font-semibold text-[#34383D]"
            >
              <option value="">-- Tạo đề mới --</option>
              {testSections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#666C73]">Dạng bài JLPT</label>
            <select
              value={selectedJlptType}
              onChange={(e) => setSelectedJlptType(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8C7A8] bg-[#FCFAF6] text-xs font-semibold text-[#34383D]"
            >
              <option value="Trắc nghiệm JLPT (Từ vựng / Ngữ pháp / Đọc hiểu)">
                Trắc nghiệm JLPT (Từ vựng / Ngữ pháp / Đọc hiểu)
              </option>
              <option value="Dấu sao ★ Sắp xếp câu">Dấu sao ★ Sắp xếp câu</option>
              <option value="Đúng / Sai & Điền từ">Đúng / Sai &amp; Điền từ</option>
              <option value="Ghép cặp Từ - Nghĩa">Ghép cặp Từ - Nghĩa</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#666C73]">Hoặc đặt tên đề mới</label>
            <input
              type="text"
              value={customExamName}
              onChange={(e) => setCustomExamName(e.target.value)}
              placeholder="Ví dụ: N4 • Luyện tập ngữ pháp"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8C7A8] bg-[#FCFAF6] text-xs text-[#34383D]"
            />
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 3: THÊM / XÓA PHẦN ĐỀ & BÀI HỌC (ẢNH 9)                            */}
      {/* ========================================================================= */}
      <div className="bg-white dark:bg-[#0c121d] rounded-3xl p-6 sm:p-7 border border-[#EADBCA] dark:border-slate-800 shadow-sm space-y-5">
        <div className="flex items-center gap-2 text-amber-700 font-black text-sm uppercase tracking-wide">
          <FolderPlus className="w-4 h-4" />
          <span>3. Thêm / Xóa phần đề &amp; Bài học</span>
        </div>

        {/* Add Exam Set Row */}
        <form onSubmit={handleAddSection} className="flex flex-col sm:flex-row items-end gap-3">
          <div className="flex-1 space-y-1.5 w-full">
            <label className="text-xs font-bold text-[#666C73]">Tên phần đề mới</label>
            <input
              type="text"
              required
              value={newSectionTitle}
              onChange={(e) => setNewSectionTitle(e.target.value)}
              placeholder="Ví dụ: N3 • Đề thi thử Đọc hiểu"
              className="w-full px-4 py-2.5 rounded-xl border border-[#D8C7A8] bg-[#FCFAF6] text-xs font-semibold text-[#34383D]"
            />
          </div>

          <div className="w-full sm:w-36 space-y-1.5">
            <label className="text-xs font-bold text-[#666C73]">Cấp độ</label>
            <select
              value={newSectionLevel}
              onChange={(e) => setNewSectionLevel(e.target.value as any)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8C7A8] bg-[#FCFAF6] text-xs font-bold text-[#34383D]"
            >
              <option value="N5">N5</option>
              <option value="N4">N4</option>
              <option value="N3">N3</option>
              <option value="N2">N2</option>
              <option value="N1">N1</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#2D6A4F] hover:bg-[#1B4332] text-white font-bold text-xs whitespace-nowrap shadow-xs cursor-pointer transition-colors"
          >
            + Thêm phần đề
          </button>
        </form>

        {/* Exam Sections Table Matching Image 9 */}
        <div className="rounded-2xl border border-[#EADBCA] overflow-hidden">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#FCFAF6] border-b border-[#EADBCA] text-[#725B30] text-[11px] font-bold uppercase tracking-wider">
                <th className="p-3.5 pl-5 w-20">Cấp độ</th>
                <th className="p-3.5">Tên phần đề</th>
                <th className="p-3.5 w-24 text-center">Số câu</th>
                <th className="p-3.5 pr-5 text-right w-28">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE1]">
              {testSections.map((sec) => (
                <tr key={sec.id} className="hover:bg-[#FCFAF6]/60 transition-colors">
                  <td className="p-3.5 pl-5">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase ${
                        sec.level === "N5"
                          ? "bg-emerald-100 text-emerald-800"
                          : sec.level === "N4"
                          ? "bg-sky-100 text-sky-800"
                          : sec.level === "N3"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-purple-100 text-purple-800"
                      }`}
                    >
                      {sec.level}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <div className="font-bold text-xs text-[#34383D]">{sec.title}</div>
                    <div className="text-[10px] text-[#A0A4A8]">{sec.subType}</div>
                  </td>
                  <td className="p-3.5 text-center font-bold text-[#666C73]">
                    {sec.questionCount} câu
                  </td>
                  <td className="p-3.5 pr-5 text-right">
                    <button
                      onClick={() => handleDeleteSection(sec.id)}
                      className="px-3 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-bold border border-rose-200 cursor-pointer transition-colors"
                    >
                      Xóa phần đề
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 4: KHO HỌC LIỆU THEO TỪNG KỸ NĂNG (ẢNH 6 & 7)                      */}
      {/* ========================================================================= */}
      <div className="space-y-4">
        {/* TAB SELECTOR: VOCABULARY + KANJI + GRAMMAR + READING + LISTENING */}
        <div className="flex items-center gap-2 border-b border-[#EADBCA] pb-2 overflow-x-auto">
          {[
            { id: "VOCABULARY", label: "Kho Từ Vựng (Excel/Prompt)", icon: Layers },
            { id: "KANJI", label: "Chữ Hán Kanji", icon: PenTool },
            { id: "GRAMMAR", label: "Ngữ pháp (Bunpou)", icon: GraduationCap },
            { id: "READING", label: "Bài đọc hiểu (Dokkai)", icon: Eye },
            { id: "LISTENING", label: "Nghe hiểu (Choukai)", icon: Headphones },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as ContentTab)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? "bg-[#725B30] text-white shadow-2xs"
                    : "bg-white text-[#666C73] border border-[#E2E3E4] hover:bg-[#F6F2E9]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ITEMS LIST TABLE (Matching Image 6 & 7) */}
        <div className="bg-white dark:bg-[#0c121d] rounded-3xl border border-[#EADBCA] dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[#EADBCA] bg-[#FCFAF6] flex items-center justify-between">
            <h3 className="font-bold text-sm text-[#34383D]">
              Danh Sách Học Liệu Hiện Có ({items.length} mục)
            </h3>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#725B30] text-white text-xs font-bold shadow-2xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm {activeTab} thủ công</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#FAF8F5] dark:bg-[#111827] border-b border-[#EADBCA] dark:border-slate-800 text-[#725B30] dark:text-amber-400 text-[11px] font-bold uppercase tracking-wider">
                  {activeTab === "VOCABULARY" ? (
                    <>
                      <th className="p-4 pl-6">Từ Vựng (Japanese)</th>
                      <th className="p-4">Hiragana / Cách đọc</th>
                      <th className="p-4">Hán Việt</th>
                      <th className="p-4">Dịch Nghĩa Tiếng Việt</th>
                      <th className="p-4">Ví dụ thực tế</th>
                      <th className="p-4 pr-6 text-right">Thao tác</th>
                    </>
                  ) : activeTab === "KANJI" ? (
                    <>
                      <th className="p-4 pl-6">Ký tự Kanji</th>
                      <th className="p-4">Hán Việt</th>
                      <th className="p-4">Âm On / Kun</th>
                      <th className="p-4">Mẹo ghi nhớ</th>
                      <th className="p-4 pr-6 text-right">Thao tác</th>
                    </>
                  ) : activeTab === "GRAMMAR" ? (
                    <>
                      <th className="p-4 pl-6">Cấu trúc mẫu</th>
                      <th className="p-4">Ý nghĩa tiếng Việt</th>
                      <th className="p-4">Giải thích / Cách dùng</th>
                      <th className="p-4 pr-6 text-right">Thao tác</th>
                    </>
                  ) : (
                    <>
                      <th className="p-4 pl-6">Tiêu đề học phần</th>
                      <th className="p-4">Chi tiết nội dung</th>
                      <th className="p-4">Ghi chú</th>
                      <th className="p-4 pr-6 text-right">Thao tác</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E3E4]">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FCFAF6]/60 transition-colors">
                    {activeTab === "VOCABULARY" ? (
                      <>
                        <td className="p-4 pl-6">
                          <span className="font-bold text-base text-[#34383D] font-serif">
                            {item.word}
                          </span>
                        </td>
                        <td className="p-4 font-mono font-bold text-blue-700">
                          {item.readingHiragana}
                        </td>
                        <td className="p-4 font-bold text-[#725B30] text-xs">
                          {item.hanViet || "—"}
                        </td>
                        <td className="p-4 font-semibold text-[#34383D]">
                          {item.meaningVi}
                        </td>
                        <td className="p-4 text-xs text-[#666C73]">
                          {item.exampleJp || "—"}
                        </td>
                        <td className="p-4 pr-6 text-right">
                          <button
                            onClick={() => setDeleteModalItem(item)}
                            className="p-1.5 rounded-lg border border-[#E2E3E4] bg-white text-[#D32F2F] hover:bg-[#FDF2F2] cursor-pointer"
                            title="Xóa"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </>
                    ) : activeTab === "KANJI" ? (
                      <>
                        <td className="p-4 pl-6">
                          <span className="font-serif font-black text-2xl text-[#34383D]">
                            {item.character}
                          </span>
                        </td>
                        <td className="p-4 font-bold text-[#725B30] text-xs">
                          {item.hanViet}
                        </td>
                        <td className="p-4 text-xs text-[#34383D]">
                          <div><b className="text-[10px] text-slate-400">ON:</b> {item.onyomi || "—"}</div>
                          <div><b className="text-[10px] text-slate-400">KUN:</b> {item.kunyomi || "—"}</div>
                        </td>
                        <td className="p-4 text-xs text-[#666C73]">
                          {item.mnemonicStory || "—"}
                        </td>
                        <td className="p-4 pr-6 text-right">
                          <button
                            onClick={() => setDeleteModalItem(item)}
                            className="p-1.5 rounded-lg border border-[#E2E3E4] bg-white text-[#D32F2F] hover:bg-[#FDF2F2] cursor-pointer"
                            title="Xóa"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="p-4 pl-6">
                          <span className="font-bold text-sm text-[#34383D]">
                            {item.titlePattern || item.title || item.word}
                          </span>
                        </td>
                        <td className="p-4 font-semibold text-xs text-[#725B30]">
                          {item.meaningVi || item.contentJp?.slice(0, 40) + "..."}
                        </td>
                        <td className="p-4 text-xs text-[#666C73]">
                          {item.explanation || item.transcriptJp?.slice(0, 40) || "—"}
                        </td>
                        <td className="p-4 pr-6 text-right">
                          <button
                            onClick={() => setDeleteModalItem(item)}
                            className="p-1.5 rounded-lg border border-[#E2E3E4] bg-white text-[#D32F2F] hover:bg-[#FDF2F2] cursor-pointer"
                            title="Xóa"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* CREATE ITEM MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0c121d] rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-[#D8C7A8] dark:border-slate-800 shadow-lg space-y-6 text-[#34383D] dark:text-white animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-[#E2E3E4] pb-4">
              <h3 className="text-lg font-bold text-[#34383D]">
                Thêm {activeTab === "VOCABULARY" ? "Từ Vựng Mới" : activeTab === "KANJI" ? "Chữ Hán Kanji Mới" : "Mẫu Ngữ Pháp Mới"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl text-[#666C73] hover:bg-[#F6F2E9] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {activeTab === "VOCABULARY" ? (
              <form onSubmit={handleSaveVocab} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#34383D]">Từ vựng (Kanji / Kana)</label>
                    <input
                      type="text"
                      required
                      value={vocabForm.word}
                      onChange={(e) => setVocabForm({ ...vocabForm, word: e.target.value })}
                      placeholder="VD: 約束"
                      className="w-full px-4 py-2 rounded-xl border border-[#E2E3E4] bg-[#FCFAF6] text-sm font-bold text-[#34383D]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#34383D]">Cách đọc Hiragana</label>
                    <input
                      type="text"
                      required
                      value={vocabForm.readingHiragana}
                      onChange={(e) => setVocabForm({ ...vocabForm, readingHiragana: e.target.value })}
                      placeholder="VD: やくそく"
                      className="w-full px-4 py-2 rounded-xl border border-[#E2E3E4] bg-[#FCFAF6] text-sm text-[#34383D]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#34383D]">Âm Hán Việt</label>
                    <input
                      type="text"
                      value={vocabForm.hanViet}
                      onChange={(e) => setVocabForm({ ...vocabForm, hanViet: e.target.value })}
                      placeholder="VD: ƯỚC THÚC"
                      className="w-full px-4 py-2 rounded-xl border border-[#E2E3E4] bg-[#FCFAF6] text-xs font-bold text-[#725B30]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#34383D]">Nghĩa tiếng Việt</label>
                    <input
                      type="text"
                      required
                      value={vocabForm.meaningVi}
                      onChange={(e) => setVocabForm({ ...vocabForm, meaningVi: e.target.value })}
                      placeholder="VD: Lời hứa, hẹn ước"
                      className="w-full px-4 py-2 rounded-xl border border-[#E2E3E4] bg-[#FCFAF6] text-xs font-bold text-[#34383D]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#34383D]">Ví dụ câu tiếng Nhật</label>
                  <input
                    type="text"
                    value={vocabForm.exampleJp}
                    onChange={(e) => setVocabForm({ ...vocabForm, exampleJp: e.target.value })}
                    placeholder="VD: 友達と約束があります。"
                    className="w-full px-4 py-2 rounded-xl border border-[#E2E3E4] bg-[#FCFAF6] text-xs"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E2E3E4]">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-[#E2E3E4] bg-white text-xs font-bold text-[#666C73]"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#725B30] text-white text-xs font-bold shadow-xs cursor-pointer"
                  >
                    Lưu Từ Vựng
                  </button>
                </div>
              </form>
            ) : activeTab === "KANJI" ? (
              <form onSubmit={handleSaveKanji} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#34383D]">Chữ Hán</label>
                    <input
                      type="text"
                      required
                      value={kanjiForm.character}
                      onChange={(e) => setKanjiForm({ ...kanjiForm, character: e.target.value })}
                      placeholder="VD: 日"
                      className="w-full px-4 py-2.5 rounded-xl border border-[#E2E3E4] bg-[#FCFAF6] text-xl font-serif font-black text-center text-[#34383D]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#34383D]">Âm Hán Việt</label>
                    <input
                      type="text"
                      required
                      value={kanjiForm.hanViet}
                      onChange={(e) => setKanjiForm({ ...kanjiForm, hanViet: e.target.value })}
                      placeholder="VD: NHẬT"
                      className="w-full px-4 py-2.5 rounded-xl border border-[#E2E3E4] bg-[#FCFAF6] text-xs font-bold text-[#725B30]"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E2E3E4]">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-[#E2E3E4] bg-white text-xs font-bold text-[#666C73]"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#725B30] text-white text-xs font-bold shadow-xs cursor-pointer"
                  >
                    Lưu Kanji
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSaveGrammar} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#34383D]">Mẫu cấu trúc ngữ pháp</label>
                  <input
                    type="text"
                    required
                    value={grammarForm.titlePattern}
                    onChange={(e) => setGrammarForm({ ...grammarForm, titlePattern: e.target.value })}
                    placeholder="VD: ～は～です"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E2E3E4] bg-[#FCFAF6] text-xs font-bold text-[#34383D]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#34383D]">Ý nghĩa tiếng Việt</label>
                  <input
                    type="text"
                    required
                    value={grammarForm.meaningVi}
                    onChange={(e) => setGrammarForm({ ...grammarForm, meaningVi: e.target.value })}
                    placeholder="VD: Khẳng định: N1 là N2"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E2E3E4] bg-[#FCFAF6] text-xs font-bold text-[#725B30]"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E2E3E4]">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-[#E2E3E4] bg-white text-xs font-bold text-[#666C73]"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#725B30] text-white text-xs font-bold shadow-xs cursor-pointer"
                  >
                    Lưu Ngữ Pháp
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteModalItem && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-[#D8C7A8] shadow-lg space-y-6 animate-in fade-in zoom-in-95">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-[#FDF2F2] text-[#D32F2F] mx-auto flex items-center justify-center">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#34383D]">Xác Nhận Xóa Nội Dung</h3>
              <p className="text-xs text-[#666C73]">
                Bạn có chắc chắn muốn xóa mục này khỏi cơ sở dữ liệu?
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setDeleteModalItem(null)}
                className="px-4 py-2.5 rounded-xl border border-[#E2E3E4] bg-white text-xs font-bold text-[#666C73]"
              >
                Hủy bỏ
              </button>
              <button
                onClick={confirmDelete}
                className="px-5 py-2.5 rounded-xl bg-[#D32F2F] text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                Xác nhận xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
