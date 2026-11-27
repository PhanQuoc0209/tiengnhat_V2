"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  Layers,
  FileSpreadsheet,
  FileText,
  Video,
  UserCheck,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useAuth } from "@/contexts/AuthContext";
import { BRAND_CONFIG, getInitials } from "@/config/branding";
import { fetchApi } from "@/lib/api";

interface AdminNavItem {
  href: string;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

const adminNavItems: AdminNavItem[] = [
  { href: "/admin", label: "Tổng quan Quản trị", shortLabel: "Tổng quan", icon: LayoutDashboard },
  { href: "/admin/enrollments", label: "Yêu cầu Ghi danh", shortLabel: "Duyệt đơn", icon: UserCheck, badge: "Duyệt đơn" },
  { href: "/admin/students", label: "Quản lý Học viên", shortLabel: "Học viên", icon: Users },
  { href: "/admin/courses", label: "Quản lý Khóa học", shortLabel: "Khóa học", icon: BookOpen },
  { href: "/admin/lessons", label: "Quản lý Bài học", shortLabel: "Bài học", icon: Layers },
  { href: "/admin/content", label: "Nội dung & Kho kiến thức", shortLabel: "Nội dung & Kho kiến thức", icon: FileText, badge: "AI Prompt" },
  { href: "/admin/videos", label: "Video & Phụ đề", shortLabel: "Video", icon: Video, badge: "Subtitles" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();

  const [pendingCount, setPendingCount] = useState<number>(0);
  const [localTeacher, setLocalTeacher] = useState<boolean>(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("sensei_user");
      if (raw) {
        const u = JSON.parse(raw);
        if (u.role === "TEACHER" || u.role === "ADMIN") {
          setLocalTeacher(true);
        }
      }
    } catch {}
  }, []);

  const isAdmin = user?.role === "ADMIN" || user?.role === "TEACHER" || localTeacher;
  const teacherName = user?.fullName || BRAND_CONFIG.teacher.name;
  const teacherInitials = getInitials(teacherName, BRAND_CONFIG.teacher.initials);

  // Load pending enrollments count for badge
  useEffect(() => {
    if (!isAdmin) return;
    let isCancelled = false;

    async function loadPending() {
      try {
        const res = await fetchApi<{
          success: boolean;
          stats?: { pendingCount: number };
        }>("/admin/enrollments?status=PENDING&limit=1");

        if (!isCancelled && res?.stats) {
          setPendingCount(res.stats.pendingCount || 0);
        }
      } catch {
        // Silently ignore badge fetch error
      }
    }

    loadPending();
    return () => {
      isCancelled = true;
    };
  }, [isAdmin]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F2E9] dark:bg-[#05070a] text-[#34383D] dark:text-[#dfe7e0]">
      {/* 1. GLOBAL NAVBAR (Shared with Student platform) */}
      <Navbar />

      {/* 2. TEACHER CONTROL BAR & SUBNAV (Seamless modern platform toolbar) */}
      <div className="bg-[#FCFAF6] dark:bg-[#0c121d] border-b border-[#EADBCA] dark:border-slate-800 shadow-2xs sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Top Bar: Teacher Identity & Quick Switch */}
          <div className="py-3 flex flex-wrap items-center justify-between gap-3 border-b border-[#F0ECE1] dark:border-slate-800/80">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#725B30] text-white flex items-center justify-center font-serif text-sm font-bold shadow-2xs border border-[#594623] shrink-0">
                {BRAND_CONFIG.logoKanji}
              </div>
              <div className="overflow-hidden">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-[#34383D] dark:text-white font-serif">
                    Không Gian Giảng Dạy &amp; Quản Trị
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[#EEF7F2] dark:bg-emerald-950/60 text-[#2E7D32] dark:text-emerald-400 text-[10px] font-extrabold uppercase tracking-wider">
                    {user?.role || "TEACHER"}
                  </span>
                </div>
                <div className="text-[11px] text-[#725B30] dark:text-amber-400 flex items-center gap-1.5 truncate">
                  <ShieldCheck className="w-3 h-3 text-[#B99B62]" />
                  <span>{teacherName}</span>
                  <span className="text-[#A0A4A8]">•</span>
                  <span className="text-[#666C73] dark:text-slate-400">{BRAND_CONFIG.teacher.roleBadge}</span>
                </div>
              </div>
            </div>

            {/* Quick Actions & Links */}
            <div className="flex items-center gap-2">
              {pendingCount > 0 && (
                <Link
                  href="/admin/enrollments"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF8E1] dark:bg-amber-950/50 border border-[#FFE082] dark:border-amber-800 text-xs font-bold text-[#E65100] dark:text-amber-300 hover:bg-[#FFECB3] transition-colors"
                >
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E65100] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#E65100]" />
                  </span>
                  <span>{pendingCount} đơn chờ duyệt</span>
                </Link>
              )}

              <Link
                href="/"
                className="text-xs font-semibold text-[#725B30] dark:text-amber-400 hover:text-[#B99B62] bg-white dark:bg-[#111827] border border-[#D8C7A8] dark:border-slate-700 px-3 py-1.5 rounded-xl hover:bg-[#F6F2E9] dark:hover:bg-slate-800 transition-all flex items-center gap-1.5 shadow-2xs"
              >
                <span>Xem giao diện Học viên</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {/* Subnav Tabs: 8 Management Modules */}
          <nav
            aria-label="Teacher Navigation"
            className="flex items-center gap-1.5 py-2.5 overflow-x-auto no-scrollbar scroll-smooth"
          >
            {adminNavItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);

              const hasPendingBadge =
                item.href === "/admin/enrollments" && pendingCount > 0;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                    isActive
                      ? "bg-[#725B30] text-white shadow-2xs"
                      : "text-[#666C73] dark:text-slate-400 hover:text-[#34383D] dark:hover:text-white hover:bg-[#F6F2E9] dark:hover:bg-slate-800"
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 ${
                      isActive ? "text-white" : "text-[#B99B62]"
                    }`}
                  />
                  <span>{item.shortLabel}</span>
                  {hasPendingBadge ? (
                    <span
                      className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded-full ${
                        isActive
                          ? "bg-white text-[#725B30]"
                          : "bg-[#E65100] text-white"
                      }`}
                    >
                      {pendingCount}
                    </span>
                  ) : item.badge && !isActive ? (
                    <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-[#F6F2E9] dark:bg-slate-800 text-[#725B30] dark:text-amber-400 border border-[#D8C7A8] dark:border-slate-700">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* 3. MAIN WORKSPACE CONTAINER (Spacious, unified with Student layout) */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {!isAdmin ? (
          <div className="min-h-[50vh] flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-[#EADBCA] shadow-sm text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 mx-auto flex items-center justify-center">
                <AlertTriangle className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-bold text-[#34383D] font-serif">
                Khu vực Dành riêng cho Giáo viên
              </h2>
              <p className="text-xs sm:text-sm text-[#666C73] leading-relaxed">
                Tài khoản hiện tại không có quyền truy cập không gian quản trị. Vui lòng đăng nhập bằng tài khoản Giáo viên ({BRAND_CONFIG.teacher.name}) để tiếp tục.
              </p>
              <div className="pt-2 flex flex-col gap-2 justify-center">
                <button
                  type="button"
                  onClick={() => {
                    const mockTeacher = {
                      id: "teacher-sensei-hau",
                      email: "sensei@nihongo.edu.vn",
                      fullName: "Thầy Hậu Huỳnh (Sensei)",
                      role: "TEACHER",
                      avatarUrl: "/images/sensei-avatar-cutout.png",
                      createdAt: new Date().toISOString(),
                    };
                    localStorage.setItem("sensei_user", JSON.stringify(mockTeacher));
                    localStorage.setItem("sensei_user_name", mockTeacher.fullName);
                    localStorage.setItem("nihongo_session_token", "demo-teacher-token");
                    setLocalTeacher(true);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-[#2D6A4F] text-white text-xs font-bold hover:bg-[#1B4332] transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Vào nhanh với quyền Thầy Hậu Huỳnh (Sensei)</span>
                </button>
                <div className="flex flex-col sm:flex-row gap-2 justify-center">
                  <button
                    type="button"
                    onClick={() => router.push("/login")}
                    className="px-5 py-2.5 rounded-xl bg-[#725B30] text-white text-xs font-bold hover:bg-[#594623] transition-colors cursor-pointer"
                  >
                    Đăng nhập Giáo viên
                  </button>
                  <button
                    type="button"
                    onClick={() => router.push("/")}
                    className="px-5 py-2.5 rounded-xl bg-[#FCFAF6] border border-[#EADBCA] text-[#34383D] text-xs font-semibold hover:bg-[#F6F2E9] transition-colors cursor-pointer"
                  >
                    Về trang chủ
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          children
        )}
      </main>

      {/* 4. GLOBAL FOOTER (Shared platform footer) */}
      <Footer />
    </div>
  );
}
