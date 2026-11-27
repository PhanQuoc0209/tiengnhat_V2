import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  BookOpen,
  Clock,
  Sparkles,
  Layers,
  Award,
  Users,
  Target,
  FileText,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { jlptLevelsData, coursesData, teacherData } from "@/data/mockData";

interface PageProps {
  params: Promise<{ level: string }>;
}

export async function generateStaticParams() {
  return [{ level: "N5" }, { level: "N4" }, { level: "N3" }, { level: "N2" }];
}

export default async function LevelDetailPage({ params }: PageProps) {
  const { level } = await params;
  const levelInfo = jlptLevelsData.find(
    (l) => l.code.toLowerCase() === level.toLowerCase()
  );

  if (!levelInfo) {
    notFound();
  }

  // Find corresponding courses for this level
  const relatedCourses = coursesData.filter(
    (c) => c.level.toLowerCase() === levelInfo.code.toLowerCase()
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F2E9]">
      <Navbar />

      <main className="flex-1 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Breadcrumb Navigation */}
          <div className="flex items-center gap-2 text-xs text-[#666C73]">
            <Link href="/" className="hover:text-[#B99B62]">
              Trang chủ
            </Link>
            <span>/</span>
            <Link href="/levels" className="hover:text-[#B99B62]">
              Cấp độ JLPT
            </Link>
            <span>/</span>
            <span className="text-[#34383D] font-semibold">{levelInfo.code}</span>
          </div>

          {/* Level Hero Header */}
          <div className="bg-white rounded-3xl p-8 sm:p-12 border border-[#EADBCA] shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-[#D8C7A8]/15 rounded-bl-full pointer-events-none" />

            <div className="max-w-3xl space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B99B62]/10 text-xs font-semibold text-[#B99B62]">
                <Award className="w-3.5 h-3.5" />
                Chứng Chỉ Năng Lực Nhật Ngữ
              </div>

              <div className="flex flex-wrap items-baseline gap-4">
                <h1 className="text-3xl sm:text-5xl font-extrabold text-[#34383D] font-serif">
                  {levelInfo.title}
                </h1>
                <span className="px-3 py-1 rounded-xl bg-[#F6F2E9] border border-[#E2E3E4] text-xs font-bold text-[#725B30]">
                  {levelInfo.duration}
                </span>
              </div>

              <p className="text-base sm:text-lg text-[#725B30] font-medium italic">
                {levelInfo.tagline}
              </p>

              <p className="text-sm sm:text-base text-[#666C73] leading-relaxed">
                {levelInfo.description}
              </p>

              {/* Target Learners Box */}
              <div className="p-4 bg-[#FCFAF6] rounded-2xl border border-[#E2E3E4] text-xs text-[#34383D] flex items-start gap-3">
                <Target className="w-4 h-4 text-[#B99B62] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#34383D]">Đối tượng phù hợp: </strong>
                  <span className="text-[#666C73]">{levelInfo.targetAudience}</span>
                </div>
              </div>

              {/* CTAs */}
              <div className="pt-3 flex flex-wrap items-center gap-4">
                <Link
                  href="/register"
                  className="px-6 py-3 text-sm font-semibold text-white bg-[#B99B62] hover:bg-[#A5874E] rounded-xl shadow-xs transition-all flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  Đăng ký học cấp độ {levelInfo.code}
                </Link>
                <Link
                  href="/login"
                  className="px-5 py-3 text-sm font-medium text-[#34383D] bg-white hover:bg-[#F6F2E9] rounded-xl border border-[#E2E3E4] transition-all"
                >
                  Đăng nhập để tiếp tục học
                </Link>
              </div>
            </div>
          </div>

          {/* Quantitative Indicators */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            <div className="bg-white rounded-2xl p-6 border border-[#EADBCA] shadow-2xs text-center space-y-1">
              <div className="text-2xl sm:text-3xl font-extrabold text-[#34383D] font-serif">
                {levelInfo.vocabularyCount}+
              </div>
              <div className="text-xs text-[#666C73]">Từ vựng trọng tâm</div>
            </div>
            <div className="bg-white rounded-2xl p-6 border border-[#EADBCA] shadow-2xs text-center space-y-1">
              <div className="text-2xl sm:text-3xl font-extrabold text-[#34383D] font-serif">
                {levelInfo.kanjiCount}+
              </div>
              <div className="text-xs text-[#666C73]">Chữ Hán tượng hình</div>
            </div>
            <div className="bg-white rounded-2xl p-6 border border-[#EADBCA] shadow-2xs text-center space-y-1">
              <div className="text-2xl sm:text-3xl font-extrabold text-[#34383D] font-serif">
                {levelInfo.grammarPointsCount}+
              </div>
              <div className="text-xs text-[#666C73]">Mẫu câu ngữ pháp</div>
            </div>
            <div className="bg-white rounded-2xl p-6 border border-[#EADBCA] shadow-2xs text-center space-y-1">
              <div className="text-2xl sm:text-3xl font-extrabold text-[#34383D] font-serif">
                100%
              </div>
              <div className="text-xs text-[#666C73]">Kèm cặp trực tiếp 1-1</div>
            </div>
          </div>

          {/* 2 Columns: Curriculum Modules & Competency Checklist */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Curriculum Modules */}
            <div className="lg:col-span-7 bg-white rounded-3xl p-8 border border-[#EADBCA] shadow-2xs space-y-6">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#B99B62]" />
                <h2 className="text-xl font-bold text-[#34383D]">
                  Cấu Trúc Nội Dung Học Tập Cấp Độ {levelInfo.code}
                </h2>
              </div>
              <p className="text-xs text-[#666C73]">
                Hệ thống kiến thức được phân chia thành các phần chuyên sâu, giúp bạn chinh phục từng kỹ năng một cách vững chắc nhất.
              </p>

              <div className="space-y-4">
                {levelInfo.curriculumHighlights.map((mod, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-[#FCFAF6] border border-[#E2E3E4] space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#34383D] flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-[#B99B62]/10 text-[#B99B62] flex items-center justify-center font-bold text-xs">
                          {idx + 1}
                        </span>
                        {mod.module}
                      </h3>
                      <span className="text-[11px] font-medium text-[#725B30]">Mô-đun trọng tâm</span>
                    </div>
                    <p className="text-xs text-[#666C73] pl-8 leading-relaxed">
                      {mod.details}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Required Competencies & Learning Outcomes */}
            <div className="lg:col-span-5 bg-white rounded-3xl p-8 border border-[#EADBCA] shadow-2xs space-y-6">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#B99B62]" />
                <h2 className="text-xl font-bold text-[#34383D]">Kỹ Năng Cần Hoàn Thành</h2>
              </div>
              <p className="text-xs text-[#666C73]">
                Chuẩn đầu ra được cam kết bởi Thầy Hậu sau khi hoàn thành đầy đủ bài tập và bài thi thử của cấp độ.
              </p>

              <div className="space-y-3.5">
                {levelInfo.outcomes.map((out, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F6F2E9] text-xs text-[#34383D]">
                    <CheckCircle2 className="w-4 h-4 text-[#B99B62] shrink-0 mt-0.5" />
                    <span className="leading-relaxed font-medium">{out}</span>
                  </div>
                ))}
              </div>

              {/* Teacher Assurance Box */}
              <div className="p-4 rounded-2xl bg-[#FCFAF6] border border-[#E2E3E4] text-xs text-[#666C73] space-y-2">
                <div className="font-bold text-[#34383D]">Cam kết từ Thầy Hậu Huỳnh:</div>
                <p>
                  "Nếu học viên học đúng lộ trình, làm đầy đủ bài tập và thi thử mà không đỗ chứng chỉ JLPT, bạn sẽ được học lại hoàn toàn miễn phí cho đến khi thi đỗ."
                </p>
              </div>
            </div>
          </div>

          {/* Related Courses Section */}
          {relatedCourses.length > 0 && (
            <div className="space-y-6 pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-[#34383D] font-serif">
                    Khóa Học Tiêu Biểu Cho Cấp Độ {levelInfo.code}
                  </h2>
                  <p className="text-xs text-[#666C73] mt-1">
                    Đăng ký khóa học để truy cập đầy đủ bài giảng video, flashcard SRS và hỗ trợ trực tiếp.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {relatedCourses.map((c) => (
                  <div
                    key={c.id}
                    className="bg-white rounded-3xl p-8 border border-[#EADBCA] shadow-2xs flex flex-col justify-between group hover:shadow-md transition-all"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[#B99B62] text-white">
                          JLPT {c.level}
                        </span>
                        <span className="text-xs font-semibold text-[#725B30] bg-[#D8C7A8]/30 px-2 py-0.5 rounded">
                          {c.badge}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-[#34383D] group-hover:text-[#B99B62] transition-colors">
                        {c.title}
                      </h3>
                      <p className="text-xs text-[#666C73] leading-relaxed">
                        {c.subtitle}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-[#666C73] pt-2 border-t border-[#E2E3E4]">
                        <span>{c.lessonsCount} bài học chi tiết</span>
                        <span>•</span>
                        <span>{c.hoursCount} giờ học tương tác</span>
                      </div>
                    </div>

                    <div className="pt-6 mt-6 border-t border-[#E2E3E4] flex items-center justify-between">
                      <div>
                        <div className="text-xl font-extrabold text-[#34383D] font-serif">
                          {c.price.toLocaleString("vi-VN")} đ
                        </div>
                        <div className="text-xs text-[#666C73] line-through">
                          {c.originalPrice.toLocaleString("vi-VN")} đ
                        </div>
                      </div>
                      <Link
                        href={`/courses/${c.slug}`}
                        className="px-5 py-2.5 text-xs font-semibold text-white bg-[#B99B62] hover:bg-[#A5874E] rounded-xl shadow-xs transition-all flex items-center gap-1.5"
                      >
                        Khám phá khóa học
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
