"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn, Lock, Mail, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useAuth } from "@/contexts/AuthContext";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();

  const redirectParam = searchParams?.get("redirect");
  // Validate redirect URL: must be relative path starting with single '/' to avoid open redirect
  const safeRedirect =
    redirectParam && redirectParam.startsWith("/") && !redirectParam.startsWith("//")
      ? redirectParam
      : null;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const res = await login(email, password);
      if (res.success) {
        const isTeacher = res.role === "TEACHER" || res.role === "ADMIN";
        setSuccessMsg(
          isTeacher
            ? "Đăng nhập thành công với vai trò Giáo viên Quản trị!"
            : "Đăng nhập thành công với vai trò Học viên!"
        );
        setTimeout(() => {
          if (isTeacher) {
            router.push(safeRedirect || "/admin");
          } else {
            router.push(safeRedirect || "/");
          }
        }, 600);
      } else {
        setErrorMsg(res.message || "Email hoặc mật khẩu không chính xác.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Đã xảy ra lỗi khi đăng nhập. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md space-y-6">
      {/* Logo & Heading */}
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-[#B99B62] text-white mx-auto flex items-center justify-center font-serif text-2xl font-bold shadow-sm">
          先生
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#34383D] font-serif">
          Đăng Nhập Tài Khoản
        </h1>
        <p className="text-xs sm:text-sm text-[#666C73]">
          Truy cập nền tảng đào tạo tiếng Nhật Sensei Nihongo
        </p>
      </div>

      {/* Form Card */}
      <div className="bg-white rounded-3xl p-8 border border-[#EADBCA] shadow-sm space-y-6">
        {errorMsg && (
          <div className="p-3.5 bg-[#FDF2F2] border border-[#D32F2F] text-[#D32F2F] rounded-xl text-xs flex items-center gap-2 animate-in fade-in">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 bg-[#EEF7F2] border border-[#2E7D32] text-[#2E7D32] rounded-xl text-xs flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#34383D]">Địa chỉ Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#666C73] absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vidu@nihongo.edu.vn"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E2E3E4] bg-[#FCFAF6] text-xs sm:text-sm text-[#34383D] focus:outline-none focus:border-[#B99B62] transition-colors"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[#34383D]">Mật khẩu</label>
              <Link
                href="/forgot-password"
                className="text-[11px] font-semibold text-[#B99B62] hover:underline"
              >
                Quên mật khẩu?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#666C73] absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E2E3E4] bg-[#FCFAF6] text-xs sm:text-sm text-[#34383D] focus:outline-none focus:border-[#B99B62] transition-colors"
              />
            </div>
          </div>

          <div className="flex items-center">
            <label className="flex items-center gap-2 cursor-pointer text-xs text-[#666C73]">
              <input
                type="checkbox"
                defaultChecked
                className="rounded border-[#E2E3E4] text-[#B99B62] focus:ring-[#B99B62]"
              />
              <span>Ghi nhớ phiên đăng nhập trên thiết bị này</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#B99B62] hover:bg-[#A5874E] rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <span>Đang xác thực tài khoản...</span>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                Đăng nhập vào hệ thống
              </>
            )}
          </button>
        </form>

        <div className="pt-4 border-t border-[#E2E3E4] text-center text-xs text-[#666C73]">
          Chưa có tài khoản học viên?{" "}
          <Link
            href={safeRedirect ? `/register?redirect=${encodeURIComponent(safeRedirect)}` : "/register"}
            className="font-bold text-[#B99B62] hover:underline"
          >
            Đăng ký ngay tại đây
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F6F2E9]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <Suspense fallback={<div className="text-center text-xs text-[#725B30]">Đang tải...</div>}>
          <LoginForm />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
