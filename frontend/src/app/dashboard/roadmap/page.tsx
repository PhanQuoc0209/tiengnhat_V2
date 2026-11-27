"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Map,
  CheckCircle2,
  Lock,
  Play,
  BookOpen,
  Sparkles,
  Award,
  Clock,
  ArrowRight,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

interface LessonStep {
  id: string;
  orderIndex: number;
  title: string;
  durationMinutes: number;
  status: "COMPLETED" | "IN_PROGRESS" | "LOCKED";
  vocabCount: number;
  kanjiCount: number;
  grammarCount: number;
}

interface Chapter {
  id: string;
  title: string;
  description: string;
  lessons: LessonStep[];
}

const ROADMAP_DATA: Record<string, Chapter[]> = {
  N5: [
    {
      id: "ch-1",
      title: "Chương 1: Khởi đầu vững chắc • Làm quen mặt chữ & Chào hỏi",
      description: "Nắm vững bảng chữ cái Hiragana, Katakana và các mẫu câu giao tiếp cơ bản nhất.",
      lessons: [
        {
          id: "les-n5-1",
          orderIndex: 1,
          title: "Bài 1: Giới thiệu bản thân & Chào hỏi thường ngày",
          durationMinutes: 45,
          status: "COMPLETED",
          vocabCount: 25,
          kanjiCount: 6,
          grammarCount: 4,
        },
        {
          id: "les-n5-2",
          orderIndex: 2,
          title: "Bài 2: Đồ vật xung quanh & Đại từ chỉ thị これ・それ・あれ",
          durationMinutes: 50,
          status: "IN_PROGRESS",
          vocabCount: 30,
          kanjiCount: 8,
          grammarCount: 3,
        },
        {
          id: "les-n5-3",
          orderIndex: 3,
          title: "Bài 3: Nơi chốn, phương hướng & Mua sắm cơ bản",
          durationMinutes: 55,
          status: "LOCKED",
          vocabCount: 28,
          kanjiCount: 8,
          grammarCount: 4,
        },
      ],
    },
    {
      id: "ch-2",
      title: "Chương 2: Thời gian, Động từ chỉ hành động & Đi lại",
      description: "Học cách nói giờ, ngày tháng, động từ chia theo các thì cơ bản.",
      lessons: [
        {
          id: "les-n5-4",
          orderIndex: 4,
          title: "Bài 4: Hỏi và nói giờ giấc, thời gian biểu hàng ngày",
          durationMinutes: 50,
          status: "LOCKED",
          vocabCount: 32,
          kanjiCount: 10,
          grammarCount: 4,
        },
        {
          id: "les-n5-5",
          orderIndex: 5,
          title: "Bài 5: Đi lại bằng phương tiện gì, đi đâu với ai",
          durationMinutes: 45,
          status: "LOCKED",
          vocabCount: 26,
          kanjiCount: 8,
          grammarCount: 3,
        },
      ],
    },
  ],
  N4: [
    {
      id: "ch-n4-1",
      title: "Chương 1: Thể thông thường & Cách diễn đạt nguyên nhân",
      description: "Chuyển giao từ sơ cấp N5 lên trung cấp sơ với văn phong tự nhiên.",
      lessons: [
        {
          id: "les-n4-1",
          orderIndex: 26,
          title: "Bài 26: Thể thông thường và cấu trúc ～んです",
          durationMinutes: 55,
          status: "IN_PROGRESS",
          vocabCount: 35,
          kanjiCount: 12,
          grammarCount: 5,
        },
      ],
    },
  ],
  N3: [
    {
      id: "ch-n3-1",
      title: "Chương 1: Ngữ pháp trung cấp N3 • Diễn đạt cảm xúc và suy đoán",
      description: "Luyện đọc văn bản dài và nắm vững các liên từ nối câu chuyên sâu.",
      lessons: [
        {
          id: "les-n3-1",
          orderIndex: 1,
          title: "Bài 1: Phán đoán và diễn đạt ý định nâng cao",
          durationMinutes: 60,
          status: "IN_PROGRESS",
          vocabCount: 40,
          kanjiCount: 15,
          grammarCount: 6,
        },
      ],
    },
  ],
  N2: [
    {
      id: "ch-n2-1",
      title: "Chương 1: Văn phong trang trọng & Tiếng Nhật thương mại",
      description: "Chuẩn bị cho môi trường làm việc công ty Nhật và kỳ thi JLPT N2.",
      lessons: [
        {
          id: "les-n2-1",
          orderIndex: 1,
          title: "Bài 1: Kính ngữ thương mại và cách viết email",
          durationMinutes: 65,
          status: "IN_PROGRESS",
          vocabCount: 45,
          kanjiCount: 20,
          grammarCount: 5,
        },
      ],
    },
  ],
};

export default function RoadmapPage() {
  const { user } = useAuth();
  const currentLevel = (user?.profile?.targetLevel || "N5") as "N5" | "N4" | "N3" | "N2";
  const [level, setLevel] = useState<"N5" | "N4" | "N3" | "N2">(currentLevel);

  const chapters = ROADMAP_DATA[level] || ROADMAP_DATA.N5;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-[#EADBCA] shadow-2xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#B99B62] uppercase tracking-wider mb-1">
            <Map className="w-4 h-4" />
            <span>Lộ Trình Học Chi Tiết • Từng Bước Chinh Phục JLPT</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#34383D] font-serif">
            Lộ Trình Cấp Độ {level}
          </h1>
          <p className="text-xs sm:text-sm text-[#666C73] mt-1">
            Theo dõi từng bài giảng, hoàn thành tuần tự để mở khóa các bài học tiếp theo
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

      {/* ROADMAP CHAPTERS LIST */}
      <div className="space-y-6">
        {chapters.map((ch, chIdx) => (
          <div
            key={ch.id}
            className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EADBCA] shadow-sm space-y-6"
          >
            {/* Chapter Header */}
            <div className="border-b border-[#E2E3E4] pb-4">
              <span className="text-xs font-bold text-[#B99B62] uppercase tracking-wider block">
                Phần {chIdx + 1}
              </span>
              <h2 className="text-xl font-bold font-serif text-[#34383D] mt-1">{ch.title}</h2>
              <p className="text-xs sm:text-sm text-[#666C73] mt-1">{ch.description}</p>
            </div>

            {/* Lessons Timeline */}
            <div className="space-y-4">
              {ch.lessons.map((lesson) => {
                const isCompleted = lesson.status === "COMPLETED";
                const isInProgress = lesson.status === "IN_PROGRESS";
                const isLocked = lesson.status === "LOCKED";

                return (
                  <div
                    key={lesson.id}
                    className={`p-5 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                      isInProgress
                        ? "bg-[#FCFAF6] border-[#B99B62] shadow-xs"
                        : isCompleted
                        ? "bg-white border-[#2E7D32]/30"
                        : "bg-[#FCFAF6]/60 border-[#E2E3E4] opacity-60"
                    }`}
                  >
                    <div className="flex items-start sm:items-center gap-4">
                      {/* Status Icon */}
                      <div
                        className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                          isCompleted
                            ? "bg-[#EEF7F2] text-[#2E7D32]"
                            : isInProgress
                            ? "bg-[#B99B62] text-white shadow-xs"
                            : "bg-[#E2E3E4] text-[#666C73]"
                        }`}
                      >
                        {isCompleted && <CheckCircle2 className="w-5 h-5" />}
                        {isInProgress && <Play className="w-5 h-5 fill-current ml-0.5" />}
                        {isLocked && <Lock className="w-4 h-4" />}
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#725B30]">
                            Bài {lesson.orderIndex}
                          </span>
                          {isInProgress && (
                            <span className="px-2 py-0.5 bg-[#B99B62]/10 text-[#725B30] text-[10px] font-extrabold rounded-md">
                              Đang học
                            </span>
                          )}
                          {isCompleted && (
                            <span className="px-2 py-0.5 bg-[#EEF7F2] text-[#2E7D32] text-[10px] font-extrabold rounded-md">
                              Đã hoàn thành
                            </span>
                          )}
                        </div>

                        <h3 className="text-base font-bold text-[#34383D] font-serif">
                          {lesson.title}
                        </h3>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-[#666C73] pt-0.5">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {lesson.durationMinutes} phút
                          </span>
                          <span>•</span>
                          <span>{lesson.vocabCount} từ vựng</span>
                          <span>•</span>
                          <span>{lesson.kanjiCount} Kanji</span>
                          <span>•</span>
                          <span>{lesson.grammarCount} mẫu câu</span>
                        </div>
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="w-full sm:w-auto flex justify-end">
                      {isLocked ? (
                        <button
                          disabled
                          className="px-4 py-2 rounded-xl bg-[#E2E3E4] text-xs font-bold text-[#666C73] cursor-not-allowed flex items-center gap-1.5"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          <span>Chưa mở khóa</span>
                        </button>
                      ) : (
                        <Link
                          href="/dashboard/vocabulary"
                          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs ${
                            isInProgress
                              ? "bg-[#B99B62] hover:bg-[#A5874E] text-white"
                              : "bg-white border border-[#D8C7A8] text-[#725B30] hover:bg-[#F6F2E9]"
                          }`}
                        >
                          <span>{isCompleted ? "Ôn tập lại" : "Tiếp tục học"}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
