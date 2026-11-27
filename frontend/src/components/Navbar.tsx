"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  GraduationCap,
  Languages,
  Layers,
  BookOpen,
  BookMarked,
  Headphones,
  FileCheck,
  PlayCircle,
  Menu,
  X,
  LogIn,
  LogOut,
  Settings,
  Sparkles,
  ShieldCheck,
  Sun,
  Moon,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { NotificationBell } from "@/components/NotificationBell";
import { SubscriptionModal } from "@/components/SubscriptionModal";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  // Mobile drawer open state
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  // User dropdown menu
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  // Subscription / Upgrade to Plus modal state
  const [subscriptionModalOpen, setSubscriptionModalOpen] = useState(false);
  const userDropdownRef = useRef<HTMLDivElement>(null);

  // Dark/Light theme state
  const [theme, setTheme] = useState<"light" | "dark">("dark");

  const applyThemeToDOM = (t: "light" | "dark") => {
    setTheme(t);
    document.documentElement.dataset.theme = t;
    document.documentElement.setAttribute("data-theme", t);
    document.body.setAttribute("data-theme", t);
    if (t === "dark") {
      document.documentElement.classList.add("dark");
      document.documentElement.classList.remove("light");
      document.body.classList.add("dark");
      document.body.classList.remove("light");
    } else {
      document.documentElement.classList.remove("dark");
      document.documentElement.classList.add("light");
      document.body.classList.remove("dark");
      document.body.classList.add("light");
    }
  };

  useEffect(() => {
    try {
      const current =
        (localStorage.getItem("sensei_theme") as "light" | "dark") ||
        (localStorage.getItem("sensei-theme") as "light" | "dark") ||
        (document.documentElement.dataset.theme as "light" | "dark") ||
        "dark";
      applyThemeToDOM(current);
    } catch {
      // ignore
    }

    const handleThemeChange = (e: any) => {
      const newTheme = e.detail?.theme || e.data?.theme;
      if (newTheme === "light" || newTheme === "dark") {
        applyThemeToDOM(newTheme);
      }
    };

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "sensei_theme" || e.key === "sensei-theme") {
        const newTheme = (e.newValue as "light" | "dark") || "dark";
        applyThemeToDOM(newTheme);
      }
    };

    window.addEventListener("SENSEI_THEME_CHANGE", handleThemeChange);
    window.addEventListener("storage", handleStorageChange);
    return () => {
      window.removeEventListener("SENSEI_THEME_CHANGE", handleThemeChange);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    applyThemeToDOM(next);
    try {
      localStorage.setItem("sensei_theme", next);
      localStorage.setItem("sensei-theme", next);
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent("SENSEI_THEME_CHANGE", { detail: { theme: next } }));

    // Sync with any embedded iframe (such as landing page scene)
    try {
      const iframes = document.querySelectorAll("iframe");
      iframes.forEach((f) => {
        try {
          f.contentWindow?.postMessage({ type: "SENSEI_THEME_CHANGE", theme: next }, "*");
          if (typeof (f.contentWindow as any)?.setKageTheme === "function") {
            (f.contentWindow as any).setKageTheme(next);
          }
        } catch {}
      });
    } catch {}
  };

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        userDropdownRef.current &&
        !userDropdownRef.current.contains(event.target as Node)
      ) {
        setUserDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Horizontal Navigation items matching Image 1
  const horizontalNavItems = [
    { href: "/kanji", label: "KANJI", icon: Languages },
    { href: "/tuvung", label: "TỪ VỰNG", icon: Layers },
    { href: "/nguphap", label: "NGỮ PHÁP", icon: BookOpen },
    { href: "/dochieu", label: "ĐỌC HIỂU", icon: BookMarked },
    { href: "/nghehieu", label: "NGHE HIỂU", icon: Headphones },
    { href: "/luyende", label: "LUYỆN ĐỀ", icon: FileCheck },
    { href: "/video", label: "SHADOWING", icon: PlayCircle },
  ];

  const handleLogout = async () => {
    await logout();
    setUserDropdownOpen(false);
    router.push("/login");
  };

  return (
    <>
      {/* ========================================================================= */}
      {/* TOP HORIZONTAL NAVBAR (Image 3 Kage Translucent Style with Web Form/Font)  */}
      {/* ========================================================================= */}
      <header className="sticky top-0 z-40 w-full bg-[#F7F5EF]/90 dark:bg-[#05070a]/90 backdrop-blur-xl border-b border-[rgba(113,132,119,0.20)] dark:border-[rgba(223,231,224,0.13)] shadow-xs transition-colors">
        <div className="w-full px-[clamp(20px,3.4vw,56px)] h-[84px] flex items-center justify-between gap-4">
            {/* 1. Left Side: Sensei Avatar & Brand Title (Matching Image 1) */}
            <div className="flex items-center gap-3 shrink-0">
              <Link
                href="/"
                className="flex items-center gap-[11px] group select-none shrink-0"
                title="Sensei Nihongo — Trang chủ"
              >
                <div className="w-10 h-10 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Image
                    src="/images/sensei-avatar-cutout.png"
                    alt="Sensei Hau Huynh"
                    width={40}
                    height={40}
                    priority
                    className="w-10 h-10 object-contain drop-shadow-[0_2px_6px_rgba(185,75,80,0.25)]"
                  />
                </div>

                <div className="flex flex-col leading-[1.2] gap-[1px]">
                  <b className="font-bold text-[15px] text-[#343B42] dark:text-[#dfe7e0] tracking-[0.02em] group-hover:text-[#B94B50] dark:group-hover:text-[#e0231c] transition-colors whitespace-nowrap">
                    Sensei Nihongo
                  </b>
                  <i className="not-italic text-[9.5px] font-medium tracking-[0.08em] text-[#5F666D] dark:text-[#aab4ad] font-jp whitespace-nowrap">
                    ホウ先生の教室 • KYOTO REALMS
                  </i>
                </div>
              </Link>
            </div>

            {/* 2. Center: Horizontal Navigation Links (Centered matching Image 2) */}
            <nav className="hidden md:flex items-center justify-center gap-[clamp(10px,1.4vw,26px)] shrink min-w-0 mx-auto">
              {horizontalNavItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="px-1.5 py-1 text-[11px] font-medium tracking-[0.2em] uppercase whitespace-nowrap text-[#5F666D] dark:text-[#aab4ad] hover:text-[#343B42] dark:hover:text-[#dfe7e0] transition-colors"
                >
                  <span>{item.label}</span>
                </Link>
              ))}
            </nav>

            {/* 3. Right Side: Notifications, Theme Switch, Auth, Plus, Mobile Menu */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* Notification Bell */}
              <NotificationBell />

              {/* Dark / Light Mode Toggle Button matching Image 1 */}
              <button
                type="button"
                onClick={toggleTheme}
                title={
                  theme === "light"
                    ? "Đang nền sáng — bấm để chuyển nền tối"
                    : "Đang nền tối — bấm để chuyển nền sáng"
                }
                aria-label="Toggle dark/light theme"
                className="w-9 h-9 rounded-xl border border-[rgba(113,132,119,0.22)] dark:border-white/10 bg-black/5 dark:bg-white/5 text-[#343B42] dark:text-amber-400 hover:bg-black/10 dark:hover:bg-white/10 flex items-center justify-center shadow-xs transition-all cursor-pointer"
              >
                {theme === "light" ? (
                  <Moon className="w-4 h-4 text-[#343B42] transition-transform duration-300 hover:-rotate-12" />
                ) : (
                  <Sun className="w-4 h-4 text-amber-400 transition-transform duration-300 hover:rotate-45" />
                )}
              </button>

              {/* User Section (Matching Image 1 Pill Button) */}
              {user ? (
                /* Logged In User Pill Dropdown Matching Image 1 */
                <div className="relative" ref={userDropdownRef}>
                  <button
                    type="button"
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-[rgba(113,132,119,0.22)] dark:border-white/10 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-[#343B42] dark:text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
                    title={user.fullName || "Tài khoản"}
                  >
                    <LogIn className="w-3.5 h-3.5 text-[#B94B50] dark:text-[#e0231c]" />
                    <span className="truncate max-w-[170px]">{user.fullName || "Tài khoản"}</span>
                  </button>

                  {/* Dropdown Menu */}
                  {userDropdownOpen && (
                    <div className="absolute top-full right-0 w-64 pt-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                      <div className="rounded-xl shadow-xl p-3 space-y-3 bg-[var(--surface)] border border-[var(--line)]">
                        <div className="p-2.5 rounded-lg bg-[var(--surface-2)] border border-[var(--line)] space-y-1">
                          <div className="font-bold text-xs text-[var(--ink)] truncate">
                            {user.fullName}
                          </div>
                          <div className="text-[11px] text-[var(--ink-2)] truncate">
                            {user.email}
                          </div>
                          <div className="flex items-center gap-1.5 pt-1">
                            <span className="px-2 py-0.5 rounded-md bg-[var(--surface)] text-[var(--ai)] border border-[var(--line)] text-[9px] font-extrabold uppercase">
                              Mục tiêu: {user.profile?.targetLevel || "N5"}
                            </span>
                            {(user.role === "ADMIN" || user.role === "TEACHER") && (
                              <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-[9px] font-extrabold uppercase">
                                Giáo viên
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="space-y-1 text-xs">
                          <Link
                            href="/dashboard"
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center gap-2.5 p-2 rounded-lg text-[var(--ink)] hover:bg-[var(--surface-2)] font-semibold"
                          >
                            <BookOpen className="w-4 h-4 text-[var(--ai)]" />
                            <span>Khóa học của tôi</span>
                          </Link>

                          {(user.role === "ADMIN" || user.role === "TEACHER") && (
                            <Link
                              href="/admin"
                              onClick={() => setUserDropdownOpen(false)}
                              className="flex items-center gap-2.5 p-2 rounded-lg text-[var(--ai)] bg-[var(--surface-2)] border border-[var(--line)] font-bold"
                            >
                              <ShieldCheck className="w-4 h-4 text-[var(--ai)]" />
                              <span>Khu vực Quản trị Sensei</span>
                            </Link>
                          )}

                          <Link
                            href="/dashboard/settings"
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center gap-2.5 p-2 rounded-lg text-[var(--ink)] hover:bg-[var(--surface-2)] font-semibold"
                          >
                            <Settings className="w-4 h-4 text-[var(--ink-2)]" />
                            <span>Thông tin cá nhân &amp; Cài đặt</span>
                          </Link>
                        </div>

                        <div className="pt-2 border-t border-[var(--line)]">
                          <button
                            type="button"
                            onClick={handleLogout}
                            className="w-full flex items-center gap-2.5 p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 font-semibold text-xs transition-colors cursor-pointer"
                          >
                            <LogOut className="w-4 h-4" />
                            <span>Đăng xuất</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* Guest: Login button matching Image 1 */
                <Link
                  href="/login"
                  className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-[rgba(113,132,119,0.22)] dark:border-white/10 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-[#343B42] dark:text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#e0231c]" />
                  <span>Đăng nhập</span>
                </Link>
              )}

              {/* Drawer Hamburger Button (2-line Zen aesthetic matching Image 1) */}
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                className="w-8 h-8 flex flex-col justify-center items-end gap-1.5 p-1 rounded-none text-[#343B42] dark:text-[#dfe7e0] hover:text-[#e0231c] transition-colors cursor-pointer"
                aria-label="Mở menu điều hướng"
                title="Menu"
              >
                <span className="w-5 h-0.5 bg-current rounded-full transition-all" />
                <span className="w-3.5 h-0.5 bg-current rounded-full transition-all" />
              </button>
            </div>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* MOBILE SLIDE-IN DRAWER                                                     */}
      {/* ========================================================================= */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden animate-in fade-in duration-200">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMobileDrawerOpen(false)}
          />

          {/* Drawer Panel */}
          <div className="fixed top-0 bottom-0 left-0 w-72 bg-[var(--paper)] shadow-2xl p-4 flex flex-col justify-between overflow-y-auto z-10 animate-in slide-in-from-left duration-200 border-r border-[var(--line)]">
            <div>
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 flex items-center justify-center shrink-0">
                    <Image
                      src="/images/sensei-avatar-cutout.png"
                      alt="Sensei Hau Huynh"
                      width={36}
                      height={36}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div>
                    <span className="font-bold text-sm text-[var(--ink)] block">
                      Sensei Nihongo
                    </span>
                    <span className="text-[10px] text-[var(--ink-3)] block font-jp">
                      ホウ先生の教室
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="p-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Navigation Items in Mobile Drawer */}
              <nav className="py-3 space-y-1">
                {horizontalNavItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname?.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileDrawerOpen(false)}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                        isActive
                          ? "bg-[var(--ai-wash)] text-[var(--ai)] font-bold border border-[var(--ai)]/30"
                          : "text-[var(--ink)] hover:bg-[var(--surface-2)]"
                      }`}
                    >
                      <Icon className="w-4 h-4 text-[var(--ai)]" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Bottom Auth & Plus in Mobile Drawer */}
            <div className="pt-3 border-t border-[var(--line)] space-y-2">
              <button
                type="button"
                onClick={() => {
                  setMobileDrawerOpen(false);
                  setSubscriptionModalOpen(true);
                }}
                className="w-full py-2.5 px-3 rounded-lg bg-gradient-to-r from-[var(--ai)] to-[var(--ai-2)] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                <span>Nâng cấp lên Plus</span>
              </button>

              {user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full py-2 text-center text-xs font-semibold text-rose-600 bg-[var(--surface)] rounded-lg border border-[var(--line)] cursor-pointer"
                >
                  Đăng xuất ({user.fullName})
                </button>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="w-full py-2 text-center text-xs font-bold text-[var(--ink)] bg-[var(--surface)] rounded-lg border border-[var(--line)] block"
                >
                  Đăng nhập tài khoản
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Subscription Modal: "Chọn gói sử dụng web" */}
      <SubscriptionModal
        isOpen={subscriptionModalOpen}
        onClose={() => setSubscriptionModalOpen(false)}
      />
    </>
  );
}
