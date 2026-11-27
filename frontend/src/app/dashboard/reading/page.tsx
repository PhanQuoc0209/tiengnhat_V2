"use client";

import React, { useState, useEffect } from "react";
import {
  Eye,
  EyeOff,
  Languages,
  BookOpen,
  Volume2,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Sparkles,
  Layers,
  ChevronRight,
  Info,
} from "lucide-react";
import { fetchApi } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

export interface ReadingPassage {
  id: string;
  title: string;
  level: "N5" | "N4" | "N3" | "N2";
  contentWithFurigana: string; // HTML or ruby tags
  contentPlain: string;
  translationVi: string;
  vocabularyNotes: {
    word: string;
    reading: string;
    meaning: string;
  }[];
  questions: {
    id: string;
    questionText: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
}

const FALLBACK_READINGS: Record<string, ReadingPassage[]> = {
  N5: [
    {
      id: "read-n5-1",
      title: "私の新しい部屋 (Căn phòng mới của tôi)",
      level: "N5",
      contentWithFurigana: `
        <p>わたしの<ruby>新<rt>あたら</rt></ruby>しい<ruby>部屋<rt>へや</rt></ruby>は<ruby>広<rt>ひろ</rt></ruby>くて、とても<ruby>明<rt>あか</rt></ruby>るいです。</p>
        <p><ruby>机<rt>つくえ</rt></ruby>の<ruby>上<rt>うえ</rt></ruby>にはパソコンと<ruby>日本語<rt>にほんご</rt></ruby>の<ruby>辞書<rt>じしょ</rt></ruby>があります。<ruby>窓<rt>まど</rt></ruby>の<ruby>近<rt>ちか</rt></ruby>くに<ruby>花<rt>はな</rt></ruby>もあります。</p>
        <p><ruby>毎日<rt>まいにち</rt></ruby>この<ruby>部屋<rt>へや</rt></ruby>で<ruby>日本語<rt>にほんご</rt></ruby>を<ruby>勉強<rt>べんきょう</rt></ruby>します。とても<ruby>静<rt>しず</rt></ruby>かですから、<ruby>勉強<rt>べんきょう</rt></ruby>が<ruby>好<rt>す</rt></ruby>きになりました。</p>
      `,
      contentPlain: `私の新しい部屋は広くて、とても明るいです。\n机の上にはパソコンと日本語の辞書があります。窓の近くに花もあります。\n毎日この部屋で日本語を勉強します。とても静かですから、勉強が好きになりました。`,
      translationVi: `Căn phòng mới của tôi vừa rộng rãi lại rất sáng sủa.\nTrên bàn học có máy tính và cuốn từ điển tiếng Nhật. Gần cửa sổ còn có hoa nữa.\nMỗi ngày tôi đều học tiếng Nhật trong căn phòng này. Vì nơi đây rất yên tĩnh nên tôi trở nên thích việc học hơn.`,
      vocabularyNotes: [
        { word: "部屋", reading: "へや", meaning: "Căn phòng" },
        { word: "明るい", reading: "あかるい", meaning: "Sáng sủa, vui vẻ" },
        { word: "机", reading: "つくえ", meaning: "Bàn học, bàn làm việc" },
        { word: "辞書", reading: "じしょ", meaning: "Từ điển" },
        { word: "静か", reading: "しずか", meaning: "Yên tĩnh" },
      ],
      questions: [
        {
          id: "q1",
          questionText: "机の上に何がありますか。(Trên bàn có những thứ gì?)",
          options: [
            "パソコンと花",
            "パソコンと日本語の辞書",
            "花と辞書",
            "窓とパソコン",
          ],
          correctIndex: 1,
          explanation: "Trong bài viết rõ: '机の上にはパソコンと日本語の辞書があります' (Trên bàn có máy tính và từ điển tiếng Nhật).",
        },
        {
          id: "q2",
          questionText: "どうして日本語の勉強が好きになりましたか。(Tại sao người viết lại thích học tiếng Nhật?)",
          options: [
            "部屋がとても静かだから",
            "部屋に花があるから",
            "部屋が狭いから",
            "先生がやさしいから",
          ],
          correctIndex: 0,
          explanation: "Bài viết nêu lý do: 'とても静かですから、勉強が好きになりました' (Vì căn phòng rất yên tĩnh nên tôi thích học).",
        },
      ],
    },
  ],
  N4: [
    {
      id: "read-n4-1",
      title: "日本の電車のマナー (Văn hóa đi tàu điện ở Nhật)",
      level: "N4",
      contentWithFurigana: `
        <p><ruby>日本<rt>にほん</rt></ruby>では、<ruby>多<rt>おお</rt></ruby>くの<ruby>人<rt>ひと</rt></ruby>が<ruby>電車<rt>でんしゃ</rt></ruby>を<ruby>利用<rt>りよう</rt></ruby>します。</p>
        <p><ruby>電車<rt>でんしゃ</rt></ruby>の<ruby>中<rt>なか</rt></ruby>では<ruby>電話<rt>でんわ</rt></ruby>で<ruby>話<rt>はな</rt></ruby>さないことがマナーです。また、<ruby>優先席<rt>ゆうせんせき</rt></ruby>の<ruby>近<rt>ちか</rt></ruby>くでは、<ruby>携帯電話<rt>けいたいでんわ</rt></ruby>の<ruby>電源<rt>でんげん</rt></ruby>を<ruby>切<rt>き</rt></ruby>るかマナーモードにします。</p>
      `,
      contentPlain: `日本では、多くの人が電車を利用します。\n電車の中では電話で話さないことがマナーです。また、優先席の近くでは、携帯電話の電源を切るかマナーモードにします。`,
      translationVi: `Ở Nhật Bản, rất nhiều người sử dụng tàu điện.\nQuy tắc lịch sự trên tàu là không nói chuyện điện thoại. Ngoài ra, khi ở gần ghế ưu tiên, cần tắt nguồn điện thoại hoặc chuyển sang chế độ im lặng.`,
      vocabularyNotes: [
        { word: "利用", reading: "りよう", meaning: "Sử dụng" },
        { word: "優先席", reading: "ゆうせんせき", meaning: "Ghế ưu tiên" },
        { word: "電源", reading: "でんげん", meaning: "Nguồn điện, công tắc nguồn" },
      ],
      questions: [
        {
          id: "q-n4-1",
          questionText: "電車の中でのマナーについて、正しいものはどれですか。",
          options: [
            "大声で電話してもいい",
            "電車の中では電話で話さない",
            "優先席では必ず寝なければならない",
            "音楽をスピーカーで流す",
          ],
          correctIndex: 1,
          explanation: "Quy tắc nêu rõ không nghe điện thoại trên tàu điện.",
        },
      ],
    },
  ],
  N3: [
    {
      id: "read-n3-1",
      title: "ゴミの分別とリサイクル (Phân loại rác và tái chế)",
      level: "N3",
      contentWithFurigana: `<p>日本におけるゴミの分別ルールは地域によって異なりますが、燃えるゴミ、燃えないゴミ、資源ゴミに細かく分けられています。</p>`,
      contentPlain: `日本におけるゴミの分別ルールは地域によって異なりますが、燃えるゴミ、燃えないゴミ、資源ゴミに細かく分けられています。`,
      translationVi: `Quy tắc phân loại rác ở Nhật Bản khác nhau tùy theo từng địa phương, nhưng thường được chia thành rác cháy được, rác không cháy được và rác tài nguyên.`,
      vocabularyNotes: [
        { word: "分別", reading: "ぶんべつ", meaning: "Phân loại" },
        { word: "地域", reading: "ちいき", meaning: "Khu vực, vùng miền" },
        { word: "資源", reading: "しげん", meaning: "Tài nguyên" },
      ],
      questions: [
        {
          id: "q-n3-1",
          questionText: "ゴミの分別ルールについて正しいものはどれですか。",
          options: [
            "日本全国どこでも全く同じルールである",
            "地域によって分別ルールが異なる",
            "ゴミは全て燃やす",
            "分別する必要はない",
          ],
          correctIndex: 1,
          explanation: "Bài đọc có câu: '地域によって異なります' (Khác nhau tùy theo khu vực).",
        },
      ],
    },
  ],
  N2: [
    {
      id: "read-n2-1",
      title: "情報社会における個人の判断力 (Năng lực phán đoán của cá nhân trong xã hội thông tin)",
      level: "N2",
      contentWithFurigana: `<p>現代社会において、膨大な情報の中から真偽を見極めるメディアリテラシーがかつてないほど求められている。</p>`,
      contentPlain: `現代社会において、膨大な情報の中から真偽を見極めるメディアリテラシーがかつてないほど求められている。`,
      translationVi: `Trong xã hội hiện đại, năng lực hiểu biết truyền thông để phân biệt đúng sai giữa biển thông tin khổng lồ đang được đòi hỏi hơn bao giờ hết.`,
      vocabularyNotes: [
        { word: "膨大", reading: "ぼうだい", meaning: "Khổng lồ, đồ sộ" },
        { word: "真偽", reading: "しんぎ", meaning: "Thật giả, đúng sai" },
        { word: "見極める", reading: "みきわめる", meaning: "Nhận định rõ, phân định thấu đáo" },
      ],
      questions: [
        {
          id: "q-n2-1",
          questionText: "現代社会で特に求められている能力は何ですか。",
          options: [
            "情報を鵜呑みにする能力",
            "情報の真偽を見極めるメディアリテラシー",
            "すべてのSNSアカウントを削除すること",
            "テレビだけを信じること",
          ],
          correctIndex: 1,
          explanation: "Năng lực phân biệt thật giả của truyền thông (メディアリテラシー).",
        },
      ],
    },
  ],
};

export default function ReadingPage() {
  const { user } = useAuth();
  const currentLevel = (user?.profile?.targetLevel || "N5") as "N5" | "N4" | "N3" | "N2";
  const [level, setLevel] = useState<"N5" | "N4" | "N3" | "N2">(currentLevel);

  const [showFurigana, setShowFurigana] = useState(true);
  const [showTranslation, setShowTranslation] = useState(false);
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [readingList, setReadingList] = useState<ReadingPassage[]>([]);
  const [selectedPassage, setSelectedPassage] = useState<ReadingPassage | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetchApi<any[]>(`/learning/reading?level=${level}`);
        if (res && Array.isArray(res) && res.length > 0) {
          // Map backend reading entity
          const mapped: ReadingPassage[] = res.map((r) => ({
            id: r.id,
            title: r.title,
            level: level,
            contentWithFurigana: r.contentHtml || r.content,
            contentPlain: r.content,
            translationVi: r.translationVi || "Bản dịch đang được cập nhật.",
            vocabularyNotes: r.vocabularyNotesJson || [],
            questions: r.questionsJson || [],
          }));
          setReadingList(mapped);
          setSelectedPassage(mapped[0]);
        } else {
          const fallback = FALLBACK_READINGS[level] || FALLBACK_READINGS.N5;
          setReadingList(fallback);
          setSelectedPassage(fallback[0]);
        }
      } catch (e) {
        const fallback = FALLBACK_READINGS[level] || FALLBACK_READINGS.N5;
        setReadingList(fallback);
        setSelectedPassage(fallback[0]);
      }
    }
    loadData();
    setUserAnswers({});
  }, [level]);

  const playSpeech = (text: string) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "ja-JP";
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSelectAnswer = (questionId: string, optionIndex: number) => {
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-[#EADBCA] shadow-2xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#B99B62] uppercase tracking-wider mb-1">
            <BookOpen className="w-4 h-4" />
            <span>Kỹ Năng Đọc Hiểu • Dokkai Phân Tích Chuyên Sâu</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#34383D] font-serif">
            Luyện Đọc Hiểu JLPT {level}
          </h1>
          <p className="text-xs sm:text-sm text-[#666C73] mt-1">
            Rèn luyện kỹ năng nắm bắt ý chính, tra từ vựng trực tiếp và trả lời câu hỏi đọc hiểu
          </p>
        </div>

        {/* Level Switcher */}
        <div className="flex items-center gap-1.5 bg-[#FCFAF6] p-1.5 rounded-2xl border border-[#E2E3E4]">
          {(["N5", "N4", "N3", "N2"] as const).map((lvl) => (
            <button
              key={lvl}
              onClick={() => {
                setLevel(lvl);
                setUserAnswers({});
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

      {/* READING TOOLBAR: FURIGANA & TRANSLATION TOGGLES */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-[#EADBCA] shadow-2xs">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[#725B30]">Chế độ hiển thị bài đọc:</span>
          <button
            onClick={() => setShowFurigana(!showFurigana)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
              showFurigana
                ? "bg-[#B99B62] text-white border-[#A5874E]"
                : "bg-[#FCFAF6] text-[#666C73] border-[#E2E3E4] hover:bg-[#F6F2E9]"
            }`}
          >
            {showFurigana ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>Furigana (Phiên âm): {showFurigana ? "BẬT" : "TẮT"}</span>
          </button>

          <button
            onClick={() => setShowTranslation(!showTranslation)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
              showTranslation
                ? "bg-[#725B30] text-white border-[#594623]"
                : "bg-[#FCFAF6] text-[#666C73] border-[#E2E3E4] hover:bg-[#F6F2E9]"
            }`}
          >
            <Languages className="w-3.5 h-3.5" />
            <span>Bản dịch Tiếng Việt: {showTranslation ? "BẬT" : "TẮT"}</span>
          </button>
        </div>

        {selectedPassage && (
          <button
            onClick={() => playSpeech(selectedPassage.contentPlain)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FCFAF6] border border-[#D8C7A8] text-xs font-bold text-[#725B30] hover:bg-[#F6F2E9] cursor-pointer"
          >
            <Volume2 className="w-4 h-4 text-[#B99B62]" />
            <span>Nghe đọc toàn văn</span>
          </button>
        )}
      </div>

      {/* READING CONTENT & EXERCISES */}
      {selectedPassage ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT: PASSAGE TEXT & TRANSLATION */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EADBCA] shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-[#E2E3E4] pb-4">
                <h2 className="text-xl sm:text-2xl font-serif font-black text-[#34383D]">
                  {selectedPassage.title}
                </h2>
                <span className="px-3 py-1 bg-[#F6F2E9] text-[#725B30] text-xs font-bold rounded-xl border border-[#D8C7A8]">
                  JLPT {selectedPassage.level}
                </span>
              </div>

              {/* Japanese Passage (With or without furigana) */}
              <div className="prose max-w-none text-[#34383D] text-base sm:text-lg leading-loose font-serif">
                {showFurigana ? (
                  <div
                    dangerouslySetInnerHTML={{
                      __html: selectedPassage.contentWithFurigana,
                    }}
                    className="space-y-4"
                  />
                ) : (
                  <div className="space-y-4 whitespace-pre-line">
                    {selectedPassage.contentPlain}
                  </div>
                )}
              </div>

              {/* Translation section (Toggled) */}
              {showTranslation && (
                <div className="p-5 rounded-2xl bg-[#FCFAF6] border border-[#D8C7A8] space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#725B30]">
                    <Languages className="w-4 h-4 text-[#B99B62]" />
                    <span>Dịch nghĩa Tiếng Việt:</span>
                  </div>
                  <div className="text-xs sm:text-sm text-[#34383D] whitespace-pre-line leading-relaxed">
                    {selectedPassage.translationVi}
                  </div>
                </div>
              )}
            </div>

            {/* Vocabulary Breakdown Notes */}
            {selectedPassage.vocabularyNotes && selectedPassage.vocabularyNotes.length > 0 && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EADBCA] shadow-sm space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#725B30] flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#B99B62]" />
                  <span>Từ vựng trọng tâm trong bài:</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedPassage.vocabularyNotes.map((voc, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl bg-[#FCFAF6] border border-[#E2E3E4] flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-sm text-[#34383D] font-serif">
                          {voc.word}{" "}
                          <span className="text-xs text-[#B99B62] font-normal font-sans">
                            【{voc.reading}】
                          </span>
                        </div>
                        <div className="text-xs text-[#666C73] mt-0.5">{voc.meaning}</div>
                      </div>
                      <button
                        onClick={() => playSpeech(voc.word)}
                        className="p-1 text-[#666C73] hover:text-[#B99B62] cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: COMPREHENSION QUESTIONS */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EADBCA] shadow-sm space-y-6 sticky top-6">
              <div className="flex items-center gap-2 text-xs font-bold text-[#725B30] uppercase tracking-wider border-b border-[#E2E3E4] pb-4">
                <HelpCircle className="w-4 h-4 text-[#B99B62]" />
                <span>Câu hỏi đọc hiểu ({selectedPassage.questions.length} câu)</span>
              </div>

              <div className="space-y-6">
                {selectedPassage.questions.map((q, qIdx) => {
                  const userAnswer = userAnswers[q.id];
                  const hasAnswered = userAnswer !== undefined;

                  return (
                    <div key={q.id} className="space-y-3 p-4 rounded-2xl bg-[#FCFAF6] border border-[#E2E3E4]">
                      <div className="font-bold text-xs sm:text-sm text-[#34383D]">
                        Câu {qIdx + 1}: {q.questionText}
                      </div>

                      <div className="space-y-2">
                        {q.options.map((opt, oIdx) => {
                          const isChosen = userAnswer === oIdx;
                          const isCorrect = oIdx === q.correctIndex;

                          let optStyle =
                            "bg-white text-[#34383D] border-[#E2E3E4] hover:bg-[#F6F2E9]";
                          if (hasAnswered) {
                            if (isCorrect) {
                              optStyle =
                                "bg-[#EEF7F2] text-[#2E7D32] border-[#2E7D32] font-bold";
                            } else if (isChosen) {
                              optStyle = "bg-[#FDF2F2] text-[#D32F2F] border-[#D32F2F]";
                            }
                          }

                          return (
                            <button
                              key={oIdx}
                              onClick={() => handleSelectAnswer(q.id, oIdx)}
                              disabled={hasAnswered}
                              className={`w-full p-2.5 rounded-xl border text-left text-xs font-medium transition-all flex items-center justify-between cursor-pointer ${optStyle}`}
                            >
                              <span>
                                {oIdx + 1}. {opt}
                              </span>
                              {hasAnswered && isCorrect && (
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#2E7D32]" />
                              )}
                              {hasAnswered && isChosen && !isCorrect && (
                                <XCircle className="w-3.5 h-3.5 text-[#D32F2F]" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {hasAnswered && (
                        <div className="text-[11px] text-[#725B30] pt-2 border-t border-[#E2E3E4] leading-relaxed">
                          💡 <span className="font-bold">Giải thích đáp án:</span> {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#EADBCA] text-[#666C73]">
          Đang tải bài đọc...
        </div>
      )}
    </div>
  );
}
