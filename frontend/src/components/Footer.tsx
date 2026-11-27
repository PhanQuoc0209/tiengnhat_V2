import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Mail, Phone, MapPin, ShieldCheck, ArrowRight, BookOpen } from "lucide-react";
import { teacherData } from "@/data/mockData";

export function Footer() {
  return (
    <footer className="bg-[#05070a] border-t border-[rgba(223,231,224,0.13)] text-[#dfe7e0] mt-auto transition-colors relative overflow-hidden">
      {/* Top Philosophical Statement (Matching Image 7 & 8) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12 border-b border-[rgba(223,231,224,0.1)]">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-none bg-[#e0231c]/15 border border-[#e0231c]/30 flex items-center justify-center p-2 shrink-0">
              <svg viewBox="0 0 44 44" fill="none" className="w-full h-full text-[#e0231c]">
                <circle cx="22" cy="24" r="9.5" stroke="currentColor" strokeWidth="2" />
                <path d="M6 12h32M9.5 17h25M22 8v28" stroke="#dfe7e0" strokeWidth="2" />
              </svg>
            </div>
            <p className="text-lg sm:text-xl md:text-2xl font-light text-[#dfe7e0] font-sans tracking-tight max-w-4xl leading-relaxed">
              Hành trình học tiếng Nhật chuyên sâu qua phương pháp tư duy bản chất. Ba trụ cột Hán tự, Ngữ pháp và Phản xạ nằm trọn vẹn trong một không gian học tập sống động chuẩn sư phạm.
            </p>
          </div>
          <Link
            href="/register"
            className="shrink-0 px-6 py-3 bg-[#e0231c] hover:bg-[#ff5a3c] text-white font-semibold text-xs uppercase tracking-widest transition-all rounded-none inline-flex items-center gap-2"
          >
            Bắt đầu học ngay
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Main Footer Navigation Columns (Matching Image 7 Structure) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: Hệ thống học tập (PRACTICE) */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#e0231c]" />
              <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#aab4ad]">
                Hệ Thống Học Tập
              </h4>
            </div>
            <ul className="space-y-2.5 text-xs text-[#aab4ad]">
              <li>
                <Link href="/kanji" className="hover:text-[#dfe7e0] transition-colors block">
                  Kanji &amp; Thứ tự nét bút (漢字)
                </Link>
              </li>
              <li>
                <Link href="/tuvung" className="hover:text-[#dfe7e0] transition-colors block">
                  Flashcard Từ vựng phản xạ SRS (単語)
                </Link>
              </li>
              <li>
                <Link href="/nguphap" className="hover:text-[#dfe7e0] transition-colors block">
                  Ngữ pháp ứng dụng thực tế (文法)
                </Link>
              </li>
              <li>
                <Link href="/dochieu" className="hover:text-[#dfe7e0] transition-colors block">
                  Đọc hiểu đa tầng &amp; Giải bẫy (読解)
                </Link>
              </li>
              <li>
                <Link href="/nghehieu" className="hover:text-[#dfe7e0] transition-colors block">
                  Nghe hiểu &amp; Chép chính tả Dictation
                </Link>
              </li>
              <li>
                <Link href="/video" className="hover:text-[#dfe7e0] transition-colors block">
                  Shadowing &amp; Video song ngữ bản xứ
                </Link>
              </li>
              <li>
                <Link href="/luyende" className="hover:text-[#dfe7e0] transition-colors block">
                  Thi thử JLPT có bấm giờ (模擬試験)
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Cấp độ JLPT (CHAPTERS) */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#e0231c]" />
              <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#aab4ad]">
                Cấp Độ JLPT
              </h4>
            </div>
            <ul className="space-y-2.5 text-xs text-[#aab4ad]">
              <li>
                <Link href="/levels/N5" className="hover:text-[#dfe7e0] transition-colors block">
                  01 — Khóa Học JLPT N5 (Sơ cấp 1 - Nhập môn)
                </Link>
              </li>
              <li>
                <Link href="/levels/N4" className="hover:text-[#dfe7e0] transition-colors block">
                  02 — Khóa Học JLPT N4 (Sơ cấp 2 - Phản xạ)
                </Link>
              </li>
              <li>
                <Link href="/levels/N3" className="hover:text-[#dfe7e0] transition-colors block">
                  03 — Khóa Học JLPT N3 (Trung cấp - Bứt phá)
                </Link>
              </li>
              <li>
                <Link href="/levels/N2" className="hover:text-[#dfe7e0] transition-colors block">
                  04 — Khóa Học JLPT N2 (Thượng cấp &amp; Thương mại)
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="text-[#e0231c] hover:underline font-semibold block pt-1">
                  Gói Hội Viên Plus &amp; Nâng cấp học tập →
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Về chúng tôi (ABOUT US / ELSEWHERE) */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#e0231c]" />
              <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#aab4ad]">
                Về Chúng Tôi
              </h4>
            </div>
            <ul className="space-y-2.5 text-xs text-[#aab4ad]">
              <li>
                <Link href="/about" className="hover:text-[#dfe7e0] transition-colors block">
                  Sensei Hậu Huỳnh &amp; Đội ngũ
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#dfe7e0] transition-colors block">
                  Phương pháp tư duy bản chất
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#dfe7e0] transition-colors block">
                  Điều khoản học viên
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#dfe7e0] transition-colors block">
                  Chính sách bảo mật
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#dfe7e0] transition-colors block">
                  Tư vấn lộ trình học tập 1-1
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Liên hệ trực tiếp */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#e0231c]" />
              <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#aab4ad]">
                Liên Hệ Trực Tiếp
              </h4>
            </div>
            <ul className="space-y-3 text-xs text-[#aab4ad]">
              <li className="flex items-center gap-2.5">
                <Mail className="w-3.5 h-3.5 text-[#e0231c] shrink-0" />
                <span className="truncate">{teacherData.socials.email}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-3.5 h-3.5 text-[#e0231c] shrink-0" />
                <span>Hotline/Zalo: {teacherData.socials.phone}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-3.5 h-3.5 text-[#e0231c] shrink-0 mt-0.5" />
                <span>Hà Nội &amp; Trực tuyến toàn cầu</span>
              </li>
              <li className="pt-2">
                <div className="flex items-center gap-2 text-[11px] text-[#78837c]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#e0231c]" />
                  <span>Cam kết chất lượng chuẩn sư phạm</span>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar (Matching Image 7's "2026 KAGE ... 静けさは一つの力である") */}
        <div className="pt-10 mt-10 border-t border-[rgba(223,231,224,0.1)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#78837c]">
          <div className="flex items-center gap-2">
            <span>© {new Date().getFullYear()} Sensei Nihongo • Hậu Huỳnh Academy. Tất cả quyền được bảo lưu.</span>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-jp tracking-wider text-[#aab4ad]">
            <span className="text-[#e0231c]">✦</span>
            <span>静けさは一つの力である — Sự tĩnh lặng là một sức mạnh.</span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <Link href="/about" className="hover:text-[#dfe7e0] transition-colors">
              Giới thiệu
            </Link>
            <span>•</span>
            <Link href="/contact" className="hover:text-[#dfe7e0] transition-colors">
              Điều khoản
            </Link>
            <span>•</span>
            <Link href="/contact" className="hover:text-[#dfe7e0] transition-colors">
              Bảo mật
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
