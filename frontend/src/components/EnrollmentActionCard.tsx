"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  Sparkles,
  CheckCircle2,
  Clock,
  AlertCircle,
  HelpCircle,
  Send,
  X,
  ShieldCheck,
  RotateCcw,
  BookOpen,
  QrCode,
  ArrowRight,
} from "lucide-react";
import { fetchApi } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

interface EnrollmentActionCardProps {
  courseId: string;
  courseTitle: string;
  courseSlug: string;
  price: number;
  originalPrice: number;
  discountPercent: number;
  isDemoAvailable?: boolean;
}

interface EnrollmentInfo {
  id: string;
  courseId: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "NOT_ENROLLED";
  appliedAt?: string;
  reviewedAt?: string;
  rejectionReason?: string | null;
  notes?: string | null;
  reapplyCount?: number;
}

export function EnrollmentActionCard({
  courseId,
  courseTitle,
  courseSlug,
  price,
  originalPrice,
  discountPercent,
  isDemoAvailable = false,
}: EnrollmentActionCardProps) {
  const { user, isAuthenticated, startDemoSession } = useAuth();
  const searchParams = useSearchParams();
  const confirmParam = searchParams?.get("confirm");

  // Determine effective identifier: prioritize slug, fallback to courseId
  const targetCourseIdentifier = (courseSlug?.trim() || courseId?.trim() || "").trim();

  const [enrollment, setEnrollment] = useState<EnrollmentInfo | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [notes, setNotes] = useState<string>("Em đã chuyển khoản học phí tham gia khóa học. Mong Thầy Hậu sớm phê duyệt kích hoạt tài khoản!");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [demoLoading, setDemoLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSubmittedSuccess, setIsSubmittedSuccess] = useState<boolean>(false);

  const handleStartDemo = async () => {
    setDemoLoading(true);
    setErrorMsg(null);
    try {
      const res = await startDemoSession();
      if (res.success) {
        window.location.href = "/tuvung?level=N5";
      } else {
        setErrorMsg(res.message || "Không thể bắt đầu phiên học thử Demo.");
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Lỗi khi kích hoạt phiên học thử.");
    } finally {
      setDemoLoading(false);
    }
  };

  // Load student enrollment status for this course
  const checkEnrollmentStatus = async () => {
    if (!isAuthenticated || user?.role !== "STUDENT" || user?.isDemo) {
      setLoading(false);
      return;
    }

    if (!targetCourseIdentifier) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const res = await fetchApi<any>(
        `/enrollments/my/${encodeURIComponent(targetCourseIdentifier)}`
      );
      if (res && res.data) {
        if (res.data.isEnrolled && res.data.id) {
          setEnrollment(res.data);
        } else {
          setEnrollment({
            id: "",
            courseId: targetCourseIdentifier,
            status: "NOT_ENROLLED",
          });
        }
      }
    } catch {
      setEnrollment({
        id: "",
        courseId: targetCourseIdentifier,
        status: "NOT_ENROLLED",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkEnrollmentStatus();
  }, [isAuthenticated, user, targetCourseIdentifier]);

  // Class-First Flow: Automatically display the confirmation dialog when student
  // returns to this course after logging in or registering with confirm=1
  useEffect(() => {
    if (
      !loading &&
      isAuthenticated &&
      user?.role === "STUDENT" &&
      enrollment?.status === "NOT_ENROLLED" &&
      confirmParam === "1"
    ) {
      setIsModalOpen(true);
    }
  }, [loading, isAuthenticated, user, enrollment?.status, confirmParam]);

  // Handle enrollment submit (Fresh or Reapply)
  const handleSubmitEnrollment = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!targetCourseIdentifier) {
      setErrorMsg("Không tìm thấy thông tin khóa học hợp lệ để đăng ký.");
      setSubmitting(false);
      return;
    }

    if (!notes.trim()) {
      setErrorMsg("Vui lòng nhập lý do đăng ký khóa học để gửi Thầy Hậu.");
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetchApi<any>("/enrollments", {
        method: "POST",
        body: JSON.stringify({
          courseId: targetCourseIdentifier,
          notes: notes.trim(),
        }),
      });

      if (res && res.success) {
        setSuccessMsg(res.message || "Nộp đơn đăng ký thành công!");
        setEnrollment({
          id: res.data.id,
          courseId: targetCourseIdentifier,
          status: "PENDING",
          appliedAt: res.data.appliedAt,
          notes: res.data.notes,
          reapplyCount: res.data.reapplyCount || 0,
        });
        setIsSubmittedSuccess(true);
      } else {
        setErrorMsg("Có lỗi xảy ra trong quá trình nộp đơn.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Không thể gửi đơn đăng ký. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  const isTeacher = user?.role === "TEACHER" || user?.role === "ADMIN";

  const courseLevelTag = (courseSlug || courseTitle || "").toLowerCase().includes("n5")
    ? "N5"
    : (courseSlug || courseTitle || "").toLowerCase().includes("n4")
    ? "N4"
    : (courseSlug || courseTitle || "").toLowerCase().includes("n3")
    ? "N3"
    : (courseSlug || courseTitle || "").toLowerCase().includes("n2")
    ? "N2"
    : "KHOAHOC";
  const courseTransferContent = `${courseLevelTag} ${user?.email ? user.email.split("@")[0].toUpperCase() : "HOCVIEN"}`;

  return (
    <>
      <div className="bg-white rounded-none p-6 sm:p-8 border border-[#EADBCA] shadow-2xs space-y-6">
        {/* Price Display */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold tracking-wider text-[#666C73]">
              Học phí khóa học
            </span>
            <span className="text-xs font-bold text-[#B99B62] bg-[#B99B62]/10 px-2.5 py-0.5 rounded-none">
              Tiết kiệm {discountPercent}%
            </span>
          </div>
          <div className="flex items-baseline gap-3 pt-1">
            <span className="text-3xl font-extrabold text-[#34383D] font-serif">
              {price.toLocaleString("vi-VN")} đ
            </span>
            <span className="text-sm text-[#666C73] line-through">
              {originalPrice.toLocaleString("vi-VN")} đ
            </span>
          </div>
        </div>

        {/* State-Based CTA Container */}
        <div className="space-y-3">
          {!isAuthenticated ? (
            /* GUEST STATE */
            <div className="space-y-3">
              <Link
                href={`/login?redirect=/courses/${courseSlug}?confirm=1`}
                className="w-full text-center py-3.5 px-4 text-sm font-bold text-white bg-[#B99B62] hover:bg-[#A5874E] rounded-none shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Mua ngay</span>
              </Link>
              {isDemoAvailable && (
                <button
                  type="button"
                  onClick={handleStartDemo}
                  disabled={demoLoading}
                  className="w-full text-center py-2.5 px-4 text-xs font-bold text-[#725B30] bg-[#FFF8E1] hover:bg-[#FFE082]/60 border border-[#FFE082] rounded-none transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#B99B62]" />
                  <span>{demoLoading ? "Đang mở phiên học thử..." : "Trải nghiệm học thử Demo (Bài 1 & 2)"}</span>
                </button>
              )}
              <div className="flex items-center justify-between text-xs px-1 text-[#666C73]">
                <span>Chưa có tài khoản?</span>
                <Link
                  href={`/register?redirect=/courses/${courseSlug}?confirm=1`}
                  className="font-bold text-[#B99B62] hover:underline"
                >
                  Đăng ký tài khoản mới
                </Link>
              </div>
              <Link
                href="/contact"
                className="w-full text-center py-2.5 px-4 text-xs font-medium text-[#34383D] bg-[#F6F2E9] hover:bg-[#EADBCA]/50 rounded-none transition-all block cursor-pointer"
              >
                Tư vấn trực tiếp cùng Sensei
              </Link>
            </div>
          ) : isTeacher ? (
            /* TEACHER STATE */
            <div className="p-4 rounded-none bg-[#FCFAF6] border border-[#D8C7A8] space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#725B30]">
                <ShieldCheck className="w-4 h-4 text-[#B99B62]" />
                <span>Bạn đang đăng nhập quyền Giáo viên</span>
              </div>
              <p className="text-[11px] text-[#666C73]">
                Bạn có toàn quyền truy cập toàn bộ bài giảng và quản lý yêu cầu ghi danh của học viên.
              </p>
              <Link
                href="/admin/enrollments"
                className="w-full text-center py-2.5 px-3 text-xs font-bold text-white bg-[#725B30] hover:bg-[#594623] rounded-none transition-all block"
              >
                Quản lý yêu cầu ghi danh lớp này
              </Link>
            </div>
          ) : loading ? (
            /* LOADING STATE */
            <div className="p-4 rounded-none bg-[#F6F2E9] text-center text-xs text-[#666C73] space-y-2">
              <div className="w-4 h-4 border-2 border-[#B99B62] border-t-transparent rounded-full animate-spin mx-auto" />
              <span>Đang kiểm tra trạng thái lớp học...</span>
            </div>
          ) : enrollment?.status === "APPROVED" ? (
            /* APPROVED STATE */
            <div className="space-y-3">
              <div className="p-3.5 rounded-none bg-[#EEF7F2] border border-[#A5D6A7] flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#2E7D32] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <div className="font-bold text-[#1B5E20]">Đã phê duyệt tham gia lớp 🎉</div>
                  <div className="text-[#2E7D32] text-[11px] pt-0.5">
                    Chúc mừng bạn đã là thành viên chính thức. Hãy vào học ngay!
                  </div>
                </div>
              </div>
              <Link
                href="/dashboard/video"
                className="w-full text-center py-3.5 px-4 text-sm font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] rounded-none shadow-md transition-all flex items-center justify-center gap-2"
              >
                <BookOpen className="w-4 h-4" />
                <span>Vào học ngay bài giảng</span>
              </Link>
            </div>
          ) : enrollment?.status === "PENDING" ? (
            /* PENDING STATE */
            <div className="space-y-3">
              <div className="p-3.5 rounded-none bg-[#FFF8E1] border border-[#FFE082] flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#F57F17] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <div className="font-bold text-[#E65100]">Đang chờ Thầy Hậu phê duyệt</div>
                  <div className="text-[#F57F17] text-[11px] pt-0.5">
                    Đơn đăng ký của bạn đang được Thầy xem xét. Bạn sẽ nhận được thông báo khi được duyệt.
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled
                className="w-full text-center py-3 px-4 text-xs font-semibold text-[#8D6E63] bg-[#EFEBE9] rounded-none cursor-not-allowed border border-[#D7CCC8]"
              >
                Đơn đăng ký đang xử lý...
              </button>
            </div>
          ) : enrollment?.status === "REJECTED" ? (
            /* REJECTED STATE */
            <div className="space-y-3">
              <div className="p-3.5 rounded-none bg-[#FFEBEE] border border-[#FFCDD2] flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-[#D32F2F] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <div className="font-bold text-[#C62828]">Chưa được duyệt vào lớp</div>
                  {enrollment.rejectionReason && (
                    <div className="text-[#D32F2F] text-[11px] pt-0.5 font-medium italic">
                      Lý do: &ldquo;{enrollment.rejectionReason}&rdquo;
                    </div>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setNotes(enrollment.notes || "");
                  setIsModalOpen(true);
                }}
                className="w-full text-center py-3.5 px-4 text-sm font-semibold text-white bg-[#B99B62] hover:bg-[#A5874E] rounded-none shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Nộp lại đơn đăng ký</span>
              </button>
            </div>
          ) : (
            /* NOT ENROLLED OR DEMO STATE */
            <div className="space-y-3">
              {user?.isDemo && (
                <div className="p-3 rounded-none bg-[#FFF8E1] border border-[#FFE082] text-xs text-[#725B30] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#B99B62] shrink-0" />
                  <span>Bạn đang ở phiên học thử Demo (Bài 1 & 2). Nhấn &ldquo;Mua ngay&rdquo; để đăng ký toàn bộ khóa học!</span>
                </div>
              )}
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="w-full text-center py-3.5 px-4 text-sm font-bold text-white bg-[#B99B62] hover:bg-[#A5874E] rounded-none shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Mua ngay</span>
              </button>
              {isDemoAvailable && !user?.isDemo && (
                <button
                  type="button"
                  onClick={handleStartDemo}
                  disabled={demoLoading}
                  className="w-full text-center py-2.5 px-4 text-xs font-bold text-[#725B30] bg-[#FFF8E1] hover:bg-[#FFE082]/60 border border-[#FFE082] rounded-none transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#B99B62]" />
                  <span>{demoLoading ? "Đang mở phiên học thử..." : "Trải nghiệm học thử Demo (Bài 1 & 2)"}</span>
                </button>
              )}
              <Link
                href="/contact"
                className="w-full text-center py-3 px-4 text-xs font-medium text-[#34383D] bg-[#F6F2E9] hover:bg-[#EADBCA]/50 rounded-none transition-all block cursor-pointer"
              >
                Tư vấn trực tiếp cùng Sensei
              </Link>
            </div>
          )}
        </div>

        {/* Course Benefits List */}
        <div className="space-y-3 pt-4 border-t border-[#E2E3E4] text-xs text-[#34383D]">
          <div className="font-bold uppercase tracking-wider text-[11px] text-[#725B30]">
            Đặc quyền khóa học bao gồm:
          </div>
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#B99B62] shrink-0" />
            <span>Truy cập trọn đời hệ thống video bài giảng</span>
          </div>
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#B99B62] shrink-0" />
            <span>Bộ Flashcard từ vựng SRS thông minh</span>
          </div>
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#B99B62] shrink-0" />
            <span>Bài tập chép chính tả & video song ngữ</span>
          </div>
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#B99B62] shrink-0" />
            <span>Hỏi đáp giải bài trực tiếp cùng Thầy Hậu Huỳnh</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ENROLLMENT APPLICATION MODAL                                              */}
      {/* ========================================================================= */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-[#221E26] rounded-none max-w-xl w-full p-6 sm:p-8 border border-[#D8C7A8] dark:border-[#3D3645] shadow-2xl relative space-y-6 max-h-[90vh] overflow-y-auto">
            {/* Close button */}
            <button
              type="button"
              onClick={() => {
                setIsModalOpen(false);
                setIsSubmittedSuccess(false);
              }}
              className="absolute top-5 right-5 p-1.5 rounded-none text-[#666C73] hover:bg-[#F6F2E9] dark:hover:bg-[#2D2833] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {isSubmittedSuccess ? (
              <div className="py-6 space-y-6 text-center">
                <div className="w-14 h-14 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto rounded-none">
                  <CheckCircle2 className="w-8 h-8" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl sm:text-2xl font-bold text-[#34383D] dark:text-[#F1F5F9] font-serif">
                    Đăng ký khóa học thành công!
                  </h3>
                  <p className="text-xs sm:text-sm text-[#666C73] dark:text-[#94A3B8] leading-relaxed max-w-md mx-auto">
                    Yêu cầu đăng ký <strong>{courseTitle}</strong> của bạn đã được gửi thành công. Vui lòng chờ Thầy Hậu (Admin) phê duyệt kích hoạt tài khoản của bạn.
                  </p>
                </div>

                <div className="p-4 bg-[#F6F2E9]/60 dark:bg-[#1E1A22] border border-[#EADBCA] dark:border-[#3D3645] text-xs text-left space-y-1.5 max-w-md mx-auto rounded-none">
                  <div className="flex justify-between">
                    <span className="text-[#666C73] dark:text-[#94A3B8]">Khóa học:</span>
                    <span className="font-bold text-[#34383D] dark:text-[#F1F5F9]">{courseTitle}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#666C73] dark:text-[#94A3B8]">Học phí:</span>
                    <span className="font-bold text-[#34383D] dark:text-[#F1F5F9] font-mono">{price.toLocaleString("vi-VN")} đ</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#666C73] dark:text-[#94A3B8]">Trạng thái:</span>
                    <span className="font-bold text-amber-600 dark:text-amber-400">Đang chờ Thầy Hậu duyệt (PENDING)</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    setIsSubmittedSuccess(false);
                  }}
                  className="px-6 py-2.5 bg-[#CF9556] hover:bg-[#BA7E33] text-white font-bold text-xs shadow-2xs transition-all cursor-pointer rounded-none"
                >
                  Đã hiểu, quay lại →
                </button>
              </div>
            ) : (
              <>
                {/* Header */}
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#B99B62] bg-[#B99B62]/10 px-2.5 py-1 rounded-none inline-block">
                    Xác Nhận Ghi Danh — Mua Ngay
                  </span>
                  <h3 className="text-xl font-bold text-[#34383D] dark:text-[#F1F5F9] font-serif leading-snug">
                    {courseTitle}
                  </h3>
                  <p className="text-xs text-[#666C73] dark:text-[#94A3B8]">
                    Học phí:{" "}
                    <span className="font-bold text-[#725B30] dark:text-[#E5A862]">
                      {price.toLocaleString("vi-VN")} đ
                    </span>
                    . Vui lòng chuyển khoản theo thông tin bên dưới và nhấn &ldquo;Xác nhận Nộp đơn Mua ngay&rdquo; để hoàn tất.
                  </p>
                </div>

                {confirmParam === "1" && (
                  <div className="p-3 rounded-none bg-[#FFF9E6] dark:bg-[#2D2833] border border-[#FFE082] dark:border-[#423847] text-xs text-[#725B30] dark:text-[#E5A862] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#B99B62] shrink-0" />
                    <span>
                      Bạn đã đăng nhập thành công. Vui lòng kiểm tra thông tin chuyển khoản và nhấn &ldquo;Xác nhận Nộp đơn Mua ngay&rdquo; để hoàn tất.
                    </span>
                  </div>
                )}

                {/* Order Summary */}
                <div className="p-3.5 bg-[#F6F2E9]/60 dark:bg-[#1E1A22] border border-[#EADBCA] dark:border-[#3D3645] space-y-1.5 text-xs rounded-none">
                  <div className="flex justify-between">
                    <span className="text-[#666C73] dark:text-[#94A3B8]">Khóa học:</span>
                    <span className="font-bold text-[#34383D] dark:text-[#F1F5F9]">{courseTitle}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#666C73] dark:text-[#94A3B8]">Giá gốc:</span>
                    <span className="line-through text-slate-400">{originalPrice.toLocaleString("vi-VN")} đ</span>
                  </div>
                  <div className="pt-1.5 border-t border-[#EADBCA] dark:border-[#3D3645] flex justify-between text-sm">
                    <span className="font-bold text-[#34383D] dark:text-[#F1F5F9]">Tổng học phí thanh toán:</span>
                    <span className="font-black text-[#B99B62] dark:text-[#E5A862] text-base font-serif">
                      {price.toLocaleString("vi-VN")} đ
                    </span>
                  </div>
                </div>

                {/* Transfer details / Quick QR with Vietcombank & VietQR */}
                <div className="p-4 border border-[#EADBCA] dark:border-[#3D3645] bg-[#FAF8F5] dark:bg-[#1E1A22] space-y-4 text-xs rounded-none">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 font-bold text-[#34383D] dark:text-[#F1F5F9]">
                      <QrCode className="w-4 h-4 text-[#B99B62]" />
                      <span>Quét mã VietQR chuyển khoản tự động</span>
                    </div>
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 border border-emerald-500/20 rounded-none">
                      Tự động điền số tiền & nội dung
                    </span>
                  </div>

                  {/* Dynamic VietQR with Fallback */}
                  <div className="flex flex-col sm:flex-row items-center gap-4 bg-white dark:bg-[#252028] p-3.5 border border-[#EADBCA] dark:border-[#3D3645] rounded-none">
                    <div className="bg-white p-2 border border-[#EADBCA] shadow-2xs shrink-0 text-center rounded-none">
                      <Image
                        unoptimized
                        src={`https://img.vietqr.io/image/vietcombank-1050109670-compact2.png?amount=${price}&addInfo=${encodeURIComponent(courseTransferContent)}&accountName=PHAN%20VAN%20QUOC`}
                        onError={(e) => {
                          e.currentTarget.src = "/images/vietcombank-qr.png";
                        }}
                        alt="VietQR Chuyển khoản Vietcombank"
                        width={176}
                        height={176}
                        className="w-44 h-auto mx-auto object-contain rounded-none"
                      />
                      <div className="text-[10px] font-mono text-slate-500 mt-1">
                        VietQR • Napas 247
                      </div>
                    </div>

                    <div className="space-y-1.5 text-[#666C73] dark:text-[#94A3B8] text-xs flex-1">
                      <p>• <strong>Ngân hàng:</strong> Vietcombank (Ngoại thương Việt Nam)</p>
                      <p>• <strong>Số tài khoản:</strong> <span className="font-mono font-bold text-[#34383D] dark:text-[#F1F5F9] text-sm">1050109670</span></p>
                      <p>• <strong>Chủ tài khoản:</strong> <span className="font-bold text-[#34383D] dark:text-[#F1F5F9]">PHAN VAN QUOC</span></p>
                      <p>• <strong>Số tiền:</strong> <span className="font-bold text-rose-600 dark:text-rose-400 font-mono text-sm">{price.toLocaleString("vi-VN")} đ</span></p>
                      <p>• <strong>Nội dung:</strong> <span className="font-mono font-bold text-[#CF9556] bg-[#FAF3EB] dark:bg-[#2D2833] px-2 py-0.5 border border-[#EADBCA] dark:border-[#423847]">{courseTransferContent}</span></p>
                      <p className="text-[11px] text-slate-500 pt-1 italic">
                        💡 Mở App ngân hàng bất kỳ, quét mã VietQR để tự động nhận diện tài khoản, số tiền và nội dung chuyển khoản.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Error message */}
                {errorMsg && (
                  <div className="p-3 rounded-none bg-[#FFEBEE] border border-[#FFCDD2] text-xs text-[#C62828] flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmitEnrollment} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#34383D] dark:text-[#F1F5F9] block">
                      Ghi chú / Lời nhắn gửi Thầy Hậu (tùy chọn)
                    </label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      maxLength={1000}
                      rows={2}
                      placeholder="Ví dụ: Em đã chuyển khoản học phí. Em muốn đăng ký học khóa này để đạt mục tiêu thi JLPT trong năm nay..."
                      className="w-full text-xs p-3 rounded-none border border-[#D8C7A8] dark:border-[#3D3645] bg-[#FCFAF6] dark:bg-[#1E1A22] text-[#34383D] dark:text-[#F1F5F9] focus:outline-none focus:border-[#B99B62] transition-all resize-none"
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="px-4 py-2.5 rounded-none text-xs font-semibold text-[#666C73] hover:bg-[#F6F2E9] dark:hover:bg-[#2D2833] transition-colors cursor-pointer"
                    >
                      Hủy bỏ
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-6 py-2.5 rounded-none text-xs font-bold text-white bg-[#B99B62] hover:bg-[#A5874E] shadow-sm transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {submitting ? (
                        <>
                          <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent animate-spin" />
                          <span>Đang gửi đơn...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          <span>Xác nhận Nộp đơn Mua ngay</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
