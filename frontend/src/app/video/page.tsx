"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  PlayCircle,
  Sparkles,
  ArrowLeft,
  BookOpen,
  GraduationCap,
  Award,
  Video,
  Clock,
  Subtitles,
  Bookmark,
  CheckCircle2,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { InteractiveVideoLearning } from "@/components/InteractiveVideoLearning";

function VideoHubContent() {
  const searchParams = useSearchParams();
  const lessonId = searchParams.get("lessonId") || undefined;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <Navbar />

      <main className="flex-1 py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Top Hub Header Banner */}
          <div className="bg-[var(--surface)] frame rounded-none p-6 sm:p-10 border border-[var(--line)] shadow-sm relative overflow-hidden">
            <div className="max-w-3xl space-y-4 relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-none bg-[var(--ai)]/10 border border-[var(--ai)]/30 text-[var(--ai)] text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-[var(--ai)]" />
                <span>GIÁO TRÌNH ĐỘC QUYỀN • HẬU HUỲNH</span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-[var(--ink)] font-serif tracking-tight">
                SHADOWING &amp; VIDEO BÀI GIẢNG TƯƠNG TÁC
              </h1>

              <p className="text-sm sm:text-base text-[var(--ink-2)] leading-relaxed">
                Luyện nói và phản xạ tiếng Nhật qua các tình huống giao tiếp thực tế với hệ thống phụ đề song ngữ Nhật — Việt đồng bộ chính xác theo từng timestamp. Đặc biệt, bạn có thể <strong className="text-[var(--ink)]">nhấp chuột trực tiếp vào từ vựng trên video</strong> để tra nghĩa tức thì và lưu vào sổ ôn tập Flashcard SRS.
              </p>

              {/* Feature Highlights Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-2 text-xs font-semibold text-[var(--ink-2)]">
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-none bg-[var(--surface-2)] border border-[var(--line)] text-[var(--ink)]">
                  <Subtitles className="w-3.5 h-3.5 text-[var(--ai)]" />
                  Phụ đề song ngữ JP &amp; VI
                </span>
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-none bg-[var(--surface-2)] border border-[var(--line)] text-[var(--ink)]">
                  <Bookmark className="w-3.5 h-3.5 text-[var(--ai)]" />
                  Click tra từ vựng tức thì
                </span>
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-none bg-[var(--surface-2)] border border-[var(--line)] text-[var(--ink)]">
                  <Clock className="w-3.5 h-3.5 text-[var(--ai)]" />
                  Tốc độ tùy chỉnh 0.5x — 2.0x
                </span>
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-none bg-[var(--surface-2)] border border-[var(--line)] text-[var(--ink)]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Tự động lưu tiến độ học
                </span>
              </div>
            </div>

            {/* Decorative background watermark */}
            <div className="absolute right-4 -bottom-6 text-9xl font-serif font-black text-[var(--line)]/30 pointer-events-none select-none">
              動画
            </div>
          </div>

          {/* Interactive Video Classroom */}
          <InteractiveVideoLearning initialLessonId={lessonId} />
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function VideoLearningPublicPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F6F2E9] text-sm font-semibold text-[#666C73]">
          Đang tải lớp học video tương tác...
        </div>
      }
    >
      <VideoHubContent />
    </Suspense>
  );
}
