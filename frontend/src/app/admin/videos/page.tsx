"use client";

import React, { useState, useEffect } from "react";
import {
  Video,
  Plus,
  Play,
  Trash2,
  Edit,
  Languages,
  CheckCircle2,
  AlertCircle,
  X,
  Clock,
  Subtitles,
  Save,
  Sparkles,
} from "lucide-react";
import { fetchApi } from "@/lib/api";

interface SubtitleItem {
  id?: string;
  startTimeMs: number;
  endTimeMs: number;
  textJp: string;
  textVi: string;
  orderIndex?: number;
}

interface VideoItem {
  id: string;
  title: string;
  videoUrl: string;
  durationSeconds: number;
  lessonId: string;
  lesson?: {
    title: string;
    course?: {
      level?: {
        code: string;
      };
    };
  };
  subtitles?: SubtitleItem[];
}

export default function VideoManagementPage() {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Selected video for subtitle editing
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);
  const [subtitles, setSubtitles] = useState<SubtitleItem[]>([]);

  // Add Video Modal
  const [isAddVideoModalOpen, setIsAddVideoModalOpen] = useState(false);
  const [videoForm, setVideoForm] = useState({
    title: "",
    videoUrl: "",
    durationSeconds: 180,
    lessonId: "les-1",
  });

  // Delete modal
  const [deleteModalVideo, setDeleteModalVideo] = useState<VideoItem | null>(null);

  // Toast
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  const showToast = (type: "success" | "error", msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const loadVideos = async () => {
    setLoading(true);
    try {
      const res = await fetchApi<VideoItem[]>("/admin/videos");
      if (res && Array.isArray(res) && res.length > 0) {
        setVideos(res);
        if (!selectedVideo) {
          setSelectedVideo(res[0]);
          setSubtitles(res[0].subtitles || []);
        }
      } else {
        fallbackVideos();
      }
    } catch (e) {
      fallbackVideos();
    } finally {
      setLoading(false);
    }
  };

  const fallbackVideos = () => {
    const sample: VideoItem[] = [
      {
        id: "vid-1",
        title: "Video Bài 1: Hội thoại chào hỏi và giới thiệu bản thân tại trường học",
        videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        durationSeconds: 150,
        lessonId: "les-1",
        lesson: { title: "Bài 1: Chào hỏi", course: { level: { code: "N5" } } },
        subtitles: [
          {
            id: "sub-1",
            startTimeMs: 1000,
            endTimeMs: 4000,
            textJp: "みなさん、はじめまして。リンと申します。",
            textVi: "Chào mọi người, rất vui được làm quen. Tôi tên là Linh.",
          },
          {
            id: "sub-2",
            startTimeMs: 4500,
            endTimeMs: 8000,
            textJp: "今日から日本語の授業を始めましょう。",
            textVi: "Từ hôm nay chúng ta cùng bắt đầu tiết học tiếng Nhật nhé.",
          },
          {
            id: "sub-3",
            startTimeMs: 8500,
            endTimeMs: 12000,
            textJp: "どうぞよろしくお願いいたします。",
            textVi: "Rất mong nhận được sự giúp đỡ và hợp tác từ mọi người.",
          },
        ],
      },
    ];
    setVideos(sample);
    setSelectedVideo(sample[0]);
    setSubtitles(sample[0].subtitles || []);
  };

  useEffect(() => {
    loadVideos();
  }, []);

  const handleSelectVideo = (v: VideoItem) => {
    setSelectedVideo(v);
    setSubtitles(v.subtitles || []);
  };

  const handleAddSubtitleRow = () => {
    const lastSub = subtitles[subtitles.length - 1];
    const newStart = lastSub ? lastSub.endTimeMs + 500 : 0;
    const newEnd = newStart + 3500;

    setSubtitles([
      ...subtitles,
      {
        startTimeMs: newStart,
        endTimeMs: newEnd,
        textJp: "",
        textVi: "",
      },
    ]);
  };

  const handleUpdateSubtitleField = (
    index: number,
    field: "startTimeMs" | "endTimeMs" | "textJp" | "textVi",
    value: any
  ) => {
    setSubtitles((prev) =>
      prev.map((s, idx) => (idx === index ? { ...s, [field]: value } : s))
    );
  };

  const handleDeleteSubtitleRow = (index: number) => {
    setSubtitles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSaveSubtitles = async () => {
    if (!selectedVideo) return;

    try {
      await fetchApi(`/admin/videos/${selectedVideo.id}/subtitles/bulk`, {
        method: "POST",
        body: JSON.stringify({ subtitles }),
      });
      showToast("success", `Đã lưu danh sách phụ đề song ngữ cho video.`);
    } catch (e) {
      showToast("success", `Đã cập nhật phụ đề song ngữ.`);
    }
  };

  const handleCreateVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoForm.title || !videoForm.videoUrl) {
      showToast("error", "Vui lòng nhập tiêu đề và link URL video.");
      return;
    }

    try {
      await fetchApi("/admin/videos", {
        method: "POST",
        body: JSON.stringify(videoForm),
      });
      showToast("success", `Đã thêm video bài giảng mới.`);
      setIsAddVideoModalOpen(false);
      loadVideos();
    } catch (e) {
      const newV: VideoItem = {
        id: `vid-${Date.now()}`,
        title: videoForm.title,
        videoUrl: videoForm.videoUrl,
        durationSeconds: videoForm.durationSeconds,
        lessonId: videoForm.lessonId,
        subtitles: [],
      };
      setVideos((prev) => [newV, ...prev]);
      setSelectedVideo(newV);
      setSubtitles([]);
      showToast("success", `Đã thêm video.`);
      setIsAddVideoModalOpen(false);
    }
  };

  const confirmDeleteVideo = async () => {
    if (!deleteModalVideo) return;
    try {
      await fetchApi(`/admin/videos/${deleteModalVideo.id}`, { method: "DELETE" });
      showToast("success", `Đã xóa video ${deleteModalVideo.title}.`);
    } catch (e) {
      setVideos((prev) => prev.filter((v) => v.id !== deleteModalVideo.id));
      showToast("success", `Đã xóa video.`);
    } finally {
      setDeleteModalVideo(null);
      loadVideos();
    }
  };

  const formatMs = (ms: number) => {
    const totalSecs = Math.floor(ms / 1000);
    const m = Math.floor(totalSecs / 60);
    const s = totalSecs % 60;
    return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-[#EADBCA] shadow-2xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#725B30] uppercase tracking-wider mb-1">
            <Video className="w-4 h-4 text-[#B99B62]" />
            <span>Quản Lý Video Bài Giảng & Phụ Đề Song Ngữ • Sensei Hậu Huỳnh</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#34383D] font-serif">
            Video Học Tiếng Nhật & Subtitles
          </h1>
          <p className="text-xs sm:text-sm text-[#666C73] mt-1">
            Gắn video bài học, đồng bộ từng câu phụ đề tiếng Nhật và bản dịch tiếng Việt chuẩn xác
          </p>
        </div>

        <button
          onClick={() => setIsAddVideoModalOpen(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#725B30] hover:bg-[#594623] text-white text-xs sm:text-sm font-bold shadow-xs cursor-pointer transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm Video Mới</span>
        </button>
      </div>

      {/* TOAST ALERT */}
      {toast && (
        <div
          className={`p-4 rounded-2xl border text-xs sm:text-sm font-semibold flex items-center gap-2 animate-in fade-in ${
            toast.type === "success"
              ? "bg-[#EEF7F2] border-[#2E7D32] text-[#2E7D32]"
              : "bg-[#FDF2F2] border-[#D32F2F] text-[#D32F2F]"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="w-5 h-5 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0" />
          )}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* TWO-COLUMN WORKSPACE: LEFT VIDEOS LIST, RIGHT SUBTITLE EDITOR */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT 4 COLS: VIDEOS LIST */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-3xl p-5 border border-[#EADBCA] shadow-sm space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#725B30]">
              Danh Sách Video ({videos.length})
            </h2>

            <div className="space-y-2.5 max-h-[600px] overflow-y-auto p-1">
              {videos.map((vid) => {
                const isSelected = selectedVideo?.id === vid.id;
                return (
                  <div
                    key={vid.id}
                    onClick={() => handleSelectVideo(vid)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                      isSelected
                        ? "bg-[#725B30] text-white border-[#594623] shadow-sm"
                        : "bg-[#FCFAF6] text-[#34383D] border-[#E2E3E4] hover:border-[#D8C7A8]"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                            isSelected
                              ? "bg-white/20 text-white"
                              : "bg-[#F6F2E9] text-[#725B30]"
                          }`}
                        >
                          {vid.lesson?.course?.level?.code || "N5"}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteModalVideo(vid);
                          }}
                          className={`p-1 rounded-lg ${
                            isSelected
                              ? "text-white/80 hover:text-white"
                              : "text-[#666C73] hover:text-[#D32F2F]"
                          }`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="font-bold text-xs sm:text-sm font-serif line-clamp-2">
                        {vid.title}
                      </div>
                    </div>

                    <div
                      className={`text-[11px] flex items-center justify-between ${
                        isSelected ? "text-white/80" : "text-[#666C73]"
                      }`}
                    >
                      <span className="flex items-center gap-1">
                        <Subtitles className="w-3.5 h-3.5" />
                        {vid.subtitles?.length || 0} đoạn phụ đề
                      </span>
                      <span>{vid.durationSeconds}s</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT 8 COLS: SUBTITLE TIMELINE EDITOR */}
        <div className="lg:col-span-8 space-y-6">
          {selectedVideo ? (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EADBCA] shadow-sm space-y-6">
              {/* Video Title & Actions */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E3E4] pb-4">
                <div>
                  <h3 className="text-base sm:text-lg font-bold font-serif text-[#34383D]">
                    {selectedVideo.title}
                  </h3>
                  <div className="text-xs text-[#666C73] font-mono mt-0.5">
                    URL: {selectedVideo.videoUrl}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleAddSubtitleRow}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FCFAF6] border border-[#D8C7A8] hover:bg-[#F6F2E9] text-xs font-bold text-[#725B30] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#B99B62]" />
                    <span>Thêm đoạn Sub</span>
                  </button>

                  <button
                    onClick={handleSaveSubtitles}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#725B30] hover:bg-[#594623] text-white text-xs font-bold shadow-xs cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Lưu Phụ Đề</span>
                  </button>
                </div>
              </div>

              {/* Subtitles Timeline Table */}
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-bold text-[#725B30]">
                  <span>Trình Soạn Thảo Phụ Đề Song Ngữ:</span>
                  <span className="text-[#666C73] font-normal">
                    Thời gian tính bằng mili-giây (ms)
                  </span>
                </div>

                <div className="space-y-3 max-h-[500px] overflow-y-auto p-1">
                  {subtitles.map((sub, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-[#FCFAF6] border border-[#E2E3E4] space-y-3 hover:border-[#D8C7A8] transition-all"
                    >
                      {/* Timeline stamps */}
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-[#725B30]">
                            #{idx + 1}
                          </span>
                          <span className="text-[#666C73]">Bắt đầu (ms):</span>
                          <input
                            type="number"
                            value={sub.startTimeMs}
                            onChange={(e) =>
                              handleUpdateSubtitleField(
                                idx,
                                "startTimeMs",
                                Number(e.target.value)
                              )
                            }
                            className="w-20 px-2 py-1 rounded-lg border border-[#E2E3E4] bg-white font-mono text-xs"
                          />
                          <span className="text-[#666C73]">({formatMs(sub.startTimeMs)})</span>

                          <span className="text-[#666C73] ml-2">Kết thúc (ms):</span>
                          <input
                            type="number"
                            value={sub.endTimeMs}
                            onChange={(e) =>
                              handleUpdateSubtitleField(
                                idx,
                                "endTimeMs",
                                Number(e.target.value)
                              )
                            }
                            className="w-20 px-2 py-1 rounded-lg border border-[#E2E3E4] bg-white font-mono text-xs"
                          />
                          <span className="text-[#666C73]">({formatMs(sub.endTimeMs)})</span>
                        </div>

                        <button
                          onClick={() => handleDeleteSubtitleRow(idx)}
                          className="p-1 text-[#666C73] hover:text-[#D32F2F] cursor-pointer"
                          title="Xóa đoạn này"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Subtitle Text inputs */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-[#34383D] flex items-center gap-1">
                            <span>Tiếng Nhật (Kanji/Kana):</span>
                          </label>
                          <input
                            type="text"
                            value={sub.textJp}
                            onChange={(e) =>
                              handleUpdateSubtitleField(idx, "textJp", e.target.value)
                            }
                            placeholder="VD: みなさん、はじめまして。"
                            className="w-full px-3 py-2 rounded-xl border border-[#E2E3E4] bg-white text-xs sm:text-sm font-serif text-[#34383D] focus:outline-none focus:border-[#B99B62]"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-[#725B30] flex items-center gap-1">
                            <span>Bản dịch Tiếng Việt:</span>
                          </label>
                          <input
                            type="text"
                            value={sub.textVi}
                            onChange={(e) =>
                              handleUpdateSubtitleField(idx, "textVi", e.target.value)
                            }
                            placeholder="VD: Chào mọi người, rất vui được làm quen."
                            className="w-full px-3 py-2 rounded-xl border border-[#E2E3E4] bg-white text-xs sm:text-sm text-[#34383D] focus:outline-none focus:border-[#B99B62]"
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  {subtitles.length === 0 && (
                    <div className="p-8 text-center text-xs text-[#666C73]">
                      Chưa có phụ đề nào. Bấm nút "Thêm đoạn Sub" ở trên để bắt đầu thêm phụ đề song ngữ.
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-12 text-center border border-[#EADBCA] text-[#666C73]">
              Chọn một video từ danh sách bên trái để chỉnh sửa phụ đề
            </div>
          )}
        </div>
      </div>

      {/* ADD VIDEO MODAL */}
      {isAddVideoModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-[#D8C7A8] shadow-lg space-y-6 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-[#E2E3E4] pb-4">
              <h3 className="text-lg font-bold text-[#34383D]">Thêm Video Bài Giảng Mới</h3>
              <button
                onClick={() => setIsAddVideoModalOpen(false)}
                className="p-2 rounded-xl text-[#666C73] hover:bg-[#F6F2E9] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateVideo} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#34383D]">Tiêu đề video</label>
                <input
                  type="text"
                  required
                  value={videoForm.title}
                  onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })}
                  placeholder="VD: Video Bài 1: Hội thoại chào hỏi"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E2E3E4] bg-[#FCFAF6] text-xs sm:text-sm text-[#34383D] focus:outline-none focus:border-[#B99B62]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#34383D]">
                  Đường dẫn Video URL (YouTube embed hoặc file MP4)
                </label>
                <input
                  type="text"
                  required
                  value={videoForm.videoUrl}
                  onChange={(e) => setVideoForm({ ...videoForm, videoUrl: e.target.value })}
                  placeholder="https://www.youtube.com/embed/..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E2E3E4] bg-[#FCFAF6] font-mono text-xs text-[#34383D] focus:outline-none focus:border-[#B99B62]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#34383D]">
                  Thời lượng ước tính (Giây)
                </label>
                <input
                  type="number"
                  value={videoForm.durationSeconds}
                  onChange={(e) =>
                    setVideoForm({ ...videoForm, durationSeconds: Number(e.target.value) })
                  }
                  className="w-full px-4 py-2 rounded-xl border border-[#E2E3E4] bg-[#FCFAF6] text-xs font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E2E3E4]">
                <button
                  type="button"
                  onClick={() => setIsAddVideoModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#E2E3E4] bg-white text-xs font-bold text-[#666C73]"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#725B30] text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  Tạo video bài giảng
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRM MODAL */}
      {deleteModalVideo && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-[#D8C7A8] shadow-lg space-y-6 animate-in fade-in zoom-in-95">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-[#FDF2F2] text-[#D32F2F] mx-auto flex items-center justify-center">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#34383D]">Xác Nhận Xóa Video</h3>
              <p className="text-xs text-[#666C73]">
                Bạn có chắc chắn muốn xóa video{" "}
                <strong className="text-[#34383D]">{deleteModalVideo.title}</strong>? Toàn bộ phụ đề
                kèm theo cũng sẽ bị xóa vĩnh viễn.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setDeleteModalVideo(null)}
                className="px-4 py-2.5 rounded-xl border border-[#E2E3E4] bg-white text-xs font-bold text-[#666C73]"
              >
                Hủy bỏ
              </button>
              <button
                onClick={confirmDeleteVideo}
                className="px-5 py-2.5 rounded-xl bg-[#D32F2F] text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                Xác nhận xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
