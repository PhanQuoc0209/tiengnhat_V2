"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  BookOpen,
  User,
  Mail,
  Phone,
  Target,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Settings,
  LogOut,
  RotateCcw,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { fetchApi } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import {
  PageHeader,
  EnrollmentStatusBadge,
  JLPTBadge,
  RoleBadge,
  EmptyState,
  CardSkeleton,
} from "@/components/ui";

interface CourseInfo {
  id: string;
  title: string;
  slug: string;
  subtitle?: string;
  price?: number;
  badge?: string;
  level?: {
    id: string;
    code: string;
    title: string;
  };
}

interface EnrollmentItem {
  id: string;
  courseId: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  appliedAt: string;
  reviewedAt?: string | null;
  rejectionReason?: string | null;
  notes?: string | null;
  reapplyCount?: number;
  course: CourseInfo;
}

export default function StudentAccountPage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();

  const [enrollments, setEnrollments] = useState<EnrollmentItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [filterTab, setFilterTab] = useState<"ALL" | "APPROVED" | "PENDING" | "REJECTED">("ALL");

  useEffect(() => {
    async function loadEnrollments() {
      if (!isAuthenticated) return;
      setLoading(true);
      setErrorMsg(null);

      try {
        const res = await fetchApi<any>("/enrollments/my");
        const list: EnrollmentItem[] = Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res)
          ? res
          : [];
        setEnrollments(list);
      } catch (err: any) {
        setErrorMsg(err.message || "Không thể tải danh sách khóa học. Vui lòng thử lại.");
      } finally {
        setLoading(false);
      }
    }

    loadEnrollments();
  }, [isAuthenticated]);

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  // Filtered list based on tab
  const filteredList = enrollments.filter((item) => {
    if (filterTab === "ALL") return true;
    return item.status === filterTab;
  });

  const approvedCount = enrollments.filter((e) => e.status === "APPROVED").length;
  const pendingCount = enrollments.filter((e) => e.status === "PENDING").length;
  const rejectedCount = enrollments.filter((e) => e.status === "REJECTED").length;

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return "—";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* 1. PAGE HEADER */}
      <PageHeader
        tag="TÀI KHOẢN HỌC VIÊN"
        role="STUDENT"
        title="Tài Khoản &amp; Khóa Học Của Tôi"
        subtitle="Quản lý hồ sơ cá nhân và theo dõi tình trạng phê duyệt các khóa học tiếng Nhật JLPT cùng Hậu Huỳnh"
        breadcrumbs={[
          { label: "Trang chủ", href: "/" },
          { label: "Tài khoản học viên" },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/settings"
              className="px-4 py-2 rounded-none bg-[var(--surface-2)] border border-[var(--line)] text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface)] hover:border-[var(--ai)] transition-all flex items-center gap-1.5 shadow-2xs"
            >
              <Settings className="w-3.5 h-3.5 text-[var(--ai)]" />
              <span>Chỉnh sửa hồ sơ</span>
            </Link>
            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-none bg-[var(--surface-2)] border border-[var(--line)] text-xs font-semibold text-[#D32F2F] hover:bg-rose-500/10 hover:border-rose-500/30 transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Đăng xuất</span>
            </button>
          </div>
        }
      />

      {/* 2. PROFILE & QUICK STATS CARDS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Personal Info Card (Col 8) */}
        <div className="lg:col-span-8 bg-[var(--surface)] frame rounded-none p-6 sm:p-7 border border-[var(--line)] shadow-2xs space-y-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[var(--line)]">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-none bg-[var(--ai)] text-white flex items-center justify-center font-bold text-xl shadow-xs border border-[var(--line-2)] shrink-0">
                {user?.fullName?.charAt(0) || "U"}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-bold text-[var(--ink)] font-serif">
                    {user?.fullName || "Học viên Sensei Nihongo"}
                  </h2>
                  <RoleBadge role="STUDENT" size="sm" />
                </div>
                <p className="text-xs text-[var(--ink-2)] mt-0.5">
                  Thành viên tham gia nền tảng đào tạo tiếng Nhật
                </p>
              </div>
            </div>

            <Link
              href="/dashboard/settings"
              className="text-xs font-semibold text-[var(--ai)] hover:underline underline-offset-4"
            >
              Chỉnh sửa thông tin →
            </Link>
          </div>

          {/* Key Profile Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs">
            <div className="p-3.5 rounded-none bg-[var(--surface-2)] border border-[var(--line)] space-y-1">
              <div className="flex items-center gap-1.5 text-[var(--ink-2)]">
                <Mail className="w-3.5 h-3.5 text-[var(--ai)]" />
                <span className="font-semibold text-[11px] uppercase tracking-wider">Email</span>
              </div>
              <p className="font-medium text-[var(--ink)] truncate" title={user?.email}>
                {user?.email || "Chưa cập nhật"}
              </p>
            </div>

            <div className="p-3.5 rounded-none bg-[var(--surface-2)] border border-[var(--line)] space-y-1">
              <div className="flex items-center gap-1.5 text-[var(--ink-2)]">
                <Phone className="w-3.5 h-3.5 text-[var(--ai)]" />
                <span className="font-semibold text-[11px] uppercase tracking-wider">Số điện thoại</span>
              </div>
              <p className="font-medium text-[var(--ink)]">
                {user?.phone || "Chưa cập nhật"}
              </p>
            </div>

            <div className="p-3.5 rounded-none bg-[var(--surface-2)] border border-[var(--line)] space-y-1">
              <div className="flex items-center gap-1.5 text-[var(--ink-2)]">
                <Target className="w-3.5 h-3.5 text-[var(--ai)]" />
                <span className="font-semibold text-[11px] uppercase tracking-wider">Mục tiêu JLPT</span>
              </div>
              <div className="pt-0.5">
                <JLPTBadge level={user?.profile?.targetLevel || "N5"} size="sm" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Summary Card (Col 4) */}
        <div className="lg:col-span-4 bg-[var(--surface)] frame rounded-none p-6 sm:p-7 border border-[var(--line)] shadow-2xs flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-[var(--ai)]" />
              <span>Tổng quan học tập</span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-3.5 rounded-none bg-emerald-500/10 border border-emerald-500/30">
                <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 block font-serif">
                  {approvedCount}
                </span>
                <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">Đang học</span>
              </div>

              <div className="p-3.5 rounded-none bg-amber-500/10 border border-amber-500/30">
                <span className="text-2xl font-black text-amber-600 dark:text-amber-400 block font-serif">
                  {pendingCount}
                </span>
                <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300">Chờ duyệt</span>
              </div>
            </div>
          </div>

          <Link
            href="/courses"
            className="w-full py-2.5 px-4 rounded-none bg-[var(--surface-2)] hover:bg-[var(--surface)] border border-[var(--line)] text-xs font-bold text-[var(--ink)] hover:border-[var(--ai)] flex items-center justify-center gap-1.5 transition-all shadow-2xs"
          >
            <BookOpen className="w-4 h-4 text-[var(--ai)]" />
            <span>Khám phá thêm khóa học JLPT</span>
          </Link>
        </div>
      </div>

      {/* 3. MY COURSES SECTION (ENROLLMENT TRACKER) */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <GraduationCap className="w-6 h-6 text-[var(--ai)]" />
            <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--ink)] font-serif">
              Khóa Học Của Tôi
            </h2>
          </div>

          {/* Filter Status Tabs */}
          <div className="flex items-center gap-1.5 bg-[var(--surface)] p-1 rounded-none border border-[var(--line)] shadow-2xs overflow-x-auto text-xs">
            <button
              onClick={() => setFilterTab("ALL")}
              className={`px-3 py-1.5 rounded-none font-bold transition-all cursor-pointer ${
                filterTab === "ALL"
                  ? "bg-[var(--ai)] text-white shadow-2xs"
                  : "text-[var(--ink-2)] hover:text-[var(--ink)]"
              }`}
            >
              Tất cả ({enrollments.length})
            </button>
            <button
              onClick={() => setFilterTab("APPROVED")}
              className={`px-3 py-1.5 rounded-none font-bold transition-all cursor-pointer ${
                filterTab === "APPROVED"
                  ? "bg-emerald-600 text-white shadow-2xs"
                  : "text-[var(--ink-2)] hover:text-emerald-600"
              }`}
            >
              Đang học ({approvedCount})
            </button>
            <button
              onClick={() => setFilterTab("PENDING")}
              className={`px-3 py-1.5 rounded-none font-bold transition-all cursor-pointer ${
                filterTab === "PENDING"
                  ? "bg-[var(--ai)] text-white shadow-2xs"
                  : "text-[var(--ink-2)] hover:text-[var(--ai)]"
              }`}
            >
              Chờ xác nhận ({pendingCount})
            </button>
            {rejectedCount > 0 && (
              <button
                onClick={() => setFilterTab("REJECTED")}
                className={`px-3 py-1.5 rounded-none font-bold transition-all cursor-pointer ${
                  filterTab === "REJECTED"
                    ? "bg-rose-600 text-white shadow-2xs"
                    : "text-[var(--ink-2)] hover:text-rose-600"
                }`}
              >
                Bị từ chối ({rejectedCount})
              </button>
            )}
          </div>
        </div>

        {/* Content Area: Loading / Error / Empty / List */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : errorMsg ? (
          <div className="bg-[var(--surface)] rounded-none p-8 text-center border border-rose-300 dark:border-rose-900 shadow-2xs space-y-3">
            <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
            <p className="text-sm font-semibold text-[var(--ink)]">{errorMsg}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-none bg-[var(--ai)] text-white text-xs font-bold hover:brightness-105 cursor-pointer shadow-2xs"
            >
              Thử tải lại
            </button>
          </div>
        ) : filteredList.length === 0 ? (
          <EmptyState
            icon={<GraduationCap className="w-7 h-7" />}
            title={
              filterTab === "ALL"
                ? "Bạn chưa đăng ký khóa học nào"
                : filterTab === "APPROVED"
                ? "Chưa có khóa học nào được duyệt"
                : filterTab === "PENDING"
                ? "Không có yêu cầu nào đang chờ xác nhận"
                : "Không có yêu cầu nào bị từ chối"
            }
            description="Hãy khám phá các chương trình đào tạo JLPT từ N5 đến N2 được Hậu Huỳnh trực tiếp giảng dạy và đồng hành."
            action={
              <Link
                href="/courses"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-none bg-[var(--ai)] hover:brightness-105 text-white text-xs font-bold shadow-2xs transition-all"
              >
                <BookOpen className="w-4 h-4" />
                <span>Khám phá các khóa học JLPT</span>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredList.map((item) => {
              const course = item.course;
              const isApproved = item.status === "APPROVED";
              const isPending = item.status === "PENDING";
              const isRejected = item.status === "REJECTED";

              return (
                <div
                  key={item.id}
                  className="bg-[var(--surface)] rounded-none p-6 sm:p-7 border border-[var(--line)] shadow-2xs hover:border-[var(--ai)] transition-all flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-4">
                    {/* Top Row: JLPT Badge & Status Badge */}
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <JLPTBadge level={course?.level?.code || "N5"} size="sm" />
                        {course?.badge && (
                          <span className="text-[10px] font-semibold text-[var(--ai)] bg-[var(--ai)]/10 px-2.5 py-0.5 rounded-none border border-[var(--ai)]/20">
                            {course.badge}
                          </span>
                        )}
                      </div>
                      <EnrollmentStatusBadge status={item.status} size="sm" />
                    </div>

                    {/* Course Title & Subtitle */}
                    <div className="space-y-1.5">
                      <h3 className="text-lg sm:text-xl font-bold text-[var(--ink)] font-serif leading-snug">
                        {course?.title || "Khóa học tiếng Nhật"}
                      </h3>
                      {course?.subtitle && (
                        <p className="text-xs text-[var(--ink-2)] italic line-clamp-2">
                          {course.subtitle}
                        </p>
                      )}
                    </div>

                    {/* Teacher & Metadata */}
                    <div className="pt-2 border-t border-[var(--line)] text-xs text-[var(--ink-2)] space-y-1">
                      <p>
                        <span className="font-semibold text-[var(--ink)]">Giảng viên:</span> Hậu Huỳnh • ホウ先生
                      </p>
                      <p>
                        <span className="font-semibold text-[var(--ink)]">Ngày đăng ký:</span> {formatDate(item.appliedAt)}
                      </p>
                      {item.reviewedAt && (
                        <p>
                          <span className="font-semibold text-[var(--ink)]">Ngày xét duyệt:</span> {formatDate(item.reviewedAt)}
                        </p>
                      )}
                    </div>

                    {/* Status Feedback Boxes */}
                    {isApproved && (
                      <div className="p-3.5 rounded-none bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-600 dark:text-emerald-400 space-y-1">
                        <div className="font-bold flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Đã xác nhận tham gia lớp học!</span>
                        </div>
                        <p className="text-[11px] leading-relaxed text-emerald-600/90 dark:text-emerald-400/90">
                          Bạn đã được Hậu Huỳnh phê duyệt. Hãy vào học và luyện tập các bài giảng ngay hôm nay.
                        </p>
                      </div>
                    )}

                    {isPending && (
                      <div className="p-3.5 rounded-none bg-[var(--surface-2)] border border-[var(--line)] text-xs text-[var(--ink)] space-y-1">
                        <div className="font-bold flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-[var(--ai)]" />
                          <span>Đang chờ giáo viên xác nhận</span>
                        </div>
                        <p className="text-[11px] leading-relaxed text-[var(--ink-2)]">
                          Yêu cầu của bạn đang được Hậu Huỳnh xem xét. Bạn sẽ nhận được thông báo ngay khi đơn được duyệt.
                        </p>
                        {item.notes && (
                          <p className="text-[11px] text-[var(--ink-2)] italic pt-1 border-t border-[var(--line)]">
                            Ghi chú của bạn: &ldquo;{item.notes}&rdquo;
                          </p>
                        )}
                      </div>
                    )}

                    {isRejected && (
                      <div className="p-3.5 rounded-none bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 dark:text-rose-400 space-y-1.5">
                        <div className="font-bold flex items-center gap-1.5">
                          <AlertCircle className="w-4 h-4" />
                          <span>Chưa được phê duyệt</span>
                        </div>
                        {item.rejectionReason ? (
                          <div className="p-2 rounded-none bg-[var(--surface)] border border-rose-500/20 text-[11px] text-rose-600 dark:text-rose-400">
                            <span className="font-bold">Lý do từ Hậu Huỳnh:</span> {item.rejectionReason}
                          </div>
                        ) : (
                          <p className="text-[11px] text-[var(--ink-2)]">
                            Yêu cầu chưa được duyệt. Bạn có thể kiểm tra lại thông tin và nộp lại đơn đăng ký.
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Action CTA Button */}
                  <div className="pt-3 border-t border-[var(--line)]">
                    {isApproved && (
                      <Link
                        href={`/courses/${course?.slug || ""}`}
                        className="w-full py-2.5 px-4 rounded-none bg-[var(--ai)] hover:brightness-105 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-2xs"
                      >
                        <span>Vào học ngay</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    )}

                    {isPending && (
                      <Link
                        href={`/courses/${course?.slug || ""}`}
                        className="w-full py-2.5 px-4 rounded-none bg-[var(--surface-2)] hover:bg-[var(--surface)] border border-[var(--line)] text-xs font-bold text-[var(--ink)] hover:border-[var(--ai)] flex items-center justify-center gap-1.5 transition-all shadow-2xs"
                      >
                        <span>Xem chi tiết khóa học</span>
                        <ExternalLink className="w-3.5 h-3.5 text-[var(--ai)]" />
                      </Link>
                    )}

                    {isRejected && (
                      <Link
                        href={`/courses/${course?.slug || ""}?confirm=1`}
                        className="w-full py-2.5 px-4 rounded-none bg-[var(--ai)] hover:brightness-105 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-2xs"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Nộp lại đơn đăng ký</span>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
