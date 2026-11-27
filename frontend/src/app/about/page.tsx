import React from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  BookOpen,
  GraduationCap,
  Sparkles,
  MapPin,
  Calendar,
  Heart,
  Quote,
  ArrowRight,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { teacherData } from "@/data/mockData";

export const metadata = {
  title: "Về Thầy Hậu Huỳnh (Hau Sensei) | Sensei Nihongo",
  description:
    "Tìm hiểu hành trình sư phạm, triết lý giảng dạy và kinh nghiệm 8+ năm giảng dạy tiếng Nhật từ Tokyo đến Việt Nam của Thầy Hậu Huỳnh.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F6F2E9]">
      <Navbar />

      <main className="flex-1 py-12 sm:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Header */}
          <div className="text-center space-y-4 max-w-2xl mx-auto">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#B99B62] bg-[#B99B62]/10 px-3.5 py-1.5 rounded-full border border-[#B99B62]/20">
              Về Giảng Viên
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-[#34383D] font-serif leading-tight">
              Người Thầy Đồng Hành Cùng Bạn
            </h1>
            <p className="text-sm sm:text-base text-[#666C73]">
              Tận tâm, thấu hiểu và kiên định với phương pháp học tiếng Nhật bản chất — không học vẹt, không máy móc.
            </p>
          </div>

          {/* Profile Hero Card */}
          <div className="bg-white rounded-3xl p-8 sm:p-12 border border-[#EADBCA] shadow-sm relative overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-4 text-center">
                <div className="w-36 h-36 mx-auto rounded-3xl bg-gradient-to-tr from-[#B99B62] to-[#D8C7A8] p-1 shadow-md mb-4">
                  <div className="w-full h-full rounded-3xl bg-[#FCFAF6] flex flex-col items-center justify-center text-[#725B30]">
                    <span className="font-serif text-4xl font-bold">先生</span>
                    <span className="text-xs font-bold tracking-widest mt-1 uppercase">Hậu Huỳnh</span>
                  </div>
                </div>
                <h2 className="text-2xl font-bold text-[#34383D] font-serif">{teacherData.name}</h2>
                <p className="text-xs font-semibold text-[#B99B62] uppercase tracking-wider mt-1">
                  {teacherData.japaneseName}
                </p>
              </div>

              <div className="md:col-span-8 space-y-4">
                <p className="text-sm font-semibold text-[#725B30]">
                  {teacherData.title}
                </p>
                <p className="text-xs sm:text-sm text-[#666C73] leading-relaxed">
                  {teacherData.bio}
                </p>

                <div className="p-4 bg-[#FCFAF6] rounded-2xl border-l-4 border-[#B99B62] text-xs text-[#34383D] italic">
                  {teacherData.quote}
                </div>
              </div>
            </div>
          </div>

          {/* Teaching Journey & Milestones */}
          <div className="space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#34383D] font-serif">
                Hành Trình Sư Phạm & Trải Nghiệm
              </h2>
              <p className="text-xs sm:text-sm text-[#666C73]">
                Hơn 8 năm đúc kết phương pháp học tối ưu cho người Việt.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-2xl p-6 border border-[#EADBCA] space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#F6F2E9] text-[#B99B62] flex items-center justify-center font-bold text-sm">
                  1
                </div>
                <h3 className="text-base font-bold text-[#34383D]">5 Năm Tại Tokyo</h3>
                <p className="text-xs text-[#666C73] leading-relaxed">
                  Hoàn thành chương trình Thạc sĩ Ngôn ngữ tại Tokyo và làm việc trong lĩnh vực đào tạo ngôn ngữ, dịch thuật cao cấp.
                </p>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-[#EADBCA] space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#F6F2E9] text-[#B99B62] flex items-center justify-center font-bold text-sm">
                  2
                </div>
                <h3 className="text-base font-bold text-[#34383D]">Bộ Giáo Trình Độc Quyền</h3>
                <p className="text-xs text-[#666C73] leading-relaxed">
                  Xây dựng hệ thống Kanji Tượng Hình và bản đồ tư duy ngữ pháp phản xạ giúp hơn 2,400 học viên vượt qua rào cản tiếng Nhật.
                </p>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-[#EADBCA] space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#F6F2E9] text-[#B99B62] flex items-center justify-center font-bold text-sm">
                  3
                </div>
                <h3 className="text-base font-bold text-[#34383D]">Nền Tảng Trực Tuyến Tinh Hoa</h3>
                <p className="text-xs text-[#666C73] leading-relaxed">
                  Trực tiếp số hóa toàn bộ hệ thống bài giảng, bài tập chép chính tả và flashcard SRS để học viên có thể học mọi lúc mọi nơi.
                </p>
              </div>
            </div>
          </div>

          {/* Credentials Checklist */}
          <div className="bg-white rounded-3xl p-8 sm:p-10 border border-[#EADBCA] shadow-2xs space-y-6">
            <h2 className="text-xl font-bold text-[#34383D] flex items-center gap-2 font-serif">
              <Award className="w-5 h-5 text-[#B99B62]" />
              Chứng Chỉ & Thành Tích Nổi Bật
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {teacherData.credentials.map((cred, idx) => (
                <div key={idx} className="flex items-start gap-3 p-4 bg-[#FCFAF6] rounded-xl border border-[#E2E3E4]">
                  <CheckCircle2 className="w-4 h-4 text-[#B99B62] shrink-0 mt-0.5" />
                  <span className="text-xs text-[#34383D] font-medium leading-relaxed">{cred}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Call to action */}
          <div className="text-center pt-4">
            <Link
              href="/courses"
              className="inline-flex items-center gap-2 px-8 py-3.5 text-sm font-semibold text-white bg-[#B99B62] hover:bg-[#A5874E] rounded-xl shadow-md transition-all"
            >
              Khám phá các khóa học cùng Sensei
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
