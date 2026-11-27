"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Headphones,
  Play,
  Pause,
  RotateCcw,
  FastForward,
  Rewind,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Volume2,
  FileText,
  Clock,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import { fetchApi } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

export interface ListeningExercise {
  id: string;
  title: string;
  level: "N5" | "N4" | "N3" | "N2";
  audioUrl?: string;
  dialogueScript: string;
  dialogueScriptVi: string;
  questions: {
    id: string;
    questionText: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
}

const FALLBACK_LISTENING: Record<string, ListeningExercise[]> = {
  N5: [
    {
      id: "lis-n5-1",
      title: "Bài nghe 1: Đặt câu hỏi hỏi đường tại ga tàu",
      level: "N5",
      dialogueScript: `男の人：すみません、この電車は新宿へ行きますか。\n女の人：いいえ、行きませんよ。新宿なら、向かいの３番線の電車に乗ってください。\n男の人：向かいの３番線ですね。どうもありがとうございます。\n女の人：いいえ、気をつけて。`,
      dialogueScriptVi: `Người nam: Xin lỗi, chuyến tàu này có đi Shinjuku không ạ?\nNgười nữ: Không, tàu này không đi đâu. Nếu đi Shinjuku thì bạn hãy sang tàu ở đường ray số 3 đối diện nhé.\nNgười nam: Đường ray số 3 đối diện đúng không ạ. Cảm ơn bạn rất nhiều!\nNgười nữ: Không có gì, chúc bạn đi cẩn thận.`,
      questions: [
        {
          id: "lq1",
          questionText: "男の人はどの電車に乗らなければなりませんか。(Người nam phải lên tàu nào?)",
          options: [
            "この電車 (Chuyến tàu này)",
            "向かいの３番線の電車 (Tàu ở đường ray số 3 đối diện)",
            "１番線の電車 (Tàu ở đường ray số 1)",
            "次の日の電車 (Tàu ngày hôm sau)",
          ],
          correctIndex: 1,
          explanation: "Người phụ nữ hướng dẫn rõ: '向かいの３番線の電車に乗ってください' (Hãy đi chuyến tàu số 3 đối diện).",
        },
      ],
    },
    {
      id: "lis-n5-2",
      title: "Bài nghe 2: Hẹn giờ gặp mặt",
      level: "N5",
      dialogueScript: `A：あした、何時に会いましょうか。\nB：ええと、１０時はどうですか。\nA：すみません、１０時はちょっと…。１１時でもいいですか。\nB：はい、じゃあ１１時に駅の改札の前で。`,
      dialogueScriptVi: `A: Ngày mai chúng mình gặp nhau lúc mấy giờ nhỉ?\nB: Ừm, 10 giờ thì thế nào?\nA: Xin lỗi, 10 giờ thì hơi kẹt... 11 giờ có được không?\nB: Vâng, vậy thì 11 giờ trước cửa soát vé của nhà ga nhé.`,
      questions: [
        {
          id: "lq2",
          questionText: "二人は何時に会いますか。(Hai người sẽ gặp nhau lúc mấy giờ?)",
          options: ["９時", "１０時", "１１時", "１２時"],
          correctIndex: 2,
          explanation: "Sau khi thảo luận, hai người thống nhất gặp lúc 11 giờ (１１時).",
        },
      ],
    },
  ],
  N4: [
    {
      id: "lis-n4-1",
      title: "Bài nghe N4: Trao đổi công việc tại văn phòng",
      level: "N4",
      dialogueScript: `課長：山田さん、昨日の会議の資料はもうできましたか。\n山田：はい、もう印刷してデスクの上に置いてあります。\n課長：ありがとう。じゃあ午後１時からのクライアントとの打ち合わせに持ってきてください。`,
      dialogueScriptVi: `Trưởng phòng: Anh Yamada, tài liệu cuộc họp hôm qua đã làm xong chưa?\nYamada: Dạ rồi, tôi đã in ra và để sẵn trên bàn của trưởng phòng rồi ạ.\nTrưởng phòng: Cảm ơn nhé. Vậy cuộc họp với khách lúc 1h chiều anh mang theo nhé.`,
      questions: [
        {
          id: "lq-n4-1",
          questionText: "山田さんは午後１時に何をしなければなりませんか。",
          options: [
            "資料を新しく作成する",
            "会議の資料を打ち合わせに持参する",
            "クライアントに電話をかける",
            "帰宅する",
          ],
          correctIndex: 1,
          explanation: "Trưởng phòng dặn mang tài liệu tới cuộc họp lúc 1h chiều.",
        },
      ],
    },
  ],
  N3: [
    {
      id: "lis-n3-1",
      title: "Bài nghe N3: Thông báo trên đài phát thanh nhà ga",
      level: "N3",
      dialogueScript: `駅員：お客様にお知らせいたします。ただいま強風の影響により、中央線は運転を見合わせております。運転再開の見込みは午後２時頃となっております。`,
      dialogueScriptVi: `Nhân viên nhà ga: Xin trân trọng thông báo tới quý khách. Hiện nay do ảnh hưởng của gió mạnh, tuyến tàu Chuo Line đang tạm ngừng hoạt động. Dự kiến tàu sẽ chạy lại vào khoảng 2 giờ chiều.`,
      questions: [
        {
          id: "lq-n3-1",
          questionText: "中央線が止まっている理由は何ですか。",
          options: ["大雪のため", "強風のため", "停電のため", "事故のため"],
          correctIndex: 1,
          explanation: "Nhân viên thông báo lý do là '強風の影響' (Do ảnh hưởng gió mạnh).",
        },
      ],
    },
  ],
  N2: [
    {
      id: "lis-n2-1",
      title: "Bài nghe N2: Phỏng vấn chuyên gia kinh tế",
      level: "N2",
      dialogueScript: `インタビュアー：今後の円安傾向は国内産業にどのような影響をもたらすとお考えでしょうか。\n専門家：輸出企業にとっては一時的な追い風となる一方で、輸入原材料の高騰による中小企業の経営圧迫が懸念されます。`,
      dialogueScriptVi: `Người phỏng vấn: Ông nhận định thế nào về tác động của xu hướng đồng Yên giảm giá đối với nền công nghiệp trong nước?\nChuyên gia: Đối với các doanh nghiệp xuất khẩu, đây tạm thời là thuận lợi; tuy nhiên việc chi phí nguyên liệu nhập khẩu tăng cao đang dấy lên lo ngại gây áp lực lên hoạt động của các doanh nghiệp vừa và nhỏ.`,
      questions: [
        {
          id: "lq-n2-1",
          questionText: "専門家が特に懸念している点は何ですか。",
          options: [
            "観光客の減少",
            "輸入原材料高騰による中小企業の経営圧迫",
            "円高による輸出企業の衰退",
            "国内消費の過熱",
          ],
          correctIndex: 1,
          explanation: "Chuyên gia lo ngại về chi phí nguyên liệu nhập khẩu làm ảnh hưởng tới DN vừa và nhỏ.",
        },
      ],
    },
  ],
};

export default function ListeningPage() {
  const { user } = useAuth();
  const currentLevel = (user?.profile?.targetLevel || "N5") as "N5" | "N4" | "N3" | "N2";
  const [level, setLevel] = useState<"N5" | "N4" | "N3" | "N2">(currentLevel);

  const [exercises, setExercises] = useState<ListeningExercise[]>([]);
  const [selectedEx, setSelectedEx] = useState<ListeningExercise | null>(null);

  // Audio Player State
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);
  const [showTranscript, setShowTranscript] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetchApi<any[]>(`/learning/listening?level=${level}`);
        if (res && Array.isArray(res) && res.length > 0) {
          const mapped: ListeningExercise[] = res.map((item) => ({
            id: item.id,
            title: item.title,
            level: level,
            audioUrl: item.audioUrl,
            dialogueScript: item.transcript || item.dialogueScript || "",
            dialogueScriptVi: item.translationVi || "",
            questions: item.questionsJson || [],
          }));
          setExercises(mapped);
          setSelectedEx(mapped[0]);
        } else {
          const fallback = FALLBACK_LISTENING[level] || FALLBACK_LISTENING.N5;
          setExercises(fallback);
          setSelectedEx(fallback[0]);
        }
      } catch (e) {
        const fallback = FALLBACK_LISTENING[level] || FALLBACK_LISTENING.N5;
        setExercises(fallback);
        setSelectedEx(fallback[0]);
      }
    }
    loadData();
    setIsPlaying(false);
    setShowTranscript(false);
    setShowTranslation(false);
    setUserAnswers({});
  }, [level]);

  // Audio Controller with Web Speech Synthesis
  const handleTogglePlay = () => {
    if (!selectedEx) return;

    if (isPlaying) {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      setIsPlaying(false);
    } else {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(selectedEx.dialogueScript);
        utterance.lang = "ja-JP";
        utterance.rate = playbackRate;
        utterance.onend = () => setIsPlaying(false);
        utterance.onerror = () => setIsPlaying(false);
        window.speechSynthesis.speak(utterance);
        setIsPlaying(true);
      }
    }
  };

  const handleRateChange = (rate: number) => {
    setPlaybackRate(rate);
    if (isPlaying) {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        if (selectedEx) {
          const utterance = new SpeechSynthesisUtterance(selectedEx.dialogueScript);
          utterance.lang = "ja-JP";
          utterance.rate = rate;
          utterance.onend = () => setIsPlaying(false);
          utterance.onerror = () => setIsPlaying(false);
          window.speechSynthesis.speak(utterance);
        }
      }
    }
  };

  const handleSelectAnswer = (qId: string, optIdx: number) => {
    setUserAnswers((prev) => ({
      ...prev,
      [qId]: optIdx,
    }));
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-[#EADBCA] shadow-2xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#B99B62] uppercase tracking-wider mb-1">
            <Headphones className="w-4 h-4" />
            <span>Kỹ Năng Nghe Hiểu • Choukai JLPT Chuẩn Giọng Bản Xứ</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#34383D] font-serif">
            Luyện Nghe Hiểu JLPT {level}
          </h1>
          <p className="text-xs sm:text-sm text-[#666C73] mt-1">
            Luyện tai với ngữ điệu tự nhiên, điều chỉnh tốc độ nghe và tra transcript đối chiếu
          </p>
        </div>

        {/* Level Switcher */}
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
      </div>

      {/* EXERCISE SELECTOR TABS */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-[#EADBCA]">
        {exercises.map((ex, idx) => (
          <button
            key={ex.id}
            onClick={() => {
              if (isPlaying && "speechSynthesis" in window) {
                window.speechSynthesis.cancel();
              }
              setIsPlaying(false);
              setSelectedEx(ex);
              setShowTranscript(false);
              setShowTranslation(false);
              setUserAnswers({});
            }}
            className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
              selectedEx?.id === ex.id
                ? "bg-[#B99B62] text-white shadow-2xs"
                : "bg-white text-[#666C73] hover:bg-[#F6F2E9] border border-[#E2E3E4]"
            }`}
          >
            {ex.title}
          </button>
        ))}
      </div>

      {/* MAIN LISTENING WORKSPACE */}
      {selectedEx && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT: AUDIO PLAYER CARD & TRANSCRIPT ACCORDION */}
          <div className="lg:col-span-7 space-y-6">
            {/* AUDIO CONSOLE */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EADBCA] shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-[#E2E3E4] pb-4">
                <div>
                  <span className="px-3 py-1 bg-[#F6F2E9] text-[#725B30] text-xs font-bold rounded-xl border border-[#D8C7A8]">
                    Hội thoại JLPT {level}
                  </span>
                  <h2 className="text-xl font-bold font-serif text-[#34383D] mt-2">
                    {selectedEx.title}
                  </h2>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-[#FCFAF6] border border-[#D8C7A8] flex items-center justify-center text-[#B99B62]">
                  <Headphones className="w-6 h-6" />
                </div>
              </div>

              {/* Player Waveform Animation & Playback Controls */}
              <div className="p-6 rounded-2xl bg-[#FCFAF6] border border-[#E2E3E4] space-y-6">
                {/* Visualizer bar */}
                <div className="flex items-center justify-center gap-1.5 h-12">
                  {[24, 40, 16, 52, 32, 60, 28, 48, 20, 56, 36, 64, 24, 44, 30].map(
                    (h, i) => (
                      <div
                        key={i}
                        className={`w-1.5 rounded-full transition-all duration-300 ${
                          isPlaying ? "bg-[#B99B62] animate-pulse" : "bg-[#D8C7A8]"
                        }`}
                        style={{ height: isPlaying ? `${h}px` : "12px" }}
                      />
                    )
                  )}
                </div>

                {/* Main Action Buttons */}
                <div className="flex items-center justify-center gap-4">
                  {/* Play / Pause Main CTA */}
                  <button
                    onClick={handleTogglePlay}
                    className="w-16 h-16 rounded-full bg-[#B99B62] hover:bg-[#A5874E] text-white flex items-center justify-center shadow-md transition-all cursor-pointer scale-100 hover:scale-105 active:scale-95"
                  >
                    {isPlaying ? <Pause className="w-7 h-7" /> : <Play className="w-7 h-7 ml-1" />}
                  </button>
                </div>

                {/* Speed Controls */}
                <div className="flex items-center justify-center gap-2 pt-2 border-t border-[#E2E3E4]">
                  <span className="text-xs text-[#666C73] font-bold mr-1">Tốc độ:</span>
                  {[0.8, 1.0, 1.2].map((rate) => (
                    <button
                      key={rate}
                      onClick={() => handleRateChange(rate)}
                      className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                        playbackRate === rate
                          ? "bg-[#725B30] text-white border-[#594623]"
                          : "bg-white text-[#666C73] border-[#E2E3E4] hover:bg-[#F6F2E9]"
                      }`}
                    >
                      {rate}x
                    </button>
                  ))}
                </div>
              </div>

              {/* Reveal Transcript Toggles */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => setShowTranscript(!showTranscript)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                    showTranscript
                      ? "bg-[#B99B62] text-white border-[#A5874E]"
                      : "bg-[#FCFAF6] text-[#666C73] border-[#E2E3E4] hover:bg-[#F6F2E9]"
                  }`}
                >
                  {showTranscript ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  <span>Transcript Tiếng Nhật</span>
                </button>

                {showTranscript && (
                  <button
                    onClick={() => setShowTranslation(!showTranslation)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                      showTranslation
                        ? "bg-[#725B30] text-white border-[#594623]"
                        : "bg-[#FCFAF6] text-[#666C73] border-[#E2E3E4] hover:bg-[#F6F2E9]"
                    }`}
                  >
                    <FileText className="w-4 h-4" />
                    <span>Dịch nghĩa Tiếng Việt</span>
                  </button>
                )}
              </div>

              {/* Transcript Drawer */}
              {showTranscript && (
                <div className="p-5 rounded-2xl bg-[#FCFAF6] border border-[#D8C7A8] space-y-4 animate-in fade-in">
                  <div className="text-xs font-bold text-[#725B30] uppercase tracking-wider">
                    Lời thoại tiếng Nhật:
                  </div>
                  <div className="text-sm sm:text-base font-serif text-[#34383D] whitespace-pre-line leading-loose">
                    {selectedEx.dialogueScript}
                  </div>

                  {showTranslation && (
                    <div className="pt-4 border-t border-[#E2E3E4] space-y-2">
                      <div className="text-xs font-bold text-[#725B30] uppercase tracking-wider">
                        Bản dịch Tiếng Việt:
                      </div>
                      <div className="text-xs sm:text-sm text-[#666C73] whitespace-pre-line leading-relaxed">
                        {selectedEx.dialogueScriptVi}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: COMPREHENSION QUESTIONS */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EADBCA] shadow-sm space-y-6 sticky top-6">
              <div className="flex items-center gap-2 text-xs font-bold text-[#725B30] uppercase tracking-wider border-b border-[#E2E3E4] pb-4">
                <HelpCircle className="w-4 h-4 text-[#B99B62]" />
                <span>Câu hỏi trắc nghiệm sau bài nghe</span>
              </div>

              <div className="space-y-6">
                {selectedEx.questions.map((q, qIdx) => {
                  const userAnswer = userAnswers[q.id];
                  const hasAnswered = userAnswer !== undefined;

                  return (
                    <div
                      key={q.id}
                      className="space-y-3 p-4 rounded-2xl bg-[#FCFAF6] border border-[#E2E3E4]"
                    >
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
                          💡 <span className="font-bold">Giải thích:</span> {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
