"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, Phone, MapPin, Send, CheckCircle2, MessageSquare, Clock } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { teacherData } from "@/data/mockData";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    targetLevel: "N5",
    message: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) return;
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F2E9]">
      <Navbar />

      <main className="flex-1 py-12 sm:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#B99B62] bg-[#B99B62]/10 px-3.5 py-1.5 rounded-full border border-[#B99B62]/20">
              Kết Nối Cùng Sensei
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-[#34383D] font-serif">
              Liên Hệ & Đăng Ký Tư Vấn
            </h1>
            <p className="text-sm text-[#666C73]">
              Bạn đang phân vân về lộ trình hoặc cần kiểm tra trình độ đầu vào? Hãy để lại thông tin để Thầy Hậu trực tiếp liên hệ và tư vấn cho bạn.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left: Contact Info */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-3xl p-8 border border-[#EADBCA] shadow-2xs space-y-6">
                <h2 className="text-xl font-bold text-[#34383D] font-serif">
                  Thông Tin Liên Hệ Trực Tiếp
                </h2>

                <div className="space-y-4 text-xs sm:text-sm text-[#34383D]">
                  <div className="flex items-start gap-3.5 p-4 bg-[#FCFAF6] rounded-xl border border-[#E2E3E4]">
                    <Phone className="w-5 h-5 text-[#B99B62] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-[#34383D]">Hotline / Zalo:</div>
                      <div className="text-[#666C73] mt-0.5">{teacherData.socials.phone}</div>
                      <div className="text-[11px] text-[#B99B62] mt-1 font-medium">Hỗ trợ từ 08:30 - 21:30 hàng ngày</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 p-4 bg-[#FCFAF6] rounded-xl border border-[#E2E3E4]">
                    <Mail className="w-5 h-5 text-[#B99B62] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-[#34383D]">Email chính thức:</div>
                      <div className="text-[#666C73] mt-0.5 break-all">{teacherData.socials.email}</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 p-4 bg-[#FCFAF6] rounded-xl border border-[#E2E3E4]">
                    <MapPin className="w-5 h-5 text-[#B99B62] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-[#34383D]">Địa điểm & Lớp học:</div>
                      <div className="text-[#666C73] mt-0.5">
                        Cầu Giấy, Hà Nội & Nền tảng học trực tuyến toàn cầu
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E2E3E4] text-xs text-[#666C73]">
                  <strong className="text-[#34383D]">Cam kết phản hồi: </strong>
                  Mọi yêu cầu tư vấn sẽ được Thầy Hậu trực tiếp gọi điện hoặc nhắn tin phản hồi trong vòng 24 giờ.
                </div>
              </div>
            </div>

            {/* Right: Consultation Form */}
            <div className="lg:col-span-7">
              <div className="bg-white rounded-3xl p-8 sm:p-10 border border-[#EADBCA] shadow-sm">
                {submitted ? (
                  <div className="text-center py-12 space-y-4">
                    <div className="w-16 h-16 rounded-full bg-[#B99B62]/10 text-[#B99B62] mx-auto flex items-center justify-center">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <h3 className="text-2xl font-bold text-[#34383D] font-serif">
                      Gửi Yêu Cầu Thành Công!
                    </h3>
                    <p className="text-xs sm:text-sm text-[#666C73] max-w-md mx-auto leading-relaxed">
                      Cảm ơn bạn <strong className="text-[#34383D]">{formData.name}</strong> đã quan tâm đến lộ trình học tiếng Nhật cùng Thầy Hậu. Sensei sẽ liên hệ lại với bạn qua số điện thoại <strong className="text-[#34383D]">{formData.phone}</strong> sớm nhất!
                    </p>
                    <button
                      onClick={() => setSubmitted(false)}
                      className="mt-4 px-6 py-2.5 text-xs font-semibold text-[#B99B62] bg-[#F6F2E9] hover:bg-[#EADBCA]/50 rounded-xl transition-all cursor-pointer"
                    >
                      Gửi yêu cầu khác
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                      <h2 className="text-xl font-bold text-[#34383D] font-serif">
                        Đăng Ký Nhận Tư Vấn Lộ Trình 1-1
                      </h2>
                      <p className="text-xs text-[#666C73] mt-1">
                        Điền thông tin bên dưới để nhận tài liệu kiểm tra trình độ và tư vấn miễn phí.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-[#34383D]">
                          Họ và tên của bạn <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="Ví dụ: Nguyễn Văn An"
                          className="w-full px-4 py-2.5 rounded-xl border border-[#E2E3E4] bg-[#FCFAF6] text-xs sm:text-sm text-[#34383D] focus:outline-none focus:border-[#B99B62]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-[#34383D]">
                          Số điện thoại (Zalo) <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="tel"
                          required
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="0988 123 456"
                          className="w-full px-4 py-2.5 rounded-xl border border-[#E2E3E4] bg-[#FCFAF6] text-xs sm:text-sm text-[#34383D] focus:outline-none focus:border-[#B99B62]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-[#34383D]">
                          Email nhận tài liệu
                        </label>
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="ban@example.com"
                          className="w-full px-4 py-2.5 rounded-xl border border-[#E2E3E4] bg-[#FCFAF6] text-xs sm:text-sm text-[#34383D] focus:outline-none focus:border-[#B99B62]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-[#34383D]">
                          Cấp độ JLPT bạn quan tâm
                        </label>
                        <select
                          value={formData.targetLevel}
                          onChange={(e) => setFormData({ ...formData, targetLevel: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-xl border border-[#E2E3E4] bg-[#FCFAF6] text-xs sm:text-sm text-[#34383D] focus:outline-none focus:border-[#B99B62]"
                        >
                          <option value="N5">JLPT N5 (Người mới bắt đầu)</option>
                          <option value="N4">JLPT N4 (Sơ cấp 2)</option>
                          <option value="N3">JLPT N3 (Trung cấp)</option>
                          <option value="N2">JLPT N2 (Thượng cấp)</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-[#34383D]">
                        Mục tiêu hoặc khó khăn hiện tại của bạn
                      </label>
                      <textarea
                        rows={3}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="Ví dụ: Em muốn thi N3 vào kỳ tháng 12 tới nhưng hiện đang rất yếu phần nghe hiểu và ngữ pháp..."
                        className="w-full px-4 py-2.5 rounded-xl border border-[#E2E3E4] bg-[#FCFAF6] text-xs sm:text-sm text-[#34383D] focus:outline-none focus:border-[#B99B62]"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 px-6 text-sm font-semibold text-white bg-[#B99B62] hover:bg-[#A5874E] rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      Gửi thông tin cho Sensei
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
