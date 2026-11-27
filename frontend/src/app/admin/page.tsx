"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Users,
  BookOpen,
  Layers,
  FileSpreadsheet,
  Video,
  Award,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
  UserCheck,
  Clock,
  XCircle,
  AlertCircle,
  Phone,
  Mail,
  FileText,
} from "lucide-react";
import { fetchApi } from "@/lib/api";
import {
  PageHeader,
  StatusBadge,
  EnrollmentStatusBadge,
  JLPTBadge,
  EmptyState,
  ConfirmDialog,
  FormDialog,
} from "@/components/ui";
import { BRAND_CONFIG, getInitials } from "@/config/branding";

interface OverviewMetrics {
  totalStudents: number;
  totalCourses: number;
  totalLessons: number;
  totalExercises: number;
  totalVocab: number;
  totalKanji: number;
}

interface RecentAttempt {
  id: string;
  studentName: string;
  studentEmail: string;
  exerciseTitle: string;
  exerciseType: string;
  score: number;
  passed: boolean;
  time: string;
}

interface RecentProgress {
  id: string;
  studentName: string;
  studentEmail: string;
  lessonTitle: string;
  status: string;
  progressPercent: number;
  time: string;
}

interface PendingEnrollment {
  id: string;
  userId: string;
  courseId: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  appliedAt: string;
  notes?: string | null;
  reapplyCount: number;
  user: {
    id: string;
    fullName: string;
    email: string;
    phone?: string;
  };
  course: {
    id: string;
    title: string;
    slug: string;
    price: number;
    level?: {
      code: string;
      title: string;
    };
  };
}

export default function AdminOverviewPage() {
  const [loading, setLoading] = useState<boolean>(true);
  const [metrics, setMetrics] = useState<OverviewMetrics | null>(null);
  const [recentAttempts, setRecentAttempts] = useState<RecentAttempt[]>([]);
  const [recentProgress, setRecentProgress] = useState<RecentProgress[]>([]);

  // Pending Enrollments Quick Review
  const [pendingEnrollments, setPendingEnrollments] = useState<PendingEnrollment[]>([]);
  const [pendingCount, setPendingCount] = useState<number>(0);
  const [loadingPending, setLoadingPending] = useState<boolean>(true);

  // Quick action modal state
  const [selectedEnrollment, setSelectedEnrollment] = useState<PendingEnrollment | null>(null);
  const [approveDialogOpen, setApproveDialogOpen] = useState<boolean>(false);
  const [approveNotes, setApproveNotes] = useState<string>("");
  const [rejectDialogOpen, setRejectDialogOpen] = useState<boolean>(false);
  const [rejectionReason, setRejectionReason] = useState<string>("");
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const [refreshKey, setRefreshKey] = useState<number>(0);

  // Load Overview Data & Pending Enrollments from real backend
  useEffect(() => {
    let isCancelled = false;

    async function loadData() {
      try {
        const [overviewRes, enrollmentsRes] = await Promise.all([
          fetchApi<{
            metrics: OverviewMetrics;
            recentAttempts: RecentAttempt[];
            recentProgress: RecentProgress[];
          }>("/admin/overview"),
          fetchApi<{
            success: boolean;
            data: PendingEnrollment[];
            stats?: { pendingCount: number };
          }>("/admin/enrollments?status=PENDING&limit=5"),
        ]);

        if (!isCancelled) {
          if (overviewRes && overviewRes.metrics) {
            setMetrics(overviewRes.metrics);
            setRecentAttempts(overviewRes.recentAttempts || []);
            setRecentProgress(overviewRes.recentProgress || []);
          }
          if (enrollmentsRes && enrollmentsRes.success) {
            setPendingEnrollments(enrollmentsRes.data || []);
            if (enrollmentsRes.stats) {
              setPendingCount(enrollmentsRes.stats.pendingCount || 0);
            }
          }
        }
      } catch {
        if (!isCancelled) {
          showToast("error", "Không thể cập nhật số liệu tổng quan từ máy chủ.");
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
          setLoadingPending(false);
        }
      }
    }

    loadData();

    return () => {
      isCancelled = true;
    };
  }, [refreshKey]);

  const refreshAll = () => {
    setLoading(true);
    setLoadingPending(true);
    setRefreshKey((k) => k + 1);
  };

  // Handle Quick Approve
  const handleConfirmApprove = async () => {
    if (!selectedEnrollment) return;
    setActionLoading(true);
    try {
      const res = await fetchApi<{ success: boolean; message?: string }>(
        `/admin/enrollments/${selectedEnrollment.id}/approve`,
        {
          method: "PUT",
          body: JSON.stringify({
            notes: approveNotes.trim() || undefined,
          }),
        }
      );

      if (res && res.success) {
        showToast(
          "success",
          `Đã duyệt học viên ${selectedEnrollment.user.fullName} vào khóa học thành công.`
        );
        setApproveDialogOpen(false);
        setSelectedEnrollment(null);
        refreshAll();
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Phê duyệt thất bại. Vui lòng thử lại.";
      showToast("error", errorMsg);
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Quick Reject
  const handleConfirmReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEnrollment) return;
    if (rejectionReason.trim().length < 5) {
      showToast("error", "Lý do từ chối phải có tối thiểu 5 ký tự.");
      return;
    }

    setActionLoading(true);
    try {
      const res = await fetchApi<{ success: boolean; message?: string }>(
        `/admin/enrollments/${selectedEnrollment.id}/reject`,
        {
          method: "PUT",
          body: JSON.stringify({
            reason: rejectionReason.trim(),
          }),
        }
      );

      if (res && res.success) {
        showToast(
          "success",
          `Đã từ chối đơn ghi danh của ${selectedEnrollment.user.fullName}.`
        );
        setRejectDialogOpen(false);
        setSelectedEnrollment(null);
        refreshAll();
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Từ chối thất bại. Vui lòng thử lại.";
      showToast("error", errorMsg);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Toast Alert */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3 text-xs font-semibold animate-in slide-in-from-bottom-5 border ${
            toast.type === "success"
              ? "bg-[#EEF7F2] text-[#1B5E20] border-[#A5D6A7]"
              : "bg-[#FFEBEE] text-[#C62828] border-[#FFCDD2]"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" />
          ) : (
            <AlertCircle className="w-4 h-4 text-[#D32F2F]" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* PAGE HEADER */}
      <PageHeader
        title="Tổng Quan Quản Trị Hệ Thống"
        subtitle={`Bảng điều khiển trung tâm dành cho ${BRAND_CONFIG.teacher.name}: theo dõi số liệu học viên, xét duyệt đơn ghi danh và giám sát tiến độ học tập thực tế.`}
        tag="Phân Hệ Giáo Viên"
        icon={<ShieldCheck className="w-5 h-5 text-[#B99B62]" />}
        role="TEACHER"
        breadcrumbs={[{ label: "Quản trị" }, { label: "Tổng quan" }]}
        actions={
          <div className="flex items-center gap-2">
            {pendingCount > 0 && (
              <Link
                href="/admin/enrollments"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFF8E1] border border-[#FFE082] text-xs font-bold text-[#E65100] hover:bg-[#FFECB3] transition-colors"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{pendingCount} đơn chờ duyệt</span>
              </Link>
            )}
            <button
              type="button"
              onClick={refreshAll}
              disabled={loading || loadingPending}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#EADBCA] text-xs font-bold text-[#725B30] hover:bg-[#FCFAF6] hover:border-[#B99B62] cursor-pointer transition-all shrink-0 shadow-2xs disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading || loadingPending ? "animate-spin text-[#B99B62]" : ""}`}
              />
              <span>Làm mới số liệu</span>
            </button>
          </div>
        }
      />

      {/* 4 PRIMARY METRIC CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* Total Students */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#EADBCA] shadow-2xs space-y-3">
          <div className="flex items-center justify-between text-[#725B30]">
            <span className="text-xs font-bold uppercase tracking-wider font-serif">
              Tổng Học Viên
            </span>
            <div className="p-2 rounded-xl bg-[#F6F2E9] text-[#725B30]">
              <Users className="w-4 h-4 text-[#B99B62]" />
            </div>
          </div>
          <div className="text-3xl sm:text-4xl font-black font-mono text-[#34383D]">
            {loading ? (
              <span className="inline-block w-12 h-9 bg-[#F6F2E9] rounded-lg animate-pulse" />
            ) : (
              metrics?.totalStudents ?? 0
            )}
          </div>
          <Link
            href="/admin/students"
            className="text-xs text-[#B99B62] font-semibold hover:text-[#725B30] transition-colors inline-flex items-center gap-1 group"
          >
            <span>Quản lý học viên</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {/* Total Courses */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#EADBCA] shadow-2xs space-y-3">
          <div className="flex items-center justify-between text-[#725B30]">
            <span className="text-xs font-bold uppercase tracking-wider font-serif">
              Khóa Học JLPT
            </span>
            <div className="p-2 rounded-xl bg-[#F6F2E9] text-[#725B30]">
              <BookOpen className="w-4 h-4 text-[#B99B62]" />
            </div>
          </div>
          <div className="text-3xl sm:text-4xl font-black font-mono text-[#34383D]">
            {loading ? (
              <span className="inline-block w-12 h-9 bg-[#F6F2E9] rounded-lg animate-pulse" />
            ) : (
              metrics?.totalCourses ?? 0
            )}
          </div>
          <Link
            href="/admin/courses"
            className="text-xs text-[#B99B62] font-semibold hover:text-[#725B30] transition-colors inline-flex items-center gap-1 group"
          >
            <span>Quản lý lộ trình</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {/* Total Lessons */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#EADBCA] shadow-2xs space-y-3">
          <div className="flex items-center justify-between text-[#725B30]">
            <span className="text-xs font-bold uppercase tracking-wider font-serif">
              Tổng Bài Học
            </span>
            <div className="p-2 rounded-xl bg-[#F6F2E9] text-[#725B30]">
              <Layers className="w-4 h-4 text-[#B99B62]" />
            </div>
          </div>
          <div className="text-3xl sm:text-4xl font-black font-mono text-[#34383D]">
            {loading ? (
              <span className="inline-block w-12 h-9 bg-[#F6F2E9] rounded-lg animate-pulse" />
            ) : (
              metrics?.totalLessons ?? 0
            )}
          </div>
          <Link
            href="/admin/lessons"
            className="text-xs text-[#B99B62] font-semibold hover:text-[#725B30] transition-colors inline-flex items-center gap-1 group"
          >
            <span>Soạn thảo bài giảng</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {/* Total Vocab & Kanji */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#EADBCA] shadow-2xs space-y-3">
          <div className="flex items-center justify-between text-[#725B30]">
            <span className="text-xs font-bold uppercase tracking-wider font-serif">
              Từ Vựng & Kanji
            </span>
            <div className="p-2 rounded-xl bg-[#F6F2E9] text-[#725B30]">
              <Award className="w-4 h-4 text-[#B99B62]" />
            </div>
          </div>
          <div className="text-3xl sm:text-4xl font-black font-mono text-[#34383D]">
            {loading ? (
              <span className="inline-block w-12 h-9 bg-[#F6F2E9] rounded-lg animate-pulse" />
            ) : (
              (metrics?.totalVocab ?? 0) + (metrics?.totalKanji ?? 0)
            )}
          </div>
          <Link
            href="/admin/vocabulary"
            className="text-xs text-[#B99B62] font-semibold hover:text-[#725B30] transition-colors inline-flex items-center gap-1 group"
          >
            <span>Kho từ vựng Excel</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>

      {/* QUICK PENDING ENROLLMENT REVIEW SECTION */}
      <section className="bg-white rounded-3xl p-6 sm:p-7 border border-[#EADBCA] shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#F0ECE1]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#FFF8E1] border border-[#FFE082] text-[#E65100]">
              <UserCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold font-serif text-[#34383D]">
                Đơn Ghi Danh Chờ Phê Duyệt
              </h2>
              <p className="text-xs text-[#666C73]">
                Xét duyệt và cấp quyền vào lớp học cho học viên mới
              </p>
            </div>
          </div>

          <Link
            href="/admin/enrollments"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#725B30] hover:text-[#B99B62] transition-colors group"
          >
            <span>Xem tất cả danh sách ({pendingCount})</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {loadingPending ? (
          <div className="py-8 text-center text-xs text-[#666C73] space-y-2">
            <div className="w-6 h-6 border-2 border-[#B99B62] border-t-transparent rounded-full animate-spin mx-auto" />
            <p>Đang tải đơn ghi danh cần xử lý...</p>
          </div>
        ) : pendingEnrollments.length === 0 ? (
          <EmptyState
            title="Không có đơn nào chờ duyệt"
            description="Tuyệt vời! Toàn bộ đơn ghi danh học viên đã được Thầy xử lý xong."
            icon={<UserCheck className="w-6 h-6 text-[#B99B62]" />}
          />
        ) : (
          <div className="divide-y divide-[#F0ECE1]">
            {pendingEnrollments.map((enr) => {
              const studentName = enr.user?.fullName || "Học viên";
              const initials = getInitials(studentName, "HV");

              return (
                <div
                  key={enr.id}
                  className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#FCFAF6] px-3 rounded-2xl transition-colors"
                >
                  <div className="flex items-start sm:items-center gap-3.5">
                    <div className="w-10 h-10 rounded-full bg-[#725B30] text-white flex items-center justify-center font-bold text-sm shrink-0 border border-[#B99B62]/30 font-serif">
                      {initials}
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm text-[#34383D]">
                          {studentName}
                        </span>
                        <EnrollmentStatusBadge status={enr.status} size="sm" />
                        {enr.reapplyCount > 0 && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FFF8E1] text-[#E65100]">
                            Nộp lần {enr.reapplyCount + 1}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#666C73]">
                        <span className="flex items-center gap-1">
                          <Mail className="w-3 h-3 text-[#B99B62]" />
                          {enr.user?.email}
                        </span>
                        {enr.user?.phone && (
                          <span className="flex items-center gap-1 text-[#725B30]">
                            <Phone className="w-3 h-3 text-[#B99B62]" />
                            {enr.user.phone}
                          </span>
                        )}
                        <span className="text-[11px] text-[#A0A4A8]">
                          Nộp lúc: {new Date(enr.appliedAt).toLocaleDateString("vi-VN")}
                        </span>
                      </div>
                      <div className="text-xs text-[#34383D] flex items-center gap-2 pt-0.5">
                        <JLPTBadge level={enr.course?.level?.code || "N5"} size="sm" />
                        <span className="font-semibold text-[#725B30]">
                          {enr.course?.title}
                        </span>
                        {enr.notes && (
                          <span className="text-[#666C73] italic truncate max-w-xs">
                            — &ldquo;{enr.notes}&rdquo;
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Quick Action Buttons */}
                  <div className="flex items-center gap-2 self-end md:self-center">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedEnrollment(enr);
                        setApproveNotes("");
                        setApproveDialogOpen(true);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[#2E7D32] hover:bg-[#1B5E20] text-white text-xs font-bold transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Duyệt vào lớp</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedEnrollment(enr);
                        setRejectionReason("");
                        setRejectDialogOpen(true);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-white border border-[#FFCDD2] text-[#D32F2F] hover:bg-[#FFEBEE] text-xs font-semibold transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Từ chối</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* QUICK ACTIONS BANNER */}
      <section className="p-6 sm:p-7 rounded-3xl bg-white border border-[#EADBCA] shadow-2xs space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#725B30] flex items-center gap-2 font-serif">
          <Sparkles className="w-4 h-4 text-[#B99B62]" />
          <span>Hành Động Quản Trị Trọng Tâm:</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <Link
            href="/admin/enrollments"
            className="p-4 rounded-2xl bg-[#FCFAF6] border border-[#EADBCA] hover:border-[#B99B62] hover:bg-[#F6F2E9] transition-all flex items-center gap-3.5 group shadow-2xs"
          >
            <div className="p-2.5 rounded-xl bg-white border border-[#D8C7A8] text-[#725B30] group-hover:scale-105 transition-transform">
              <UserCheck className="w-5 h-5 text-[#B99B62]" />
            </div>
            <div>
              <div className="font-bold text-sm text-[#34383D]">Duyệt Đơn Ghi Danh</div>
              <div className="text-[11px] text-[#666C73]">Cấp quyền truy cập bài giảng</div>
            </div>
          </Link>

          <Link
            href="/admin/vocabulary"
            className="p-4 rounded-2xl bg-[#FCFAF6] border border-[#EADBCA] hover:border-[#B99B62] hover:bg-[#F6F2E9] transition-all flex items-center gap-3.5 group shadow-2xs"
          >
            <div className="p-2.5 rounded-xl bg-white border border-[#D8C7A8] text-[#725B30] group-hover:scale-105 transition-transform">
              <FileSpreadsheet className="w-5 h-5 text-[#B99B62]" />
            </div>
            <div>
              <div className="font-bold text-sm text-[#34383D]">Từ Vựng & Excel</div>
              <div className="text-[11px] text-[#666C73]">Import dữ liệu từ vựng N5-N2</div>
            </div>
          </Link>

          <Link
            href="/admin/videos"
            className="p-4 rounded-2xl bg-[#FCFAF6] border border-[#EADBCA] hover:border-[#B99B62] hover:bg-[#F6F2E9] transition-all flex items-center gap-3.5 group shadow-2xs"
          >
            <div className="p-2.5 rounded-xl bg-white border border-[#D8C7A8] text-[#725B30] group-hover:scale-105 transition-transform">
              <Video className="w-5 h-5 text-[#B99B62]" />
            </div>
            <div>
              <div className="font-bold text-sm text-[#34383D]">Video & Phụ Đề</div>
              <div className="text-[11px] text-[#666C73]">Phụ đề song ngữ Nhật - Việt</div>
            </div>
          </Link>

          <Link
            href="/admin/lessons"
            className="p-4 rounded-2xl bg-[#FCFAF6] border border-[#EADBCA] hover:border-[#B99B62] hover:bg-[#F6F2E9] transition-all flex items-center gap-3.5 group shadow-2xs"
          >
            <div className="p-2.5 rounded-xl bg-white border border-[#D8C7A8] text-[#725B30] group-hover:scale-105 transition-transform">
              <Layers className="w-5 h-5 text-[#B99B62]" />
            </div>
            <div>
              <div className="font-bold text-sm text-[#34383D]">Quản Lý Giáo Trình</div>
              <div className="text-[11px] text-[#666C73]">Soạn bài học & bài tập</div>
            </div>
          </Link>
        </div>
      </section>

      {/* RECENT ACTIVITY LOGS (REAL BACKEND DATA ONLY - ZERO MOCK) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Quiz Attempts */}
        <section className="bg-white rounded-3xl p-6 sm:p-7 border border-[#EADBCA] shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#F0ECE1] pb-3">
            <div>
              <h3 className="font-bold text-base font-serif text-[#34383D]">
                Bài Thi & Trắc Nghiệm Mới Nộp
              </h3>
              <p className="text-xs text-[#666C73]">Kết quả nộp bài thực tế của học viên</p>
            </div>
            <StatusBadge label="Thời gian thực" variant="gold" size="sm" pulse />
          </div>

          <div className="space-y-2.5">
            {loading ? (
              <div className="py-8 text-center text-xs text-[#666C73]">
                Đang tải dữ liệu bài thi...
              </div>
            ) : recentAttempts.length > 0 ? (
              recentAttempts.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl bg-[#FCFAF6] border border-[#EADBCA] flex items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-xs sm:text-sm text-[#34383D]">
                      {item.studentName} ({item.studentEmail})
                    </div>
                    <div className="text-[11px] text-[#666C73]">
                      Bài: <span className="font-semibold text-[#725B30]">{item.exerciseTitle}</span> •{" "}
                      {new Date(item.time).toLocaleTimeString("vi-VN", {
                        hour: "2-digit",
                        minute: "2-digit",
                        day: "2-digit",
                        month: "2-digit",
                      })}
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold shrink-0 ${
                      item.passed
                        ? "bg-[#EEF7F2] text-[#2E7D32] border border-[#A5D6A7]"
                        : "bg-[#FFEBEE] text-[#D32F2F] border border-[#FFCDD2]"
                    }`}
                  >
                    {item.score}% {item.passed ? "✓ Đạt" : "✗ Chưa đạt"}
                  </span>
                </div>
              ))
            ) : (
              <EmptyState
                title="Chưa có bài thi nào được nộp"
                description="Khi học viên hoàn thành bài tập trắc nghiệm hoặc ngữ pháp, kết quả sẽ hiển thị tại đây."
                icon={<FileText className="w-5 h-5 text-[#B99B62]" />}
              />
            )}
          </div>
        </section>

        {/* Recent Lesson Progress */}
        <section className="bg-white rounded-3xl p-6 sm:p-7 border border-[#EADBCA] shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#F0ECE1] pb-3">
            <div>
              <h3 className="font-bold text-base font-serif text-[#34383D]">
                Tiến Độ Học Tập Mới Nhất
              </h3>
              <p className="text-xs text-[#666C73]">Theo dõi các bài học đang được học viên truy cập</p>
            </div>
            <StatusBadge label="Hoạt động" variant="gold" size="sm" />
          </div>

          <div className="space-y-2.5">
            {loading ? (
              <div className="py-8 text-center text-xs text-[#666C73]">
                Đang tải dữ liệu tiến độ...
              </div>
            ) : recentProgress.length > 0 ? (
              recentProgress.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl bg-[#FCFAF6] border border-[#EADBCA] flex items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-xs sm:text-sm text-[#34383D]">
                      {item.studentName}
                    </div>
                    <div className="text-[11px] text-[#666C73]">
                      Đang học: <span className="font-semibold text-[#725B30]">{item.lessonTitle}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-mono font-bold text-[#725B30]">
                      {item.progressPercent}%
                    </span>
                    <div className="w-16 h-1.5 bg-[#EADBCA] rounded-full overflow-hidden mt-1">
                      <div
                        className="h-full bg-[#B99B62] rounded-full"
                        style={{ width: `${item.progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState
                title="Chưa có tiến độ mới"
                description="Khi học viên bắt đầu các bài học trong khóa học, nhật ký tiến độ sẽ tự động cập nhật."
                icon={<Layers className="w-5 h-5 text-[#B99B62]" />}
              />
            )}
          </div>
        </section>
      </div>

      {/* QUICK APPROVE CONFIRM DIALOG */}
      <ConfirmDialog
        isOpen={approveDialogOpen}
        onClose={() => {
          setApproveDialogOpen(false);
          setSelectedEnrollment(null);
        }}
        onConfirm={handleConfirmApprove}
        title="Xác nhận Phê duyệt Học viên"
        description={`Bạn có chắc muốn phê duyệt học viên ${selectedEnrollment?.user.fullName} vào lớp "${selectedEnrollment?.course.title}"? Học viên sẽ ngay lập tức được mở khóa bài học.`}
        confirmLabel={actionLoading ? "Đang xử lý..." : "Xác nhận Phê duyệt"}
        cancelLabel="Hủy bỏ"
        variant="primary"
        isLoading={actionLoading}
      />

      {/* QUICK REJECT FORM DIALOG */}
      <FormDialog
        isOpen={rejectDialogOpen}
        onClose={() => {
          setRejectDialogOpen(false);
          setSelectedEnrollment(null);
        }}
        onSubmit={handleConfirmReject}
        title="Từ Chối Đơn Ghi Danh"
        subtitle={`Vui lòng nhập lý do từ chối đơn của học viên ${selectedEnrollment?.user.fullName}.`}
        submitLabel={actionLoading ? "Đang gửi..." : "Xác nhận Từ chối"}
        cancelLabel="Hủy bỏ"
        isLoading={actionLoading}
        maxWidth="md"
      >
        <div className="space-y-2">
          <label className="text-xs font-bold text-[#34383D] block">
            Lý do từ chối (Bắt buộc, tối thiểu 5 ký tự) *
          </label>
          <textarea
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            rows={3}
            maxLength={500}
            required
            placeholder="Ví dụ: Chưa xác nhận được biên lai chuyển khoản, vui lòng kiểm tra lại..."
            className="w-full text-xs p-3 rounded-xl border border-[#D8C7A8] bg-[#FCFAF6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D32F2F] transition-all resize-none"
          />
          <div className="text-[10px] text-[#A0A4A8] text-right">
            {rejectionReason.length}/500 ký tự (Tối thiểu 5 ký tự)
          </div>
        </div>
      </FormDialog>
    </div>
  );
}
