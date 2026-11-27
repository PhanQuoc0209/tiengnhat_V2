"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  UserCheck,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  History,
  RefreshCw,
  Mail,
  Phone,
  BookOpen,
} from "lucide-react";
import { fetchApi } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import {
  PageHeader,
  DataTable,
  ColumnDef,
  SearchInput,
  FilterDropdown,
  ConfirmDialog,
  FormDialog,
  EnrollmentStatusBadge,
  JLPTBadge,
} from "@/components/ui";
import { getInitials } from "@/config/branding";

interface StudentItem {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  profile?: {
    targetLevel?: string;
    currentLevel?: string;
  };
}

interface CourseItem {
  id: string;
  title: string;
  slug: string;
  price: number;
  level?: {
    code: string;
    title: string;
  };
}

interface EnrollmentItem {
  id: string;
  userId: string;
  courseId: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  appliedAt: string;
  reviewedAt?: string | null;
  rejectionReason?: string | null;
  notes?: string | null;
  reapplyCount: number;
  user: StudentItem;
  course: CourseItem;
  reviewer?: {
    id: string;
    fullName: string;
    email: string;
  } | null;
}

interface AuditLog {
  id: string;
  action: "APPLIED" | "REAPPLIED" | "APPROVED" | "REJECTED" | string;
  actorEmailSnapshot?: string;
  reasonOrNote?: string;
  createdAt: string;
  actor?: {
    fullName?: string;
    email?: string;
  };
}

interface AuditDetailResponse {
  id: string;
  user?: StudentItem;
  course?: CourseItem;
  logs?: AuditLog[];
}

export default function AdminEnrollmentsPage() {
  const { user } = useAuth();
  const isTeacher = user?.role === "TEACHER" || user?.role === "ADMIN";

  const [enrollments, setEnrollments] = useState<EnrollmentItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("PENDING");
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [refreshKey, setRefreshKey] = useState<number>(0);

  const [stats, setStats] = useState({
    pendingCount: 0,
    approvedCount: 0,
    rejectedCount: 0,
    totalCount: 0,
  });

  // Modal & Dialog states
  const [selectedEnrollment, setSelectedEnrollment] = useState<EnrollmentItem | null>(null);
  const [approveModalOpen, setApproveModalOpen] = useState<boolean>(false);
  const [approveNotes, setApproveNotes] = useState<string>("");

  const [rejectModalOpen, setRejectModalOpen] = useState<boolean>(false);
  const [rejectionReason, setRejectionReason] = useState<string>("");

  const [auditModalOpen, setAuditModalOpen] = useState<boolean>(false);
  const [auditDetail, setAuditDetail] = useState<AuditDetailResponse | null>(null);
  const [loadingAudit, setLoadingAudit] = useState<boolean>(false);

  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  // Fetch enrollments with abort/cancellation pattern
  useEffect(() => {
    if (!isTeacher) return;
    let isCancelled = false;

    async function loadData() {
      try {
        const queryParams = new URLSearchParams({
          page: String(page),
          limit: "12",
          status: statusFilter,
          ...(search.trim() ? { search: search.trim() } : {}),
        });

        const res = await fetchApi<{
          success: boolean;
          data: EnrollmentItem[];
          pagination?: {
            totalPages: number;
            totalItems: number;
          };
          stats?: {
            pendingCount: number;
            approvedCount: number;
            rejectedCount: number;
            totalCount: number;
          };
        }>(`/admin/enrollments?${queryParams.toString()}`);

        if (!isCancelled && res && res.success) {
          setEnrollments(res.data || []);
          if (res.pagination) {
            setTotalPages(res.pagination.totalPages || 1);
            setTotalItems(res.pagination.totalItems || 0);
          }
          if (res.stats) {
            setStats(res.stats);
          }
        }
      } catch (err: unknown) {
        if (!isCancelled) {
          const errorMsg =
            err instanceof Error ? err.message : "Không thể tải danh sách đơn đăng ký.";
          showToast("error", errorMsg);
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      isCancelled = true;
    };
  }, [page, statusFilter, search, isTeacher, refreshKey]);

  const handleManualRefresh = () => {
    setLoading(true);
    setRefreshKey((k) => k + 1);
  };

  // Open approve dialog
  const openApproveModal = (enr: EnrollmentItem) => {
    setSelectedEnrollment(enr);
    setApproveNotes("");
    setApproveModalOpen(true);
  };

  // Submit approve
  const handleConfirmApprove = async () => {
    if (!selectedEnrollment) return;
    setActionLoading(true);
    try {
      const res = await fetchApi<{ success: boolean }>(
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
          `Đã phê duyệt học viên ${selectedEnrollment.user.fullName} vào lớp thành công!`
        );
        setApproveModalOpen(false);
        setSelectedEnrollment(null);
        handleManualRefresh();
      }
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : "Phê duyệt thất bại. Vui lòng thử lại.";
      showToast("error", errorMsg);
    } finally {
      setActionLoading(false);
    }
  };

  // Open reject dialog
  const openRejectModal = (enr: EnrollmentItem) => {
    setSelectedEnrollment(enr);
    setRejectionReason("");
    setRejectModalOpen(true);
  };

  // Submit reject
  const handleConfirmReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEnrollment) return;
    if (rejectionReason.trim().length < 5) {
      showToast("error", "Lý do từ chối phải có tối thiểu 5 ký tự.");
      return;
    }

    setActionLoading(true);
    try {
      const res = await fetchApi<{ success: boolean }>(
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
          `Đã từ chối đơn của học viên ${selectedEnrollment.user.fullName}.`
        );
        setRejectModalOpen(false);
        setSelectedEnrollment(null);
        handleManualRefresh();
      }
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : "Từ chối thất bại. Vui lòng thử lại.";
      showToast("error", errorMsg);
    } finally {
      setActionLoading(false);
    }
  };

  // Open immutable audit trail dialog
  const openAuditModal = async (enr: EnrollmentItem) => {
    setSelectedEnrollment(enr);
    setAuditModalOpen(true);
    setLoadingAudit(true);
    try {
      const res = await fetchApi<{ data: AuditDetailResponse }>(`/admin/enrollments/${enr.id}`);
      if (res && res.data) {
        setAuditDetail(res.data);
      }
    } catch {
      showToast("error", "Không thể tải lịch sử chi tiết.");
    } finally {
      setLoadingAudit(false);
    }
  };

  // Access guard
  if (!isTeacher) {
    return (
      <div className="p-8 text-center space-y-4 max-w-md mx-auto">
        <div className="w-16 h-16 rounded-full bg-[#FFEBEE] text-[#D32F2F] flex items-center justify-center mx-auto">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-[#34383D] font-serif">
          Quyền truy cập bị từ chối
        </h2>
        <p className="text-sm text-[#666C73]">
          Khu vực này chỉ dành riêng cho Giáo viên Quản trị Hệ thống Sensei Nihongo.
        </p>
        <Link
          href="/"
          className="inline-block px-5 py-2.5 rounded-xl bg-[#725B30] text-white text-xs font-bold hover:bg-[#594623] transition-colors"
        >
          Trở về trang chủ
        </Link>
      </div>
    );
  }

  // Define columns for DataTable
  const columns: ColumnDef<EnrollmentItem>[] = [
    {
      id: "student",
      header: "Học Viên",
      cell: (enr) => {
        const student = enr.user || {};
        const initials = getInitials(student.fullName, "HV");

        return (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#725B30] text-white flex items-center justify-center font-bold text-xs shrink-0 border border-[#B99B62]/30 font-serif">
              {initials}
            </div>
            <div>
              <div className="font-bold text-[#34383D]">{student.fullName}</div>
              <div className="text-[11px] text-[#666C73] flex items-center gap-1">
                <Mail className="w-3 h-3 text-[#B99B62]" />
                {student.email}
              </div>
              {student.phone && (
                <div className="text-[10px] text-[#725B30] flex items-center gap-1 font-semibold">
                  <Phone className="w-2.5 h-2.5 text-[#B99B62]" />
                  {student.phone}
                </div>
              )}
            </div>
          </div>
        );
      },
    },
    {
      id: "course",
      header: "Khóa / Lớp Học",
      cell: (enr) => {
        const course = enr.course || {};
        return (
          <div className="space-y-1">
            <JLPTBadge level={course.level?.code || "N5"} size="sm" />
            <div className="font-bold text-[#34383D] line-clamp-1">{course.title}</div>
            <div className="text-[11px] text-[#725B30] font-semibold font-mono">
              {course.price ? `${course.price.toLocaleString("vi-VN")} đ` : "Miễn phí"}
            </div>
          </div>
        );
      },
    },
    {
      id: "appliedAt",
      header: "Thời Gian Nộp",
      cell: (enr) => (
        <div className="space-y-0.5 whitespace-nowrap">
          <div className="font-medium text-[#34383D]">
            {new Date(enr.appliedAt).toLocaleDateString("vi-VN")}
          </div>
          <div className="text-[10px] text-[#666C73]">
            {new Date(enr.appliedAt).toLocaleTimeString("vi-VN", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </div>
          {enr.reapplyCount > 0 && (
            <span className="inline-block text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#FFF8E1] text-[#E65100]">
              Nộp lần {enr.reapplyCount + 1}
            </span>
          )}
        </div>
      ),
    },
    {
      id: "notes",
      header: "Ghi Chú & Lý Do",
      cell: (enr) => {
        const isRejected = enr.status === "REJECTED";
        return (
          <div className="max-w-xs space-y-1">
            {enr.notes ? (
              <p className="text-[11px] text-[#34383D] italic line-clamp-2">
                &ldquo;{enr.notes}&rdquo;
              </p>
            ) : (
              <span className="text-[11px] text-[#A0A4A8]">Không có ghi chú</span>
            )}
            {isRejected && enr.rejectionReason && (
              <div className="p-1.5 rounded-lg bg-[#FFEBEE] border border-[#FFCDD2] text-[10px] text-[#C62828] font-medium">
                Từ chối: {enr.rejectionReason}
              </div>
            )}
          </div>
        );
      },
    },
    {
      id: "status",
      header: "Trạng Thái",
      headerClassName: "text-center",
      className: "text-center whitespace-nowrap",
      cell: (enr) => <EnrollmentStatusBadge status={enr.status} size="sm" />,
    },
    {
      id: "actions",
      header: "Thao Tác",
      headerClassName: "text-right",
      className: "text-right whitespace-nowrap",
      cell: (enr) => {
        const isPending = enr.status === "PENDING";
        const isApproved = enr.status === "APPROVED";
        const isRejected = enr.status === "REJECTED";

        return (
          <div className="flex items-center justify-end gap-1.5">
            {isPending && (
              <>
                <button
                  type="button"
                  onClick={() => openApproveModal(enr)}
                  className="px-3 py-1.5 rounded-xl bg-[#2E7D32] text-white hover:bg-[#1B5E20] font-bold text-xs transition-all shadow-2xs flex items-center gap-1 cursor-pointer"
                  title="Phê duyệt học viên vào lớp"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Duyệt</span>
                </button>
                <button
                  type="button"
                  onClick={() => openRejectModal(enr)}
                  className="px-3 py-1.5 rounded-xl bg-white border border-[#FFCDD2] text-[#D32F2F] hover:bg-[#FFEBEE] font-bold text-xs transition-all shadow-2xs flex items-center gap-1 cursor-pointer"
                  title="Từ chối đơn đăng ký"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Từ chối</span>
                </button>
              </>
            )}

            {isApproved && (
              <button
                type="button"
                onClick={() => openRejectModal(enr)}
                className="px-2.5 py-1.5 rounded-xl border border-[#FFCDD2] text-[#D32F2F] hover:bg-[#FFEBEE] font-semibold text-[11px] transition-all cursor-pointer"
                title="Đình chỉ / Thu hồi quyền vào lớp"
              >
                Đình chỉ
              </button>
            )}

            {isRejected && (
              <button
                type="button"
                onClick={() => openApproveModal(enr)}
                className="px-2.5 py-1.5 rounded-xl border border-[#A5D6A7] text-[#2E7D32] hover:bg-[#EEF7F2] font-semibold text-[11px] transition-all cursor-pointer"
                title="Xét duyệt lại học viên"
              >
                Duyệt lại
              </button>
            )}

            <button
              type="button"
              onClick={() => openAuditModal(enr)}
              className="p-1.5 rounded-xl border border-[#EADBCA] text-[#725B30] hover:bg-[#F6F2E9] transition-all cursor-pointer"
              title="Xem lịch sử audit log bất biến"
            >
              <History className="w-4 h-4 text-[#B99B62]" />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Toast Notification */}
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
        title="Quản Lý Đơn Ghi Danh Khóa Học"
        subtitle="Xét duyệt học viên tham gia lớp, kiểm tra thông tin chuyển khoản và theo dõi lịch sử audit logs bất biến."
        tag="Phân Hệ Giáo Viên"
        icon={<UserCheck className="w-5 h-5 text-[#B99B62]" />}
        role="TEACHER"
        breadcrumbs={[{ label: "Quản trị", href: "/admin" }, { label: "Yêu cầu Ghi danh" }]}
        actions={
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#EADBCA] text-xs font-bold text-[#725B30] hover:bg-[#FCFAF6] hover:border-[#B99B62] transition-all shadow-2xs cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-[#B99B62]" : ""}`} />
            <span>Làm mới dữ liệu</span>
          </button>
        }
      />

      {/* 4 STATUS METRIC CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <button
          type="button"
          onClick={() => {
            setStatusFilter("PENDING");
            setPage(1);
          }}
          className={`p-5 rounded-3xl border text-left transition-all cursor-pointer ${
            statusFilter === "PENDING"
              ? "bg-[#FFF8E1] border-[#FFE082] shadow-sm ring-2 ring-[#F57F17]/30"
              : "bg-white border-[#EADBCA] hover:border-[#B99B62]"
          }`}
        >
          <div className="flex items-center justify-between text-xs text-[#E65100] font-bold font-serif">
            <span>Chờ Phê Duyệt</span>
            <Clock className="w-4 h-4 text-[#F57F17]" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#E65100] font-mono mt-2">
            {stats.pendingCount}
          </div>
          <p className="text-[11px] text-[#F57F17] mt-1">Cần Thầy kiểm tra</p>
        </button>

        <button
          type="button"
          onClick={() => {
            setStatusFilter("APPROVED");
            setPage(1);
          }}
          className={`p-5 rounded-3xl border text-left transition-all cursor-pointer ${
            statusFilter === "APPROVED"
              ? "bg-[#EEF7F2] border-[#A5D6A7] shadow-sm ring-2 ring-[#2E7D32]/30"
              : "bg-white border-[#EADBCA] hover:border-[#B99B62]"
          }`}
        >
          <div className="flex items-center justify-between text-xs text-[#1B5E20] font-bold font-serif">
            <span>Đã Phê Duyệt</span>
            <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#1B5E20] font-mono mt-2">
            {stats.approvedCount}
          </div>
          <p className="text-[11px] text-[#2E7D32] mt-1">Đã mở khóa bài học</p>
        </button>

        <button
          type="button"
          onClick={() => {
            setStatusFilter("REJECTED");
            setPage(1);
          }}
          className={`p-5 rounded-3xl border text-left transition-all cursor-pointer ${
            statusFilter === "REJECTED"
              ? "bg-[#FFEBEE] border-[#FFCDD2] shadow-sm ring-2 ring-[#D32F2F]/30"
              : "bg-white border-[#EADBCA] hover:border-[#B99B62]"
          }`}
        >
          <div className="flex items-center justify-between text-xs text-[#C62828] font-bold font-serif">
            <span>Đã Từ Chối</span>
            <XCircle className="w-4 h-4 text-[#D32F2F]" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#C62828] font-mono mt-2">
            {stats.rejectedCount}
          </div>
          <p className="text-[11px] text-[#D32F2F] mt-1">Có thể nộp lại đơn</p>
        </button>

        <button
          type="button"
          onClick={() => {
            setStatusFilter("ALL");
            setPage(1);
          }}
          className={`p-5 rounded-3xl border text-left transition-all cursor-pointer ${
            statusFilter === "ALL"
              ? "bg-[#FCFAF6] border-[#B99B62] shadow-sm ring-2 ring-[#725B30]/30"
              : "bg-white border-[#EADBCA] hover:border-[#B99B62]"
          }`}
        >
          <div className="flex items-center justify-between text-xs text-[#34383D] font-bold font-serif">
            <span>Tổng Số Đơn</span>
            <BookOpen className="w-4 h-4 text-[#B99B62]" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#34383D] font-mono mt-2">
            {stats.totalCount}
          </div>
          <p className="text-[11px] text-[#666C73] mt-1">Toàn bộ hồ sơ</p>
        </button>
      </div>

      {/* FILTER TOOLBAR & DATA TABLE */}
      <div className="space-y-4">
        {/* Search & Filter Toolbar */}
        <div className="p-4 rounded-3xl bg-white border border-[#EADBCA] shadow-2xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="w-full md:w-80">
            <SearchInput
              value={search}
              onChange={setSearch}
              onDebounce={() => setPage(1)}
              placeholder="Tìm tên, email, SĐT học viên..."
              sizeVariant="md"
            />
          </div>

          <div className="flex items-center gap-2 self-end md:self-auto">
            <FilterDropdown
              label="Trạng thái"
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                setPage(1);
              }}
              options={[
                { value: "PENDING", label: `Chờ duyệt (${stats.pendingCount})` },
                { value: "APPROVED", label: `Đã duyệt (${stats.approvedCount})` },
                { value: "REJECTED", label: `Đã từ chối (${stats.rejectedCount})` },
                { value: "ALL", label: `Tất cả (${stats.totalCount})` },
              ]}
            />
          </div>
        </div>

        {/* DATA TABLE */}
        <DataTable<EnrollmentItem>
          data={enrollments}
          columns={columns}
          keyExtractor={(item) => item.id}
          isLoading={loading}
          emptyTitle="Không có đơn đăng ký nào"
          emptyDescription={
            statusFilter === "PENDING"
              ? "Tuyệt vời! Hiện tại không có đơn nào đang chờ Thầy duyệt."
              : "Không tìm thấy hồ sơ đăng ký lớp phù hợp với bộ lọc hiện tại."
          }
          pagination={{
            currentPage: page,
            totalPages,
            onPageChange: (newPage) => setPage(newPage),
            totalItems,
            pageSize: 12,
          }}
        />
      </div>

      {/* APPROVE CONFIRM DIALOG */}
      <ConfirmDialog
        isOpen={approveModalOpen}
        onClose={() => {
          setApproveModalOpen(false);
          setSelectedEnrollment(null);
        }}
        onConfirm={handleConfirmApprove}
        title="Phê Duyệt Học Viên Vào Lớp"
        description={`Bạn đang phê duyệt học viên "${selectedEnrollment?.user.fullName}" vào khóa học "${selectedEnrollment?.course.title}". Học viên sẽ được mở khóa toàn bộ bài học và video ngay lập tức.`}
        confirmLabel={actionLoading ? "Đang xử lý..." : "Xác nhận Phê duyệt"}
        cancelLabel="Hủy bỏ"
        variant="primary"
        isLoading={actionLoading}
      />

      {/* REJECT FORM DIALOG */}
      <FormDialog
        isOpen={rejectModalOpen}
        onClose={() => {
          setRejectModalOpen(false);
          setSelectedEnrollment(null);
        }}
        onSubmit={handleConfirmReject}
        title="Từ Chối Đơn Đăng Ký"
        subtitle={`Học viên "${selectedEnrollment?.user.fullName}" sẽ nhận được thông báo kèm lý do cụ thể và có thể nộp lại đơn.`}
        submitLabel={actionLoading ? "Đang xử lý..." : "Xác nhận Từ chối"}
        cancelLabel="Hủy bỏ"
        isLoading={actionLoading}
        maxWidth="md"
      >
        <div className="space-y-2">
          <label className="text-xs font-bold text-[#C62828] block">
            Lý do từ chối (Bắt buộc, tối thiểu 5 ký tự) *
          </label>
          <textarea
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            maxLength={500}
            rows={3}
            required
            placeholder="Ví dụ: Chưa nhận được giao dịch học phí, em kiểm tra lại biên lai giúp Thầy nhé..."
            className="w-full text-xs p-3 rounded-xl border border-[#FFCDD2] bg-[#FFF8F8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D32F2F] transition-all resize-none"
          />
          <div className="text-[10px] text-[#A0A4A8] text-right">
            {rejectionReason.length}/500 ký tự (Tối thiểu 5 ký tự)
          </div>
        </div>
      </FormDialog>

      {/* IMMUTABLE AUDIT TRAIL MODAL */}
      <FormDialog
        isOpen={auditModalOpen}
        onClose={() => {
          setAuditModalOpen(false);
          setSelectedEnrollment(null);
          setAuditDetail(null);
        }}
        title="Nhật Ký Kiểm Toán Bất Biến (Immutable Audit Trail)"
        subtitle={
          auditDetail
            ? `Học viên: ${auditDetail.user?.fullName} (${auditDetail.user?.email}) • Khóa: ${auditDetail.course?.title}`
            : undefined
        }
        showFooter={false}
        maxWidth="lg"
      >
        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
          {loadingAudit ? (
            <div className="p-8 text-center text-xs text-[#666C73] space-y-2">
              <div className="w-5 h-5 border-2 border-[#B99B62] border-t-transparent rounded-full animate-spin mx-auto" />
              <p>Đang tải nhật ký kiểm toán...</p>
            </div>
          ) : !auditDetail?.logs || auditDetail.logs.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#666C73]">
              Chưa có bản ghi nhật ký nào.
            </div>
          ) : (
            <div className="space-y-4 pt-2">
              <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#EADBCA]">
                {auditDetail.logs.map((log, idx) => {
                  const isApproved = log.action === "APPROVED";
                  const isRejected = log.action === "REJECTED";
                  const isReapplied = log.action === "REAPPLIED";

                  return (
                    <div key={log.id || idx} className="relative space-y-1">
                      {/* Bullet icon */}
                      <div
                        className={`absolute -left-6 top-1 w-3 h-3 rounded-full border-2 border-white shadow-xs ${
                          isApproved
                            ? "bg-[#2E7D32]"
                            : isRejected
                            ? "bg-[#D32F2F]"
                            : "bg-[#B99B62]"
                        }`}
                      />

                      {/* Event Title & Date */}
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                            isApproved
                              ? "bg-[#EEF7F2] text-[#1B5E20]"
                              : isRejected
                              ? "bg-[#FFEBEE] text-[#C62828]"
                              : isReapplied
                              ? "bg-[#FFF8E1] text-[#E65100]"
                              : "bg-[#F6F2E9] text-[#725B30]"
                          }`}
                        >
                          {log.action}
                        </span>
                        <span className="text-[10px] text-[#A0A4A8]">
                          {new Date(log.createdAt).toLocaleString("vi-VN")}
                        </span>
                      </div>

                      {/* Actor */}
                      <div className="text-xs text-[#34383D]">
                        Thực hiện bởi:{" "}
                        <span className="font-semibold text-[#725B30]">
                          {log.actor?.fullName || log.actorEmailSnapshot || "Hệ thống"}
                        </span>
                      </div>

                      {/* Reason or Note */}
                      {log.reasonOrNote && (
                        <div className="p-2.5 rounded-xl bg-[#FCFAF6] border border-[#EADBCA] text-[11px] text-[#666C73] italic">
                          &ldquo;{log.reasonOrNote}&rdquo;
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-[#F0ECE1] text-right">
            <button
              type="button"
              onClick={() => {
                setAuditModalOpen(false);
                setSelectedEnrollment(null);
                setAuditDetail(null);
              }}
              className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-[#725B30] hover:bg-[#594623] cursor-pointer transition-colors"
            >
              Đóng
            </button>
          </div>
        </div>
      </FormDialog>
    </div>
  );
}
