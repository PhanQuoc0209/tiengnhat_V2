"use client";

import React, { useState, useEffect } from "react";
import {
  GraduationCap,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Sparkles,
  Volume2,
} from "lucide-react";
import { fetchApi } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import {
  PageHeader,
  SearchInput,
  EmptyState,
  JLPTBadge,
} from "@/components/ui";

export interface GrammarItem {
  id: string;
  titlePattern: string;
  meaningVi: string;
  explanation: string;
  structure: string;
  level?: string;
  examplesJson?: {
    sentenceJp: string;
    sentenceVi: string;
    furigana?: string;
  }[];
  quickQuiz?: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

const FALLBACK_GRAMMAR: Record<string, GrammarItem[]> = {
  N5: [
    {
      id: "g-n5-1",
      titlePattern: "～は～です (wa ~ desu)",
      meaningVi: "Khẳng định: N1 là N2",
      structure: "Danh từ 1 + は + Danh từ 2 + です",
      explanation:
        "Trợ từ [は] (đọc là 'wa') đứng sau chủ ngữ, biểu thị chủ đề của câu văn. [です] đứng ở cuối câu mang tính lịch sự, khẳng định quan hệ đồng nhất giữa N1 và N2.",
      examplesJson: [
        {
          sentenceJp: "わたしはベトナム人です。",
          sentenceVi: "Tôi là người Việt Nam.",
          furigana: "わたしはベトナムじん（人）です。",
        },
        {
          sentenceJp: "ホウ先生は日本語の先生です。",
          sentenceVi: "Thầy Hậu là giáo viên tiếng Nhật.",
          furigana: "ホウ先生はにほんご（日本語）のせんせい（先生）です。",
        },
      ],
      quickQuiz: {
        question: "わたし（　）学生です。 Điền trợ từ thích hợp:",
        options: ["が", "は", "を", "に"],
        correctIndex: 1,
        explanation: "Trợ từ [は] đứng sau chủ ngữ biểu thị chủ đề câu khẳng định [N1 は N2 です].",
      },
    },
    {
      id: "g-n5-2",
      titlePattern: "～は～じゃありません / ではありません",
      meaningVi: "Phủ định: N1 không phải là N2",
      structure: "Danh từ 1 + は + Danh từ 2 + じゃありません / ではありません",
      explanation:
        "Là thể phủ định của [～です]. Trong văn nói thân mật hơn thường dùng [じゃありません], trong văn viết hoặc trang trọng dùng [ではありません].",
      examplesJson: [
        {
          sentenceJp: "サントスさんは学生じゃありません。",
          sentenceVi: "Anh Santos không phải là sinh viên.",
          furigana: "サントスさんはがくせい（学生）じゃありません。",
        },
        {
          sentenceJp: "あしたは日曜日ではありません。",
          sentenceVi: "Ngày mai không phải là Chủ nhật.",
          furigana: "あしたはにちようび（日曜日）ではありません。",
        },
      ],
      quickQuiz: {
        question: "田中さんは医者（　　　　　）。 Điền thể phủ định lịch sự:",
        options: ["です", "じゃありません", "でした", "ましょう"],
        correctIndex: 1,
        explanation: "[じゃありません] là dạng phủ định trang trọng của [です].",
      },
    },
    {
      id: "g-n5-3",
      titlePattern: "V-て + から (V-te kara)",
      meaningVi: "Sau khi làm V1 thì làm V2",
      structure: "Động từ thể て + から、Động từ 2",
      explanation:
        "Mẫu câu diễn tả hành động V2 được thực hiện ngay sau khi hành động V1 kết thúc hoàn toàn theo trình tự thời gian.",
      examplesJson: [
        {
          sentenceJp: "手を洗ってから、ご飯を食べます。",
          sentenceVi: "Sau khi rửa tay xong thì tôi ăn cơm.",
          furigana: "て（手）をあら（洗）ってから、ごはん（ご飯）をた（食）べます。",
        },
        {
          sentenceJp: "授業が終わってから、図書館へ行きます。",
          sentenceVi: "Sau khi tiết học kết thúc, tôi sẽ đi tới thư viện.",
          furigana: "じゅぎょう（授業）がお（終）わってから、としょかん（図書館）へい（行）きます。",
        },
      ],
      quickQuiz: {
        question: "宿題を（　　）から、テレビを見ます。",
        options: ["する", "して", "した", "します"],
        correctIndex: 1,
        explanation: "Cấu trúc [V-て + から] yêu cầu động từ đứng trước phải chia ở thể て (して).",
      },
    },
    {
      id: "g-n5-4",
      titlePattern: "～てください (te kudasai)",
      meaningVi: "Xin hãy làm V / Vui lòng làm V",
      structure: "Động từ thể て + ください",
      explanation:
        "Dùng để đưa ra lời yêu cầu, sai khiến hoặc nhờ vả đối phương làm một hành động nào đó một cách lịch sự.",
      examplesJson: [
        {
          sentenceJp: "ここに名前を書いてください。",
          sentenceVi: "Xin vui lòng viết tên của bạn vào đây.",
          furigana: "ここになまえ（名前）をか（書）いてください。",
        },
      ],
      quickQuiz: {
        question: "ゆっくり（　　）ください。",
        options: ["話す", "話して", "話した", "話します"],
        correctIndex: 1,
        explanation: "Đi với ください là động từ thể て (話して).",
      },
    },
  ],
  N4: [
    {
      id: "g-n4-1",
      titlePattern: "～とき (toki)",
      meaningVi: "Khi, lúc làm gì...",
      structure: "V (thể thường) / A-i / A-na な / N の + とき",
      explanation: "Dùng để biểu thị thời điểm mà một trạng thái hoặc hành động nào đó diễn ra.",
      examplesJson: [
        {
          sentenceJp: "日本へ行くとき、カメラを買いました。",
          sentenceVi: "Trước khi đi Nhật, tôi đã mua máy ảnh.",
          furigana: "にほん（日本）へい（行）くとき、カメラをか（買）いました。",
        },
      ],
      quickQuiz: {
        question: "暇（　）とき、本を読みます。",
        options: ["な", "の", "だ", "に"],
        correctIndex: 0,
        explanation: "Tính từ đuôi な khi bổ nghĩa cho とき phải giữ nguyên な (暇なとき).",
      },
    },
  ],
  N3: [
    {
      id: "g-n3-1",
      titlePattern: "～わけにはいかない (wake ni wa ikanai)",
      meaningVi: "Không thể làm V (vì lý do đạo đức / trách nhiệm)",
      structure: "V-ru (thể từ điển) + わけにはいかない",
      explanation:
        "Không thể thực hiện hành vi đó do bị ràng buộc bởi lương tâm, nghĩa vụ xã hội hoặc tâm lý.",
      examplesJson: [
        {
          sentenceJp: "明日は大事な試験があるので、休むわけにはいかない。",
          sentenceVi: "Vì ngày mai có kỳ thi quan trọng nên tôi không thể nghỉ được.",
          furigana: "あしたはだいじな（大事な）しけん（試験）があるので、やす（休）むわけにはいかない。",
        },
      ],
    },
  ],
  N2: [
    {
      id: "g-n2-1",
      titlePattern: "～にすぎない (ni suginai)",
      meaningVi: "Chỉ là..., chẳng qua chỉ là...",
      structure: "Thể thông thường / N + にすぎない",
      explanation:
        "Nhấn mạnh rằng sự việc chỉ ở mức độ đó, không hơn không kém, thường mang sắc thái khiêm tốn hoặc hạ thấp.",
      examplesJson: [
        {
          sentenceJp: "これは単なる私の個人的な意見にすぎません。",
          sentenceVi: "Đây chẳng qua chỉ là ý kiến cá nhân đơn thuần của tôi mà thôi.",
          furigana: "これはたんなる（単なる）わたしのこじんてきな（個人的な）いけん（意見）にすぎません。",
        },
      ],
    },
  ],
};

export default function GrammarPage() {
  const { user } = useAuth();
  const currentLevel = (user?.profile?.targetLevel || "N5") as "N5" | "N4" | "N3" | "N2";
  const [level, setLevel] = useState<"N5" | "N4" | "N3" | "N2">(currentLevel);
  const [search, setSearch] = useState("");
  const [grammarList, setGrammarList] = useState<GrammarItem[]>([]);
  const [selectedGrammar, setSelectedGrammar] = useState<GrammarItem | null>(null);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetchApi<GrammarItem[]>(`/learning/grammar?level=${level}`);
        if (res && Array.isArray(res) && res.length > 0) {
          setGrammarList(res);
          setSelectedGrammar(res[0]);
        } else {
          const fallback = FALLBACK_GRAMMAR[level] || FALLBACK_GRAMMAR.N5;
          setGrammarList(fallback);
          setSelectedGrammar(fallback[0]);
        }
      } catch {
        const fallback = FALLBACK_GRAMMAR[level] || FALLBACK_GRAMMAR.N5;
        setGrammarList(fallback);
        setSelectedGrammar(fallback[0]);
      }
    }
    loadData();
  }, [level]);

  const toggleBookmark = (id: string) => {
    setBookmarkedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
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

  const filtered = grammarList.filter((g) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      g.titlePattern.toLowerCase().includes(q) ||
      g.meaningVi.toLowerCase().includes(q) ||
      g.explanation.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* PAGE HEADER */}
      <PageHeader
        tag="NGỮ PHÁP JLPT"
        role="STUDENT"
        title={`Học Ngữ Pháp Tiếng Nhật JLPT ${level}`}
        subtitle="Hiểu sâu bản chất ngữ cảnh sử dụng, cấu trúc kết hợp và làm bài tập áp dụng thực tế"
        breadcrumbs={[
          { label: "Bàn học", href: "/dashboard" },
          { label: "Ngữ pháp JLPT" },
        ]}
        actions={
          <div className="flex items-center gap-1.5 bg-[#FCFAF6] p-1.5 rounded-2xl border border-[#EADBCA] shadow-2xs">
            <span className="text-[11px] font-bold text-[#725B30] uppercase px-2">Cấp độ:</span>
            {(["N5", "N4", "N3", "N2"] as const).map((lvl) => (
              <button
                key={lvl}
                onClick={() => {
                  setLevel(lvl);
                  setQuizAnswer(null);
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
        }
      />

      {/* MAIN TWO-COLUMN LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: LIST & SEARCH */}
        <div className="lg:col-span-5 space-y-4">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Tìm kiếm mẫu ngữ pháp..."
          />

          {filtered.length === 0 ? (
            <EmptyState
              icon={<GraduationCap className="w-7 h-7" />}
              title="Không tìm thấy mẫu ngữ pháp nào"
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
            <div className="space-y-2.5 max-h-[620px] overflow-y-auto p-1">
              {filtered.map((item) => {
                const isSelected = selectedGrammar?.id === item.id;
                const isSaved = bookmarkedIds.includes(item.id);

                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      setSelectedGrammar(item);
                      setQuizAnswer(null);
                    }}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                      isSelected
                        ? "bg-[#B99B62] text-white border-[#A5874E] shadow-sm"
                        : "bg-white text-[#34383D] border-[#EADBCA] hover:border-[#B99B62] hover:bg-[#FCFAF6]"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="font-bold text-sm sm:text-base font-jp flex items-center gap-2 japanese-char">
                        <span>{item.titlePattern}</span>
                      </div>
                      <div
                        className={`text-xs ${
                          isSelected ? "text-white/90" : "text-[#725B30] font-medium"
                        }`}
                      >
                        {item.meaningVi}
                      </div>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleBookmark(item.id);
                      }}
                      className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                        isSelected
                          ? "text-white hover:bg-white/20"
                          : "text-[#666C73] hover:text-[#B99B62]"
                      }`}
                      aria-label={isSaved ? "Bỏ lưu mẫu câu" : "Lưu mẫu câu"}
                    >
                      {isSaved ? (
                        <BookmarkCheck className="w-4 h-4 fill-current text-[#B99B62]" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: DETAILED GRAMMAR CARD */}
        <div className="lg:col-span-7">
          {selectedGrammar ? (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EADBCA] shadow-2xs space-y-6 sticky top-6">
              {/* Pattern Title & Meaning */}
              <div className="space-y-2 pb-6 border-b border-[#EADBCA]">
                <div className="flex items-center justify-between">
                  <JLPTBadge level={level} size="sm" />
                  <button
                    onClick={() => toggleBookmark(selectedGrammar.id)}
                    className="flex items-center gap-1.5 text-xs text-[#725B30] hover:text-[#B99B62] font-semibold cursor-pointer"
                  >
                    {bookmarkedIds.includes(selectedGrammar.id) ? (
                      <>
                        <BookmarkCheck className="w-4 h-4 text-[#B99B62] fill-current" />
                        <span>Đã lưu vào sổ tay</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="w-4 h-4 text-[#B99B62]" />
                        <span>Lưu vào sổ tay ngữ pháp</span>
                      </>
                    )}
                  </button>
                </div>

                <h2 className="text-2xl sm:text-3xl font-jp font-bold text-[#34383D] japanese-char">
                  {selectedGrammar.titlePattern}
                </h2>
                <p className="text-sm sm:text-base font-bold text-[#B99B62]">
                  {selectedGrammar.meaningVi}
                </p>
              </div>

              {/* Structure Formula */}
              <div className="p-4 rounded-2xl bg-[#FCFAF6] border-2 border-dashed border-[#D8C7A8] space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#725B30] block">
                  Cấu trúc kết hợp (Formula):
                </span>
                <div className="text-sm sm:text-base font-bold font-mono text-[#34383D] select-all">
                  {selectedGrammar.structure}
                </div>
              </div>

              {/* Detailed Explanation */}
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#725B30] block">
                  Giải thích cách dùng chi tiết:
                </span>
                <p className="text-xs sm:text-sm text-[#34383D] leading-relaxed whitespace-pre-line bg-[#FCFAF6] p-4 rounded-2xl border border-[#EADBCA]">
                  {selectedGrammar.explanation}
                </p>
              </div>

              {/* Example Sentences */}
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#725B30] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#B99B62]" />
                  <span>Câu ví dụ thực tế (Reibun):</span>
                </span>

                <div className="space-y-3">
                  {selectedGrammar.examplesJson && selectedGrammar.examplesJson.length > 0 ? (
                    selectedGrammar.examplesJson.map((ex, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-2xl bg-[#FCFAF6] border border-[#EADBCA] space-y-2 hover:border-[#B99B62] transition-all"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="font-jp text-sm sm:text-base font-bold text-[#34383D] japanese-char">
                              {ex.sentenceJp}
                            </div>
                            {ex.furigana && (
                              <div className="text-xs text-[#725B30] font-mono mt-0.5">
                                {ex.furigana}
                              </div>
                            )}
                          </div>
                          <button
                            onClick={() => playSpeech(ex.sentenceJp)}
                            className="p-2 rounded-xl bg-white border border-[#EADBCA] text-[#725B30] hover:bg-[#B99B62] hover:text-white transition-all cursor-pointer shadow-2xs shrink-0"
                            title="Nghe phát âm"
                            aria-label="Nghe câu ví dụ"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="text-xs sm:text-sm text-[#666C73] border-t border-[#EADBCA] pt-2">
                          👉 {ex.sentenceVi}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-[#666C73] italic">Chưa có ví dụ.</p>
                  )}
                </div>
              </div>

              {/* Quick Practice Quiz */}
              {selectedGrammar.quickQuiz && (
                <div className="p-5 rounded-2xl bg-[#F6F2E9] border border-[#D8C7A8] space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#725B30]">
                    <HelpCircle className="w-4 h-4 text-[#B99B62]" />
                    <span>Bài tập trắc nghiệm áp dụng nhanh</span>
                  </div>

                  <div className="font-bold text-sm text-[#34383D]">
                    {selectedGrammar.quickQuiz.question}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {selectedGrammar.quickQuiz.options.map((opt, oIdx) => {
                      const isSelected = quizAnswer === oIdx;
                      const isCorrect = oIdx === selectedGrammar.quickQuiz?.correctIndex;

                      let btnStyle = "bg-white text-[#34383D] border-[#EADBCA] hover:bg-[#FCFAF6]";
                      if (quizAnswer !== null) {
                        if (isCorrect) {
                          btnStyle = "bg-[#EEF7F2] text-[#2E7D32] border-[#2E7D32] font-bold";
                        } else if (isSelected) {
                          btnStyle = "bg-[#FDF2F2] text-[#D32F2F] border-[#D32F2F]";
                        }
                      }

                      return (
                        <button
                          key={oIdx}
                          onClick={() => setQuizAnswer(oIdx)}
                          className={`p-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${btnStyle}`}
                        >
                          <span>{opt}</span>
                          {quizAnswer !== null && isCorrect && (
                            <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" />
                          )}
                          {quizAnswer !== null && isSelected && !isCorrect && (
                            <XCircle className="w-4 h-4 text-[#D32F2F]" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {quizAnswer !== null && (
                    <div className="text-xs text-[#725B30] pt-2 border-t border-[#D8C7A8] leading-relaxed">
                      💡 <span className="font-bold">Giải thích:</span>{" "}
                      {selectedGrammar.quickQuiz.explanation}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-12 text-center border border-[#EADBCA] text-[#666C73]">
              Chọn một mẫu ngữ pháp từ danh sách để xem chi tiết
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
