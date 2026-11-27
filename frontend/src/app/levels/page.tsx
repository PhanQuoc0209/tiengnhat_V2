import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, CheckCircle2, Award, Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { jlptLevelsData } from "@/data/mockData";

export const metadata = {
  title: "Khám Phá Cấp Độ JLPT N5 - N2 | Sensei Nihongo",
  description: "Tổng quan các cấp độ tiếng Nhật JLPT N5, N4, N3, N2 cùng lộ trình cá nhân hóa từ Thầy Hậu Huỳnh.",
};

export default function LevelsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F6F2E9]">
      <Navbar />

      <main className="flex-1 py-12 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Header Banner */}
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#B99B62] bg-[#B99B62]/10 px-3.5 py-1.5 rounded-full border border-[#B99B62]/20">
              Lộ Trình Chuẩn Quốc Tế
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-[#34383D] font-serif leading-tight">
              Hệ Thống Cấp Độ JLPT N5 — N2
            </h1>
            <p className="text-sm sm:text-base text-[#666C73] leading-relaxed">
              Mỗi cấp độ được thiết kế độc lập nhưng có tính kế thừa chặt chẽ. Dù bạn là người mới bắt đầu từ con số 0 hay muốn bứt phá lên trung thượng cấp, Sensei đều có lộ trình tối ưu dành cho bạn.
            </p>
          </div>

          {/* Levels Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {jlptLevelsData.map((lvl) => (
              <div
                key={lvl.code}
                className="bg-white rounded-3xl p-8 sm:p-10 border border-[#EADBCA] shadow-2xs hover:shadow-md transition-all flex flex-col justify-between group"
              >
                <div className="space-y-6">
                  {/* Badge & Level Title */}
                  <div className="flex items-center justify-between">
                    <span className="w-14 h-14 rounded-2xl bg-[#F6F2E9] text-[#B99B62] flex items-center justify-center font-serif text-2xl font-bold border border-[#E2E3E4] group-hover:bg-[#B99B62] group-hover:text-white transition-all">
                      {lvl.code}
                    </span>
                    <span className="text-xs font-medium text-[#725B30] bg-[#D8C7A8]/20 px-3 py-1 rounded-full border border-[#D8C7A8]">
                      {lvl.duration}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-2xl font-bold text-[#34383D] group-hover:text-[#B99B62] transition-colors">
                      {lvl.title}
                    </h2>
                    <p className="text-xs font-medium text-[#725B30] italic">
                      {lvl.tagline}
                    </p>
                    <p className="text-xs sm:text-sm text-[#666C73] leading-relaxed pt-1">
                      {lvl.description}
                    </p>
                  </div>

                  {/* Quantitative Stats */}
                  <div className="grid grid-cols-3 gap-3 p-4 bg-[#FCFAF6] rounded-2xl border border-[#E2E3E4] text-center">
                    <div>
                      <div className="text-base sm:text-lg font-bold text-[#34383D] font-serif">
                        {lvl.vocabularyCount}+
                      </div>
                      <div className="text-[10px] text-[#666C73]">Từ vựng</div>
                    </div>
                    <div>
                      <div className="text-base sm:text-lg font-bold text-[#34383D] font-serif">
                        {lvl.kanjiCount}+
                      </div>
                      <div className="text-[10px] text-[#666C73]">Kanji</div>
                    </div>
                    <div>
                      <div className="text-base sm:text-lg font-bold text-[#34383D] font-serif">
                        {lvl.grammarPointsCount}+
                      </div>
                      <div className="text-[10px] text-[#666C73]">Ngữ pháp</div>
                    </div>
                  </div>

                  {/* Competencies Preview */}
                  <div className="space-y-2.5">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#34383D]">
                      Kỹ năng đạt được:
                    </div>
                    {lvl.outcomes.slice(0, 3).map((out, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 text-xs text-[#34383D]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#B99B62] shrink-0 mt-0.5" />
                        <span>{out}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-8 mt-8 border-t border-[#E2E3E4] flex items-center justify-between gap-4">
                  <Link
                    href={`/levels/${lvl.code}`}
                    className="text-xs font-bold text-[#B99B62] hover:text-[#A5874E] flex items-center gap-1.5"
                  >
                    Xem chi tiết giáo trình cấp độ {lvl.code}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href="/register"
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#B99B62] hover:bg-[#A5874E] rounded-xl shadow-2xs transition-all"
                  >
                    Đăng ký học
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
