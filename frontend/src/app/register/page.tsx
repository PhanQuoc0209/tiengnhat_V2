"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { User, Mail, Phone, Lock, CheckCircle2, AlertCircle, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useAuth } from "@/contexts/AuthContext";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { register } = useAuth();

  const redirectParam = searchParams?.get("redirect");
  const safeRedirect =
    redirectParam && redirectParam.startsWith("/") && !redirectParam.startsWith("//")
      ? redirectParam
      : null;

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    targetLevel: "N5" as "N5" | "N4" | "N3" | "N2" | "N1",
    password: "",
    confirmPassword: "",
    agreed: true,
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [success, setSuccess] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (formData.password !== formData.confirmPassword) {
      setErrorMsg("Mật khẩu xác nhận không khớp. Vui lòng kiểm tra lại.");
      return;
    }

    if (formData.password.length < 6) {
      setErrorMsg("Mật khẩu phải có độ dài tối thiểu 6 ký tự.");
      return;
    }

    setLoading(true);

    try {
      const res = await register({
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        targetLevel: formData.targetLevel,
      });

      if (res.success) {
        setSuccess(true);
      } else {
        setErrorMsg(res.message || "Đăng ký thất bại. Email có thể đã tồn tại.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Đã xảy ra lỗi trong quá trình đăng ký.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-lg space-y-6">
      {/* Heading */}
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-[#B99B62] text-white mx-auto flex items-center justify-center font-serif text-2xl font-bold shadow-sm">
          先生
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#34383D] font-serif">
          Đăng Ký Tài Khoản Học Viên
        </h1>
        <p className="text-xs sm:text-sm text-[#666C73]">
          Bắt đầu lộ trình học tiếng Nhật cá nhân hóa cùng Thầy Hậu Huỳnh
        </p>
      </div>

      {/* Form Card */}
      <div className="bg-white rounded-3xl p-8 border border-[#EADBCA] shadow-sm space-y-6">
        {success ? (
          <div className="text-center py-8 space-y-4 animate-in fade-in">
            <div className="w-16 h-16 rounded-full bg-[#EEF7F2] text-[#2E7D32] mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-[#34383D] font-serif">
              Chào mừng bạn đến với Sensei Nihongo!
            </h2>
            <p className="text-xs sm:text-sm text-[#666C73] max-w-sm mx-auto leading-relaxed">
              Tài khoản học viên của bạn đã được khởi tạo thành công với mục tiêu cấp độ{" "}
              <strong className="text-[#B99B62]">JLPT {formData.targetLevel}</strong>.
            </p>
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href={safeRedirect || "/dashboard"}
                className="w-full sm:w-auto py-3 px-6 bg-[#B99B62] hover:bg-[#A5874E] text-white font-bold rounded-xl text-xs sm:text-sm transition-all shadow-xs inline-flex items-center justify-center gap-2"
              >
                <span>{safeRedirect ? "Tiếp Tục Đăng Ký Khóa Học" : "Vào Không Gian Học Tập Ngay"}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleRegister} className="space-y-4">
            {errorMsg && (
              <div className="p-3.5 bg-[#FDF2F2] border border-[#D32F2F] text-[#D32F2F] rounded-xl text-xs flex items-center gap-2 animate-in fade-in">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#34383D]">Họ và tên của bạn</label>
              <div className="relative">
                <User className="w-4 h-4 text-[#666C73] absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Nguyễn Văn A"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E2E3E4] bg-[#FCFAF6] text-xs sm:text-sm text-[#34383D] focus:outline-none focus:border-[#B99B62] transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#34383D]">Địa chỉ Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#666C73] absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="hocvien@gmail.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E2E3E4] bg-[#FCFAF6] text-xs sm:text-sm text-[#34383D] focus:outline-none focus:border-[#B99B62] transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#34383D]">Số điện thoại</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#666C73] absolute left-3.5 top-3" />
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="0912 345 678"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E2E3E4] bg-[#FCFAF6] text-xs sm:text-sm text-[#34383D] focus:outline-none focus:border-[#B99B62] transition-colors"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#34383D]">Mục tiêu chứng chỉ JLPT</label>
              <div className="grid grid-cols-5 gap-2">
                {(["N5", "N4", "N3", "N2", "N1"] as const).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setFormData({ ...formData, targetLevel: level })}
                    className={`py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                      formData.targetLevel === level
                        ? "bg-[#B99B62] text-white border-[#B99B62] shadow-2xs"
                        : "bg-[#FCFAF6] text-[#666C73] border-[#E2E3E4] hover:border-[#B99B62]"
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#34383D]">Mật khẩu</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#666C73] absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Tối thiểu 6 ký tự"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E2E3E4] bg-[#FCFAF6] text-xs sm:text-sm text-[#34383D] focus:outline-none focus:border-[#B99B62] transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#34383D]">Xác nhận mật khẩu</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#666C73] absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    placeholder="Nhập lại mật khẩu"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E2E3E4] bg-[#FCFAF6] text-xs sm:text-sm text-[#34383D] focus:outline-none focus:border-[#B99B62] transition-colors"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#B99B62] hover:bg-[#A5874E] rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
            >
              {loading ? <span>Đang khởi tạo tài khoản...</span> : <span>Tạo tài khoản học viên</span>}
            </button>
          </form>
        )}

        <div className="pt-4 border-t border-[#E2E3E4] text-center text-xs text-[#666C73]">
          Đã có tài khoản?{" "}
          <Link
            href={safeRedirect ? `/login?redirect=${encodeURIComponent(safeRedirect)}` : "/login"}
            className="font-bold text-[#B99B62] hover:underline"
          >
            Đăng nhập ngay
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F6F2E9]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <Suspense fallback={<div className="text-center text-xs text-[#725B30]">Đang tải...</div>}>
          <RegisterForm />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
