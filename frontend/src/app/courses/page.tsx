"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BookOpen, Clock, ArrowRight, Sparkles, Filter, CheckCircle2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { coursesData } from "@/data/mockData";

export default function CoursesPage() {
  const [selectedLevel, setSelectedLevel] = useState<string>("ALL");

  const filteredCourses =
    selectedLevel === "ALL"
      ? coursesData
      : coursesData.filter((c) => c.level === selectedLevel);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <Navbar />

      <main className="flex-1 py-12 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Header Banner */}
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ai)] bg-[var(--ai)]/10 px-3.5 py-1.5 rounded-none border border-[var(--ai)]/20">
              Chương Trình Đào Tạo Độc Quyền
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-[var(--ink)] font-serif leading-tight">
              Các Khóa Học Tiếng Nhật Cùng Sensei
            </h1>
            <p className="text-sm sm:text-base text-[var(--ink-2)] leading-relaxed">
              Toàn bộ bài giảng được chính Hậu Huỳnh trực tiếp thiết kế, quay dựng và giải thích cặn kẽ. Tích hợp công nghệ Flashcard SRS, chép chính tả và phụ đề song ngữ trực quan.
            </p>
          </div>

          {/* Level Filter Tabs */}
          <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap">
            {["ALL", "N5", "N4", "N3", "N2"].map((lvl) => {
              const isActive = selectedLevel === lvl;
              return (
                <button
                  key={lvl}
                  onClick={() => setSelectedLevel(lvl)}
                  className={`px-5 py-2.5 rounded-none text-xs sm:text-sm font-semibold transition-all cursor-pointer border ${
                    isActive
                      ? "bg-[var(--ai)] text-white border-[var(--ai)] shadow-sm"
                      : "bg-[var(--surface)] text-[var(--ink)] border-[var(--line)] hover:bg-[var(--surface-2)] hover:border-[var(--ai)]"
                  }`}
                >
                  {lvl === "ALL" ? "Tất cả khóa học" : `Cấp độ JLPT ${lvl}`}
                </button>
              );
            })}
          </div>

          {/* Courses Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
            {filteredCourses.map((c) => (
              <div
                key={c.id}
                className="bg-[var(--surface)] frame rounded-none p-8 border border-[var(--line)] shadow-2xs hover:border-[var(--ai)] transition-all flex flex-col justify-between group"
              >
                <div className="space-y-6">
                  {/* Badge & Level */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold px-3 py-1.5 rounded-none bg-[var(--ai)] text-white font-serif">
                      JLPT {c.level}
                    </span>
                    {c.badge && (
                      <span className="text-xs font-semibold text-[var(--ai)] bg-[var(--ai)]/10 px-3 py-1 rounded-none border border-[var(--ai)]/30">
                        {c.badge}
                      </span>
                    )}
                  </div>

                  {/* Title & Subtitle */}
                  <div className="space-y-2">
                    <h2 className="text-2xl font-bold text-[var(--ink)] group-hover:text-[var(--ai)] transition-colors leading-snug font-serif">
                      {c.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--ink-2)] italic">
                      {c.subtitle}
                    </p>
                    <p className="text-xs sm:text-sm text-[var(--ink-2)] line-clamp-3 leading-relaxed pt-1">
                      {c.description}
                    </p>
                  </div>

                  {/* Highlights Checklist */}
                  <div className="space-y-2 pt-2 border-t border-[var(--line)]">
                    {c.learningOutcomes.slice(0, 3).map((out, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-[var(--ink)]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[var(--ai)] shrink-0 mt-0.5" />
                        <span>{out}</span>
                      </div>
                    ))}
                  </div>

                  {/* Course Metadata */}
                  <div className="grid grid-cols-2 gap-3 p-3.5 bg-[var(--surface-2)] rounded-none border border-[var(--line)] text-xs text-[var(--ink-2)]">
                    <div className="flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-[var(--ai)]" />
                      <span>{c.lessonsCount} bài giảng chuyên sâu</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-[var(--ai)]" />
                      <span>{c.hoursCount} giờ học có tương tác</span>
                    </div>
                  </div>
                </div>

                {/* Price & Action */}
                <div className="pt-6 mt-6 border-t border-[var(--line)] flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-extrabold text-[var(--ink)] font-serif">
                      {c.price.toLocaleString("vi-VN")} đ
                    </div>
                    <div className="text-xs text-[var(--ink-2)] line-through">
                      {c.originalPrice.toLocaleString("vi-VN")} đ
                    </div>
                  </div>
                  <Link
                    href={`/courses/${c.slug}`}
                    className="px-6 py-3 text-xs sm:text-sm font-semibold text-white bg-[var(--ai)] hover:brightness-105 rounded-none shadow-xs transition-all flex items-center gap-2"
                  >
                    Xem chi tiết khóa học
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
