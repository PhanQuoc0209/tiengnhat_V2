"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, ArrowLeft, CheckCircle2, ShieldCheck, KeyRound } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 700);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F2E9]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#B99B62] text-white mx-auto flex items-center justify-center font-serif text-2xl font-bold shadow-sm">
              先生
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#34383D] font-serif">
              Quên Mật Khẩu
            </h1>
            <p className="text-xs sm:text-sm text-[#666C73]">
              Nhập email đã đăng ký để nhận liên kết khôi phục mật khẩu từ hệ thống
            </p>
          </div>

          <div className="bg-white rounded-3xl p-8 border border-[#EADBCA] shadow-sm space-y-6">
            {submitted ? (
              <div className="text-center space-y-4 py-4">
                <div className="w-12 h-12 rounded-full bg-[#EEF7F2] text-[#2E7D32] mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h2 className="text-lg font-bold text-[#34383D]">Đã gửi hướng dẫn khôi phục!</h2>
                <p className="text-xs text-[#666C73] leading-relaxed">
                  Chúng tôi đã gửi đường dẫn đặt lại mật khẩu đến email: <br />
                  <span className="font-bold text-[#34383D]">{email}</span>. Vui lòng kiểm tra hộp
                  thư đến (hoặc hòm thư Spam) để hoàn tất.
                </p>

                <div className="pt-2">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B99B62] hover:underline"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Quay lại trang Đăng nhập</span>
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#34383D]">Email của bạn</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#666C73] absolute left-3.5 top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="email@example.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E2E3E4] bg-[#FCFAF6] text-xs sm:text-sm text-[#34383D] focus:outline-none focus:border-[#B99B62]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#B99B62] hover:bg-[#A5874E] rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>{loading ? "Đang gửi yêu cầu..." : "Gửi yêu cầu khôi phục"}</span>
                </button>

                <div className="pt-4 border-t border-[#E2E3E4] text-center text-xs text-[#666C73]">
                  Nhớ lại mật khẩu?{" "}
                  <Link href="/login" className="font-bold text-[#B99B62] hover:underline">
                    Đăng nhập ngay
                  </Link>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
