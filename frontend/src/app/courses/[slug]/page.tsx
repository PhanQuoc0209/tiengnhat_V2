import React, { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  BookOpen,
  Clock,
  Sparkles,
  ShieldCheck,
  Award,
  Users,
  Target,
  FileText,
  PlayCircle,
  HelpCircle,
  Star,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { EnrollmentActionCard } from "@/components/EnrollmentActionCard";
import { CourseCategoryCards } from "@/components/CourseCategoryCards";
import { coursesData, teacherData } from "@/data/mockData";
import { BRAND_CONFIG } from "@/config/branding";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return coursesData.map((course) => ({
    slug: course.slug,
  }));
}

export default async function CourseDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const course = coursesData.find(
    (c) =>
      c.slug === slug ||
      c.level.toLowerCase() === slug.toLowerCase() ||
      c.id === slug
  );

  if (!course) {
    notFound();
  }

  const discountPercent = Math.round(
    ((course.originalPrice - course.price) / course.originalPrice) * 100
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
            <Link href="/courses" className="hover:text-[#B99B62]">
              Khóa học
            </Link>
            <span>/</span>
            <span className="text-[#34383D] font-semibold">{course.title}</span>
          </div>

          {/* Main Layout: Left Content, Right Sticky Enrollment Sidebar */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Content Column */}
            <div className="lg:col-span-8 space-y-10">
              {/* Course Hero Banner */}
              <div className="bg-white rounded-3xl p-8 sm:p-10 border border-[#EADBCA] shadow-sm space-y-5">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-bold px-3 py-1 rounded-lg bg-[#B99B62] text-white font-serif">
                    JLPT {course.level}
                  </span>
                  {course.badge && (
                    <span className="text-xs font-semibold text-[#725B30] bg-[#D8C7A8]/30 px-3 py-1 rounded-full border border-[#D8C7A8]/40">
                      {course.badge}
                    </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-4xl font-extrabold text-[#34383D] font-serif leading-tight">
                  {course.title}
                </h1>

                <p className="text-base text-[#725B30] font-medium italic">
                  {course.subtitle}
                </p>

                <p className="text-sm text-[#666C73] leading-relaxed">
                  {course.description}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 border-t border-[#E2E3E4] text-xs text-[#666C73]">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[#B99B62]" />
                    <span>{course.lessonsCount} bài học video</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#B99B62]" />
                    <span>{course.hoursCount} giờ giảng bài</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#B99B62]" />
                    <span>Cam kết đỗ JLPT</span>
                  </div>
                </div>
              </div>

              {/* 6 Core JLPT Learning Modules Cards with Real-time Enrollment Access */}
              <CourseCategoryCards
                courseId={course.id}
                courseLevel={course.level}
                courseSlug={course.slug}
                courseTitle={course.title}
              />

              {/* What you will learn */}
              <div className="bg-white rounded-3xl p-8 border border-[#EADBCA] shadow-2xs space-y-5">
                <h2 className="text-xl font-bold text-[#34383D] flex items-center gap-2 font-serif">
                  <CheckCircle2 className="w-5 h-5 text-[#B99B62]" />
                  Những gì bạn sẽ nắm vững sau khóa học
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {course.learningOutcomes.map((out, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FCFAF6] border border-[#E2E3E4] text-xs text-[#34383D]">
                      <CheckCircle2 className="w-4 h-4 text-[#B99B62] shrink-0 mt-0.5" />
                      <span className="leading-relaxed font-medium">{out}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Course Curriculum / Roadmap */}
              <div className="bg-white rounded-3xl p-8 border border-[#EADBCA] shadow-2xs space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-[#34383D] flex items-center gap-2 font-serif">
                      <BookOpen className="w-5 h-5 text-[#B99B62]" />
                      Nội dung & Lộ trình chi tiết
                    </h2>
                    <p className="text-xs text-[#666C73] mt-1">
                      {course.chapters.length} chương trọng tâm • {course.lessonsCount} bài giảng có tương tác
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {course.chapters.map((chap, idx) => (
                    <div
                      key={idx}
                      className="border border-[#E2E3E4] rounded-2xl overflow-hidden bg-[#FCFAF6]"
                    >
                      <div className="p-4 bg-[#F6F2E9]/60 border-b border-[#E2E3E4] flex items-center justify-between">
                        <span className="text-sm font-bold text-[#34383D]">
                          {chap.title}
                        </span>
                        <span className="text-xs text-[#666C73] font-medium">
                          {chap.lessons.length} bài
                        </span>
                      </div>
                      <div className="divide-y divide-[#E2E3E4] bg-white">
                        {chap.lessons.map((lesson, lIdx) => (
                          <Link
                            key={lIdx}
                            href={`/dashboard/video?lessonId=vid-${course.level.toLowerCase()}-01`}
                            className="p-3.5 px-5 flex items-center justify-between text-xs text-[#34383D] hover:bg-[#FCFAF6] transition-colors group"
                          >
                            <div className="flex items-center gap-3">
                              <PlayCircle className="w-4 h-4 text-[#B99B62] group-hover:scale-110 transition-transform shrink-0" />
                              <span className="font-medium group-hover:text-[#B99B62] transition-colors">
                                {lesson}
                              </span>
                            </div>
                            {lIdx === 0 ? (
                              <span className="text-[10px] font-semibold text-[#B99B62] bg-[#B99B62]/10 px-2 py-0.5 rounded">
                                Học thử video ngay
                              </span>
                            ) : (
                              <span className="text-[10px] text-[#666C73] group-hover:text-[#B99B62]">
                                Xem video &rarr;
                              </span>
                            )}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Target Learners & Requirements */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl p-6 border border-[#EADBCA] shadow-2xs space-y-3">
                  <h3 className="text-sm font-bold text-[#34383D] flex items-center gap-2 font-serif">
                    <Target className="w-4 h-4 text-[#B99B62]" />
                    Đối tượng phù hợp
                  </h3>
                  <ul className="space-y-2 text-xs text-[#666C73]">
                    {course.targetLearners.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#B99B62] mt-1.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white rounded-3xl p-6 border border-[#EADBCA] shadow-2xs space-y-3">
                  <h3 className="text-sm font-bold text-[#34383D] flex items-center gap-2 font-serif">
                    <HelpCircle className="w-4 h-4 text-[#B99B62]" />
                    Yêu cầu tham gia
                  </h3>
                  <ul className="space-y-2 text-xs text-[#666C73]">
                    {course.requirements.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#B99B62] mt-1.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Right Sticky Enrollment Sidebar */}
            <div className="lg:col-span-4 sticky top-28 space-y-6">
              <Suspense
                fallback={
                  <div className="bg-white rounded-3xl p-8 border border-[#EADBCA] animate-pulse h-72 flex items-center justify-center text-xs text-[#725B30]">
                    Đang tải thông tin khóa học...
                  </div>
                }
              >
                <EnrollmentActionCard
                  courseId={course.id}
                  courseTitle={course.title}
                  courseSlug={course.slug}
                  price={course.price}
                  originalPrice={course.originalPrice}
                  discountPercent={discountPercent}
                  isDemoAvailable={course.level === "N5"}
                />
              </Suspense>

              {/* Teacher Mini Bio */}
              <div className="bg-[#FCFAF6] rounded-2xl p-5 border border-[#EADBCA] text-xs text-[#666C73] space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#B99B62] text-white flex items-center justify-center font-bold text-sm">
                    {BRAND_CONFIG.teacher.initials}
                  </div>
                  <div>
                    <div className="font-bold text-[#34383D]">{BRAND_CONFIG.teacher.name}</div>
                    <div className="text-[11px] text-[#B99B62]">{BRAND_CONFIG.teacher.title}</div>
                  </div>
                </div>
                <p className="leading-relaxed">
                  &ldquo;Tôi trực tiếp theo dõi tiến độ của bạn qua hệ thống và giải đáp mọi thắc mắc trong suốt hành trình học.&rdquo;
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
