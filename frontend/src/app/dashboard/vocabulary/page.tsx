"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { BookOpen, Sparkles, Filter } from "lucide-react";
import { fetchApi } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import {
  PageHeader,
  SearchInput,
  VocabularyCard,
  CardSkeleton,
  EmptyState,
} from "@/components/ui";

export interface VocabItem {
  id: string;
  word: string;
  readingHiragana: string;
  romaji?: string;
  hanViet?: string;
  meaningVi: string;
  partOfSpeech?: string;
  exampleJp?: string;
  exampleVi?: string;
  status?: string;
}

const FALLBACK_VOCAB: VocabItem[] = [
  {
    id: "v-1",
    word: "私",
    readingHiragana: "わたし",
    romaji: "watashi",
    hanViet: "TƯ",
    meaningVi: "Tôi, bản thân tôi",
    partOfSpeech: "Đại từ",
    exampleJp: "私[わたし]はベトナム人[じん]です。",
    exampleVi: "Tôi là người Việt Nam.",
    status: "MASTERED",
  },
  {
    id: "v-2",
    word: "学生",
    readingHiragana: "がくせい",
    romaji: "gakusei",
    hanViet: "HỌC SINH",
    meaningVi: "Học sinh, sinh viên",
    partOfSpeech: "Danh từ",
    exampleJp: "アンさんは学生[がくせい]です。",
    exampleVi: "Bạn An là học sinh.",
    status: "LEARNING",
  },
  {
    id: "v-3",
    word: "先生",
    readingHiragana: "せんせい",
    romaji: "sensei",
    hanViet: "TIÊN SINH",
    meaningVi: "Thầy giáo, cô giáo, bác sĩ",
    partOfSpeech: "Danh từ",
    exampleJp: "ホウ先生[せんせい]は日本語[にほんご]を教[おし]えます。",
    exampleVi: "Thầy giáo Hậu dạy tiếng Nhật.",
    status: "MASTERED",
  },
  {
    id: "v-4",
    word: "日本",
    readingHiragana: "にほん",
    romaji: "nihon",
    hanViet: "NHẬT BẢN",
    meaningVi: "Nước Nhật, Nhật Bản",
    partOfSpeech: "Danh từ riêng",
    exampleJp: "日本[にほん]へ行[い]きたいです。",
    exampleVi: "Tôi muốn đi Nhật Bản.",
    status: "NOT_LEARNED",
  },
  {
    id: "v-5",
    word: "勉強",
    readingHiragana: "べんきょう",
    romaji: "benkyou",
    hanViet: "MIỄN CƯỠNG",
    meaningVi: "Sự học tập, nghiên cứu",
    partOfSpeech: "Danh từ / Động từ",
    exampleJp: "毎日[まいにち]日本語[にほんご]を勉強[べんきょう]します。",
    exampleVi: "Mỗi ngày tôi đều học tiếng Nhật.",
    status: "NEEDS_REVIEW",
  },
  {
    id: "v-6",
    word: "友達",
    readingHiragana: "ともだち",
    romaji: "tomodachi",
    hanViet: "HỮU ĐẠT",
    meaningVi: "Bạn bè",
    partOfSpeech: "Danh từ",
    exampleJp: "田中[たなか]さんは私[わたし]の友達[ともだち]です。",
    exampleVi: "Anh Tanaka là bạn của tôi.",
    status: "LEARNING",
  },
];

export default function VocabularyPage() {
  const { user } = useAuth();
  const [level, setLevel] = useState<"N5" | "N4" | "N3" | "N2">(
    (user?.profile?.targetLevel as "N5" | "N4" | "N3" | "N2") || "N5"
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [vocabList, setVocabList] = useState<VocabItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [bookmarks, setBookmarks] = useState<Record<string, boolean>>({});

  useEffect(() => {
    async function loadVocab() {
      setLoading(true);
      try {
        const res = await fetchApi<VocabItem[]>(
          `/learning/vocabulary/my?level=${level}${searchTerm ? `&search=${encodeURIComponent(searchTerm)}` : ""}`
        );
        if (Array.isArray(res) && res.length > 0) {
          setVocabList(res);
        } else {
          setVocabList(FALLBACK_VOCAB);
        }
      } catch {
        setVocabList(FALLBACK_VOCAB);
      } finally {
        setLoading(false);
      }
    }

    loadVocab();
  }, [level, searchTerm]);

  const toggleBookmark = (id: string) => {
    setBookmarks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredList = vocabList.filter((v) => {
    if (statusFilter === "ALL") return true;
    return v.status === statusFilter;
  });

  const mapLearningState = (st?: string): "UNLEARNED" | "LEARNING" | "MASTERED" | "REVIEW_NEEDED" => {
    if (st === "MASTERED") return "MASTERED";
    if (st === "LEARNING") return "LEARNING";
    if (st === "NEEDS_REVIEW") return "REVIEW_NEEDED";
    return "UNLEARNED";
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* HEADER SECTION */}
      <PageHeader
        tag="TỪ VỰNG JLPT"
        role="STUDENT"
        title={`Kho Từ Vựng Tiếng Nhật JLPT ${level}`}
        subtitle="Gồm chữ Hán, Hiragana, âm Hán Việt, nghĩa ngữ cảnh và phát âm bản xứ"
        breadcrumbs={[
          { label: "Bàn học", href: "/dashboard" },
          { label: "Từ vựng" },
        ]}
        actions={
          <Link
            href="/dashboard/flashcard"
            className="px-5 py-2.5 text-xs font-semibold text-white bg-[#B99B62] hover:bg-[#A5874E] rounded-xl shadow-2xs transition-all flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Luyện Flashcard SRS
          </Link>
        }
      />

      {/* FILTER & TOOLBAR */}
      <div className="bg-white rounded-3xl p-5 border border-[#EADBCA] shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {/* Search Input */}
          <div className="flex-1 w-full">
            <SearchInput
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Tìm theo chữ Hán, Hiragana, âm Hán Việt hoặc nghĩa tiếng Việt..."
            />
          </div>

          {/* Level Switcher */}
          <div className="flex items-center gap-1.5 bg-[#FCFAF6] p-1.5 rounded-2xl border border-[#EADBCA] shrink-0">
            <span className="text-[11px] font-bold text-[#725B30] uppercase px-2">Cấp độ:</span>
            {(["N5", "N4", "N3", "N2"] as const).map((l) => (
              <button
                key={l}
                onClick={() => setLevel(l)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  level === l
                    ? "bg-[#B99B62] text-white shadow-2xs"
                    : "text-[#666C73] hover:text-[#34383D] hover:bg-white"
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* Status Filter Badges */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs border-t border-[#FCFAF6] pt-3">
          <span className="text-[#725B30] text-[11px] font-bold shrink-0 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-[#B99B62]" />
            Trạng thái:
          </span>
          {[
            { key: "ALL", label: "Tất cả" },
            { key: "MASTERED", label: "Đã thuộc" },
            { key: "LEARNING", label: "Đang học" },
            { key: "NEEDS_REVIEW", label: "Cần ôn tập" },
            { key: "NOT_LEARNED", label: "Chưa học" },
          ].map((st) => (
            <button
              key={st.key}
              onClick={() => setStatusFilter(st.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                statusFilter === st.key
                  ? "bg-[#B99B62] text-white shadow-2xs"
                  : "bg-[#FCFAF6] text-[#666C73] hover:bg-[#F6F2E9] border border-[#EADBCA]"
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* VOCABULARY CARDS LIST */}
      <div className="space-y-4">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : filteredList.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="w-7 h-7" />}
            title="Không tìm thấy từ vựng phù hợp"
            description="Không có từ vựng nào khớp với bộ lọc hoặc từ khóa tìm kiếm của bạn."
            action={
              <button
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("ALL");
                }}
                className="px-4 py-2 rounded-xl bg-[#B99B62] text-white text-xs font-bold hover:bg-[#A5874E] cursor-pointer shadow-2xs transition-all"
              >
                Đặt lại bộ lọc
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredList.map((item) => (
              <VocabularyCard
                key={item.id}
                data={{
                  id: item.id,
                  word: item.word,
                  readingHiragana: item.readingHiragana,
                  romaji: item.romaji,
                  hanViet: item.hanViet,
                  meaningVi: item.meaningVi,
                  partOfSpeech: item.partOfSpeech,
                  exampleJp: item.exampleJp,
                  exampleVi: item.exampleVi,
                  level: level,
                  learningState: mapLearningState(item.status),
                  isBookmarked: !!bookmarks[item.id],
                }}
                onToggleBookmark={(id) => toggleBookmark(id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
