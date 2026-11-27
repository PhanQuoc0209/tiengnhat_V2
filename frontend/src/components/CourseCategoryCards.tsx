"use client";

import React from "react";
import Link from "next/link";
import {
  BookOpen,
  Sparkles,
  FileText,
  Target,
  PlayCircle,
  Award,
  ArrowRight,
  Lock,
  Clock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useEnrollments } from "@/hooks/useEnrollments";
import { useAuth } from "@/contexts/AuthContext";

interface CourseCategoryCardsProps {
  courseId: string;
  courseLevel: string; // e.g. "N5", "N4", "N3", "N2"
  courseSlug: string;
  courseTitle: string;
}

interface CategoryItem {
  id: string;
  title: string;
  sub: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  tag: string;
}

export function CourseCategoryCards({
  courseId,
  courseLevel,
}: CourseCategoryCardsProps) {
  const { user } = useAuth();
  const { getCourseStatus, getLevelStatus, loading } = useEnrollments();

  const isTeacherOrAdmin = user?.role === "TEACHER" || user?.role === "ADMIN";
  const courseStatus = getCourseStatus(courseId);
  const levelStatus = getLevelStatus(courseLevel);

  // Status hierarchy: if courseStatus is APPROVED or levelStatus is APPROVED or user is Teacher
  const effectiveStatus = isTeacherOrAdmin
    ? "APPROVED"
    : courseStatus !== "NOT_ENROLLED"
      ? courseStatus
      : levelStatus;

  const isApproved = effectiveStatus === "APPROVED";
  const isPending = effectiveStatus === "PENDING";
  const isRejected = effectiveStatus === "REJECTED";

  const categories: CategoryItem[] = [
    {
      id: "vocab",
      title: `Từ Vựng ${courseLevel}`,
      sub: "Flashcards SRS, trắc nghiệm phản xạ, luyện gõ & chép chính tả",
      href: `/tuvung?level=${courseLevel}`,
      icon: BookOpen,
      tag: "Tango",
    },
    {
      id: "kanji",
      title: `Chữ Hán ${courseLevel}`,
      sub: "Bộ thủ, hình ảnh liên tưởng, thứ tự nét & bảng chữ Mễ",
      href: `/kanji?level=${courseLevel}`,
      icon: Sparkles,
      tag: "Kanji",
    },
    {
      id: "grammar",
      title: `Ngữ Pháp ${courseLevel}`,
      sub: "Mẫu câu Minna no Nihongo, giải thích cấu trúc & câu ví dụ",
      href: `/nguphap?level=${courseLevel}`,
      icon: FileText,
      tag: "Bunpou",
    },
    {
      id: "reading",
      title: `Đọc Hiểu ${courseLevel}`,
      sub: "Đoản văn, trung văn và bài tập tìm kiếm thông tin",
      href: `/dochieu?level=${courseLevel}`,
      icon: Target,
      tag: "Dokkai",
    },
    {
      id: "listening",
      title: `Nghe Hiểu ${courseLevel}`,
      sub: "Mondai 1, 2, 3 chuẩn đề thi JLPT với audio giọng bản xứ",
      href: `/nghehieu?level=${courseLevel}`,
      icon: PlayCircle,
      tag: "Choukai",
    },
    {
      id: "exam",
      title: `Luyện Đề ${courseLevel}`,
      sub: "Đề thi thử online bám sát cấu trúc JLPT có đồng hồ bấm giờ",
      href: `/luyende?level=${courseLevel}`,
      icon: Award,
      tag: "Mock Exam",
    },
  ];

  return (
    <div className="bg-[var(--surface)] frame rounded-none p-8 border border-[var(--line)] shadow-2xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[var(--ink)] flex items-center gap-2 font-serif">
            <Sparkles className="w-5 h-5 text-[var(--ai)]" />
            6 Chuyên đề học tập trọng tâm cấp độ {courseLevel}
          </h2>
          <p className="text-xs text-[var(--ink-2)] mt-1">
            Toàn bộ tài liệu, flashcards, bài tập và trắc nghiệm tương tác bám sát đề thi JLPT
          </p>
        </div>

        {/* Global Enrollment Status Banner Badge */}
        {!loading && (
          <div className="shrink-0">
            {isApproved ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-none bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Đã mở khóa toàn bộ chuyên đề</span>
              </span>
            ) : isPending ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-none bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-xs font-bold animate-pulse">
                <Clock className="w-3.5 h-3.5" />
                <span>Đang chờ Hậu Huỳnh duyệt đơn</span>
              </span>
            ) : isRejected ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-none bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 text-xs font-bold">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Đơn chưa được duyệt</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-none bg-[var(--surface-2)] text-[var(--ink-2)] border border-[var(--line)] text-xs font-bold">
                <Lock className="w-3.5 h-3.5" />
                <span>Chưa đăng ký khóa học</span>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Grid of 6 Category Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => {
          const Icon = cat.icon;
          return (
            <Link
              key={cat.id}
              href={cat.href}
              className={`p-5 rounded-none border transition-all group flex flex-col justify-between space-y-3 cursor-pointer ${
                isApproved
                  ? "bg-[var(--surface-2)] border-[var(--line)] hover:border-[var(--ai)] hover:bg-[var(--surface)] hover:shadow-md"
                  : isPending
                    ? "bg-amber-500/5 border-amber-500/20 hover:border-amber-500/50 hover:bg-[var(--surface)]"
                    : isRejected
                      ? "bg-rose-500/5 border-rose-500/20 hover:border-rose-500/50 hover:bg-[var(--surface)]"
                      : "bg-[var(--surface-2)]/60 border-[var(--line)] hover:border-[var(--ai)] hover:bg-[var(--surface)]"
              }`}
            >
              <div className="flex items-center justify-between">
                <div
                  className={`w-10 h-10 rounded-none border flex items-center justify-center transition-colors ${
                    isApproved
                      ? "bg-[var(--surface)] text-[var(--ai)] group-hover:bg-[var(--ai)]/10 group-hover:text-[var(--ai)] border-[var(--line)]"
                      : isPending
                        ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                        : isRejected
                          ? "bg-rose-500/10 text-rose-600 border-rose-500/20"
                          : "bg-[var(--surface)] text-[var(--ink-2)] border-[var(--line)]"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>

                {/* Status Badges */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold text-[var(--ai)] bg-[var(--ai)]/10 px-2 py-0.5 rounded-none font-mono border border-[var(--ai)]/20">
                    {cat.tag}
                  </span>
                  {isApproved ? (
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-none border border-emerald-500/20">
                      ✓ Đã mở
                    </span>
                  ) : isPending ? (
                    <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-none border border-amber-500/20">
                      ⏳ Chờ duyệt
                    </span>
                  ) : isRejected ? (
                    <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-none border border-rose-500/20">
                      🔒 Khóa
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-[var(--ink-2)] bg-[var(--surface-2)] px-2 py-0.5 rounded-none border border-[var(--line)]">
                      🔒 Khóa
                    </span>
                  )}
                </div>
              </div>

              <div>
                <div className="font-bold text-sm text-[var(--ink)] group-hover:text-[var(--ai)] transition-colors flex items-center gap-1.5">
                  <span>{cat.title}</span>
                  {!isApproved && <Lock className="w-3.5 h-3.5 text-[var(--ink-2)] shrink-0" />}
                </div>
                <div className="text-[11px] text-[var(--ink-2)] line-clamp-2 mt-0.5 leading-relaxed">
                  {cat.sub}
                </div>
              </div>

              <div className="pt-1 border-t border-[var(--line)] flex items-center justify-between text-[11px]">
                <span
                  className={`font-semibold flex items-center gap-1 transition-transform group-hover:translate-x-0.5 ${
                    isApproved
                      ? "text-[var(--ai)]"
                      : isPending
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-[var(--ink-2)] group-hover:text-[var(--ai)]"
                  }`}
                >
                  <span>
                    {isApproved
                      ? "Vào học chuyên đề"
                      : isPending
                        ? "Học thử (Chờ duyệt)"
                        : "Học thử 2 bài đầu"}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>

                <span className="text-[10px] text-[var(--ink-2)] font-mono">
                  {courseLevel}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
