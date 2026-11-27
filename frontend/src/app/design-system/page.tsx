"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Scene } from "@/components/KageScene";
import {
  Sparkles,
  BookOpen,
  PenTool,
  GraduationCap,
  Plus,
  Trash2,
  Edit,
  Eye,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import {
  PageHeader,
  StatusBadge,
  JLPTBadge,
  RoleBadge,
  LearningStateBadge,
  EnrollmentStatusBadge,
  ProgressBar,
  SearchInput,
  FilterDropdown,
  JLPTLevelFilter,
  EmptyState,
  LoadingSkeleton,
  Skeleton,
  CardSkeleton,
  KanjiCardSkeleton,
  ConfirmDialog,
  FormDialog,
  DataTable,
  ColumnDef,
  KanjiCard,
  KanjiCardData,
  VocabularyCard,
  VocabularyCardData,
  GrammarCard,
  GrammarCardData,
} from "@/components/ui";

export default function DesignSystemPlaygroundPage() {
  // Search & Filter state
  const [searchValue, setSearchValue] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("N5");
  const [progressValue, setProgressValue] = useState(65);

  // Dialog states
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmVariant, setConfirmVariant] = useState<"danger" | "gold">("danger");
  const [formOpen, setFormOpen] = useState(false);

  // Toast / Action feedback
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Sample data for DataTable demo
  interface SampleItem {
    id: string;
    code: string;
    title: string;
    level: string;
    status: "APPROVED" | "PENDING" | "REJECTED";
    updatedAt: string;
  }

  const sampleTableData: SampleItem[] = [
    {
      id: "1",
      code: "VOCAB-101",
      title: "Từ vựng N5 Bài 01: Đại từ nhân xưng & Chào hỏi",
      level: "N5",
      status: "APPROVED",
      updatedAt: "2026-11-20",
    },
    {
      id: "2",
      code: "KANJI-204",
      title: "Hán tự N5: Bộ Thủ Cơ Bản (Nhật, Nguyệt, Thủy, Hỏa)",
      level: "N5",
      status: "APPROVED",
      updatedAt: "2026-11-21",
    },
    {
      id: "3",
      code: "GRAM-302",
      title: "Mẫu câu ～は～です (wa ~ desu) & Trợ từ も",
      level: "N5",
      status: "PENDING",
      updatedAt: "2026-11-22",
    },
    {
      id: "4",
      code: "EXAM-401",
      title: "Đề thi thử JLPT N4 Mô Phỏng Số 01",
      level: "N4",
      status: "REJECTED",
      updatedAt: "2026-11-19",
    },
  ];

  const tableColumns: ColumnDef<SampleItem>[] = [
    {
      id: "code",
      header: "Mã bài",
      sortable: true,
      cell: (item) => (
        <span className="font-mono text-xs font-bold text-[#725B30]">
          {item.code}
        </span>
      ),
    },
    {
      id: "title",
      header: "Tên nội dung",
      sortable: true,
      cell: (item) => (
        <div className="font-semibold text-[#34383D] max-w-sm">
          {item.title}
        </div>
      ),
    },
    {
      id: "level",
      header: "Cấp độ",
      cell: (item) => <JLPTBadge level={item.level} size="sm" />,
    },
    {
      id: "status",
      header: "Trạng thái",
      cell: (item) => <EnrollmentStatusBadge status={item.status} size="sm" />,
    },
    {
      id: "actions",
      header: "Hành động",
      className: "text-right",
      headerClassName: "text-right",
      cell: (item) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => showToast(`Xem chi tiết ${item.code}`)}
            className="p-1.5 rounded-lg text-[#666C73] hover:text-[#B99B62] hover:bg-[#F6F2E9] transition-colors"
            title="Xem chi tiết"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => showToast(`Chỉnh sửa ${item.code}`)}
            className="p-1.5 rounded-lg text-[#666C73] hover:text-[#B99B62] hover:bg-[#F6F2E9] transition-colors"
            title="Chỉnh sửa"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setConfirmVariant("danger");
              setConfirmOpen(true);
            }}
            className="p-1.5 rounded-lg text-[#666C73] hover:text-rose-600 hover:bg-rose-50 transition-colors"
            title="Xóa nội dung"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  // Sample card data
  const sampleKanji: KanjiCardData = {
    id: "k-sample-1",
    character: "日",
    hanViet: "NHẬT",
    meaningVi: "Mặt trời, ngày, Nhật Bản",
    onyomi: "ニチ, ジツ",
    kunyomi: "ひ, -び, -か",
    strokeCount: 4,
    radical: "日 (Nhật)",
    mnemonic: "Hình vẽ mặt trời tròn trịa chiếu sáng muôn nơi, sau này được viết vuông vức lại thành chữ 日.",
    level: "N5",
    learningState: "MASTERED",
  };

  const sampleVocab: VocabularyCardData = {
    id: "v-sample-1",
    word: "日本語",
    readingHiragana: "にほんご",
    romaji: "nihongo",
    hanViet: "NHẬT BẢN NGỮ",
    meaningVi: "Tiếng Nhật, ngôn ngữ Nhật Bản",
    partOfSpeech: "Danh từ",
    exampleJp: "私[わたし]は毎日[まいにち]日本語[にほんご]を勉強[べんきょう]します。",
    exampleVi: "Tôi học tiếng Nhật mỗi ngày cùng thầy Hậu Huỳnh.",
    level: "N5",
    learningState: "LEARNING",
    isBookmarked: true,
  };

  const sampleGrammar: GrammarCardData = {
    id: "g-sample-1",
    titlePattern: "～は～です (wa ~ desu)",
    meaningVi: "Khẳng định: N1 là N2",
    structure: "Danh từ 1 + は + Danh từ 2 + です",
    explanation:
      "Trợ từ [は] biểu thị chủ đề của câu văn. Đuôi câu [です] mang sắc thái lịch sự, khẳng định N1 đồng nhất với N2.",
    level: "N5",
    examples: [
      {
        sentenceJp: "わたしはベトナム人です。",
        sentenceVi: "Tôi là người Việt Nam.",
      },
      {
        sentenceJp: "ホウ先生は日本語の先生です。",
        sentenceVi: "Thầy Hậu là giáo viên tiếng Nhật.",
      },
    ],
    isBookmarked: true,
  };

  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#34383D] p-4 sm:p-8 lg:p-12 space-y-12 max-w-7xl mx-auto">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-2xl bg-white border border-[#EADBCA] shadow-xl text-xs sm:text-sm font-semibold text-[#725B30] flex items-center gap-2 animate-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* 1. PAGE HEADER COMPONENT */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-[#725B30]">
            01. Component: PageHeader
          </span>
          <Link
            href="/"
            className="text-xs font-semibold text-[#B99B62] hover:underline"
          >
            ← Về trang chủ
          </Link>
        </div>

        <PageHeader
          title="Thư Viện Design System Sensei Nihongo"
          subtitle="Không gian thử nghiệm và kiểm tra trực quan các Shared UI Components theo triết lý Warm Gold Japanese Learning Desk."
          tag="DESIGN SYSTEM • PHASE 2"
          icon={<Sparkles className="w-4 h-4 text-[#B99B62]" />}
          role="TEACHER"
          breadcrumbs={[
            { label: "Bàn học", href: "/dashboard" },
            { label: "Design System", href: "/design-system" },
          ]}
          actions={
            <>
              <button
                type="button"
                onClick={() => setFormOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#B99B62] hover:bg-[#A5874E] text-white text-xs sm:text-sm font-bold shadow-xs hover:shadow-sm transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Mở Form Dialog Demo</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setConfirmVariant("gold");
                  setConfirmOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#EADBCA] text-[#725B30] text-xs sm:text-sm font-semibold hover:bg-[#FCFAF6] shadow-2xs transition-all cursor-pointer"
              >
                <AlertTriangle className="w-4 h-4 text-[#B99B62]" />
                <span>Mở Confirm Dialog</span>
              </button>
            </>
          }
        />
      </section>

      {/* 2. BADGES & PROGRESS BAR */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Badges Panel */}
        <div className="p-6 rounded-3xl bg-white border border-[#EADBCA] shadow-2xs space-y-5">
          <h2 className="text-lg font-bold font-serif text-[#34383D] flex items-center gap-2">
            <span>02. Badges & Status Indicators</span>
          </h2>

          <div className="space-y-4 text-xs">
            <div>
              <span className="text-[#666C73] block mb-2 font-semibold">
                Cấp độ JLPT:
              </span>
              <div className="flex flex-wrap gap-2">
                <JLPTBadge level="BOTHU" />
                <JLPTBadge level="N5" />
                <JLPTBadge level="N4" />
                <JLPTBadge level="N3" />
                <JLPTBadge level="N2" />
                <JLPTBadge level="N1" />
              </div>
            </div>

            <div>
              <span className="text-[#666C73] block mb-2 font-semibold">
                Vai trò (Role Badges):
              </span>
              <div className="flex flex-wrap gap-2">
                <RoleBadge role="TEACHER" />
                <RoleBadge role="STUDENT" />
              </div>
            </div>

            <div>
              <span className="text-[#666C73] block mb-2 font-semibold">
                Trạng thái học tập (Learning States):
              </span>
              <div className="flex flex-wrap gap-2">
                <LearningStateBadge state="MASTERED" />
                <LearningStateBadge state="LEARNING" />
                <LearningStateBadge state="REVIEW_NEEDED" />
                <LearningStateBadge state="UNLEARNED" />
              </div>
            </div>

            <div>
              <span className="text-[#666C73] block mb-2 font-semibold">
                Trạng thái ghi danh (Enrollment States):
              </span>
              <div className="flex flex-wrap gap-2">
                <EnrollmentStatusBadge status="APPROVED" />
                <EnrollmentStatusBadge status="PENDING" />
                <EnrollmentStatusBadge status="REJECTED" />
              </div>
            </div>
          </div>
        </div>

        {/* Progress Bars Panel */}
        <div className="p-6 rounded-3xl bg-white border border-[#EADBCA] shadow-2xs space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold font-serif text-[#34383D]">
              03. Progress Bars (Thanh Tiến Độ)
            </h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setProgressValue((v) => Math.max(0, v - 15))}
                className="px-2 py-1 rounded bg-[#FCFAF6] border border-[#EADBCA] text-xs font-bold"
              >
                -15%
              </button>
              <button
                type="button"
                onClick={() => setProgressValue((v) => Math.min(100, v + 15))}
                className="px-2 py-1 rounded bg-[#FCFAF6] border border-[#EADBCA] text-xs font-bold"
              >
                +15%
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <ProgressBar
              value={progressValue}
              label="Tiến độ hoàn thành Khóa Học N5 (Gold Shimmer)"
              showPercent
              variant="gold"
              size="md"
            />

            <ProgressBar
              value={82}
              label="Tỷ lệ nhớ từ vựng Flashcard SRS (Green)"
              showPercent
              variant="green"
              size="md"
            />

            <ProgressBar
              value={40}
              label="Chép chính tả phản xạ (Amber)"
              showPercent
              variant="amber"
              size="sm"
            />

            <ProgressBar
              value={95}
              label="Thanh tiến độ kích thước lớn (Large)"
              showPercent
              variant="gold"
              size="lg"
            />
          </div>
        </div>
      </section>

      {/* 3. SEARCH & FILTER CONTROLS */}
      <section className="p-6 rounded-3xl bg-white border border-[#EADBCA] shadow-2xs space-y-4">
        <h2 className="text-lg font-bold font-serif text-[#34383D]">
          04. SearchInput & FilterDropdown Controls
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-8">
            <SearchInput
              value={searchValue}
              onChange={setSearchValue}
              placeholder="Thử tìm kiếm từ vựng, Hán tự, mẫu câu (hỗ trợ phím Escape để xóa nhanh)..."
            />
          </div>

          <div className="sm:col-span-4 flex items-center gap-2">
            <JLPTLevelFilter
              value={selectedLevel}
              onChange={setSelectedLevel}
              className="w-full"
            />
          </div>
        </div>

        {searchValue && (
          <p className="text-xs text-[#725B30] bg-[#FCFAF6] p-2.5 rounded-xl border border-[#EADBCA]">
            🔎 Đang lọc theo từ khóa: <strong className="text-[#34383D] font-bold">&ldquo;{searchValue}&rdquo;</strong> tại cấp độ: <strong className="text-[#B99B62] font-bold">{selectedLevel}</strong>
          </p>
        )}
      </section>

      {/* 4. DOMAIN LEARNING CARDS (KANJI, VOCABULARY, GRAMMAR) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold font-serif text-[#34383D]">
              05. Dedicated Learning Cards
            </h2>
            <p className="text-xs sm:text-sm text-[#666C73]">
              Giữ nguyên đặc thù nghiệp vụ học tập của từng phân môn: Hán tự (Kanji), Từ vựng (Vocabulary), Ngữ pháp (Grammar).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Kanji Card Demo */}
          <KanjiCard
            data={sampleKanji}
            showActions
            onEdit={() => showToast("Mở form sửa Kanji 日")}
            onDelete={() => {
              setConfirmVariant("danger");
              setConfirmOpen(true);
            }}
          />

          {/* Vocabulary Card Demo */}
          <VocabularyCard
            data={sampleVocab}
            showActions
            onToggleBookmark={(id, current) =>
              showToast(`Đã ${current ? "bỏ lưu" : "lưu"} từ vựng vào sổ tay`)
            }
            onEdit={() => showToast("Mở form sửa từ vựng 日本語")}
            onDelete={() => {
              setConfirmVariant("danger");
              setConfirmOpen(true);
            }}
          />

          {/* Grammar Card Demo */}
          <GrammarCard
            data={sampleGrammar}
            showActions
            onToggleBookmark={(id, current) =>
              showToast(`Đã ${current ? "bỏ lưu" : "lưu"} mẫu ngữ pháp`)
            }
            onEdit={() => showToast("Mở form sửa ngữ pháp ～は～です")}
            onDelete={() => {
              setConfirmVariant("danger");
              setConfirmOpen(true);
            }}
          />
        </div>
      </section>

      {/* 5. DATA TABLE DEMO (TEACHER CRUD TABLE) */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold font-serif text-[#34383D]">
            06. DataTable Component (Quản trị Dữ liệu Giáo viên)
          </h2>
          <p className="text-xs sm:text-sm text-[#666C73]">
            Bảng chuẩn hóa cho Teacher Workspace: hỗ trợ sắp xếp cột, phân trang, thanh công cụ tìm kiếm và các nút thao tác Xem / Sửa / Xóa.
          </p>
        </div>

        <DataTable
          data={sampleTableData}
          columns={tableColumns}
          keyExtractor={(item) => item.id}
          toolbar={
            <div className="flex flex-wrap items-center justify-between gap-3 w-full">
              <div className="w-full sm:w-72">
                <SearchInput
                  value=""
                  onChange={() => {}}
                  placeholder="Lọc trong bảng..."
                  sizeVariant="sm"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <JLPTLevelFilter
                  value="ALL"
                  onChange={() => {}}
                  className="w-36"
                />

                <button
                  type="button"
                  onClick={() => setFormOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#B99B62] text-white text-xs font-bold shadow-xs hover:bg-[#A5874E] transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm mới</span>
                </button>
              </div>
            </div>
          }
          pagination={{
            currentPage: 1,
            totalPages: 3,
            totalItems: 12,
            onPageChange: (p) => showToast(`Chuyển sang trang ${p}`),
          }}
        />
      </section>

      {/* 6. EMPTY STATE & SKELETON LOADERS */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Empty State */}
        <div className="p-6 rounded-3xl bg-white border border-[#EADBCA] shadow-2xs space-y-4">
          <h2 className="text-lg font-bold font-serif text-[#34383D]">
            07. EmptyState Component
          </h2>
          <EmptyState
            title="Chưa có từ vựng nào cần ôn tập hôm nay"
            description="Bạn đã hoàn thành xuất sắc toàn bộ mục tiêu của ngày. Hãy luyện viết thêm Hán tự hoặc tiếp tục bài học tiếp theo nhé!"
            action={
              <button
                type="button"
                onClick={() => showToast("Đã chọn bắt đầu bài học mới")}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#B99B62] hover:bg-[#A5874E] text-white text-xs font-bold transition-all shadow-xs"
              >
                <span>Học bài tiếp theo</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            }
          />
        </div>

        {/* Loading Skeletons */}
        <div className="p-6 rounded-3xl bg-white border border-[#EADBCA] shadow-2xs space-y-4">
          <h2 className="text-lg font-bold font-serif text-[#34383D]">
            08. LoadingSkeleton Components
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CardSkeleton />
            <KanjiCardSkeleton />
          </div>
        </div>
      </section>

      {/* 7. THREEUI KAGE LANDING PAGE COMPONENT */}
      <section className="p-6 sm:p-8 rounded-none bg-[var(--surface)] border border-[var(--line)] shadow-2xs space-y-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[var(--ai)] uppercase tracking-wider mb-1">
            <span>ThreeUI Living Shaders • 3D WebGL</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black font-serif text-[var(--ink)]">
            09. KageLandingPage Component (<code className="text-xs font-mono font-normal">@designcodeio/threeui</code>)
          </h2>
          <p className="text-xs sm:text-sm text-[var(--ink-2)] mt-1">
            Component tương tác 3D WebGL tái hiện trải nghiệm ngôi đền Kyoto trong đêm huyền bí với Three.js runtime.
          </p>
        </div>

        <Scene />
      </section>

      {/* CONFIRM DIALOG MODAL */}
      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          showToast("Đã thực thi thao tác xác nhận an toàn!");
        }}
        variant={confirmVariant}
        title={confirmVariant === "danger" ? "Xóa nội dung giảng dạy?" : "Xác nhận duyệt ghi danh"}
        description="Thao tác này sẽ cập nhật trạng thái dữ liệu trên hệ thống. Bạn có chắc chắn muốn tiếp tục không?"
        itemName="Bài học 01: Đại từ nhân xưng & Chào hỏi N5"
        confirmLabel={confirmVariant === "danger" ? "Xóa vĩnh viễn" : "Xác nhận"}
      />

      {/* FORM DIALOG MODAL */}
      <FormDialog
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={(e) => {
          setFormOpen(false);
          showToast("Đã lưu thông tin biểu mẫu thành công!");
        }}
        title="Thêm Mới Hán Tự (Kanji Demo)"
        subtitle="Dành cho Giáo viên quản trị nội dung giảng dạy"
        submitLabel="Lưu Hán tự"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
          <div>
            <label className="block font-semibold text-[#34383D] mb-1">
              Chữ Hán tự (Kanji) *
            </label>
            <input
              type="text"
              defaultValue="日"
              className="w-full p-2.5 rounded-xl border border-[#EADBCA] bg-white font-jp text-lg font-bold text-center focus:ring-2 focus:ring-[#B99B62]/20 focus:border-[#B99B62] outline-hidden"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#34383D] mb-1">
              Âm Hán Việt *
            </label>
            <input
              type="text"
              defaultValue="NHẬT"
              className="w-full p-2.5 rounded-xl border border-[#EADBCA] bg-white uppercase font-bold focus:ring-2 focus:ring-[#B99B62]/20 focus:border-[#B99B62] outline-hidden"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-[#34383D] mb-1">
              Nghĩa tiếng Việt *
            </label>
            <input
              type="text"
              defaultValue="Mặt trời, ngày, Nhật Bản"
              className="w-full p-2.5 rounded-xl border border-[#EADBCA] bg-white focus:ring-2 focus:ring-[#B99B62]/20 focus:border-[#B99B62] outline-hidden"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#34383D] mb-1">
              Âm On (Katakana)
            </label>
            <input
              type="text"
              defaultValue="ニチ, ジツ"
              className="w-full p-2.5 rounded-xl border border-[#EADBCA] bg-white font-jp focus:ring-2 focus:ring-[#B99B62]/20 focus:border-[#B99B62] outline-hidden"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#34383D] mb-1">
              Âm Kun (Hiragana)
            </label>
            <input
              type="text"
              defaultValue="ひ, -び, -か"
              className="w-full p-2.5 rounded-xl border border-[#EADBCA] bg-white font-jp focus:ring-2 focus:ring-[#B99B62]/20 focus:border-[#B99B62] outline-hidden"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-[#34383D] mb-1">
              Câu chuyện ghi nhớ tượng hình (Mnemonic)
            </label>
            <textarea
              rows={2}
              defaultValue="Hình ảnh mặt trời tròn tỏa tia sáng, sau này vuông vắn lại."
              className="w-full p-2.5 rounded-xl border border-[#EADBCA] bg-white focus:ring-2 focus:ring-[#B99B62]/20 focus:border-[#B99B62] outline-hidden text-xs"
            />
          </div>
        </div>
      </FormDialog>
    </div>
  );
}
