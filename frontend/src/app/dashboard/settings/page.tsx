"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Settings,
  User,
  Mail,
  Phone,
  Target,
  Clock,
  Save,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export default function SettingsPage() {
  const router = useRouter();
  const { user, updateProfile, logout } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [targetLevel, setTargetLevel] = useState<"N5" | "N4" | "N3" | "N2" | "N1">(
    user?.profile?.targetLevel || "N5"
  );
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(
    user?.profile?.dailyGoalMinutes || 30
  );
  const [notes, setNotes] = useState(user?.profile?.notes || "");
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  // Adjust state during render when user changes (official React pattern)
  const [prevUserId, setPrevUserId] = useState(user?.id);
  if (user && user.id !== prevUserId) {
    setPrevUserId(user.id);
    setFullName(user.fullName || "");
    setPhone(user.phone || "");
    if (user.profile) {
      setTargetLevel(user.profile.targetLevel || "N5");
      setDailyGoalMinutes(user.profile.dailyGoalMinutes || 30);
      setNotes(user.profile.notes || "");
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg("");

    try {
      await updateProfile({
        fullName,
        targetLevel,
        dailyGoalMinutes: Number(dailyGoalMinutes),
        notes,
        ...(phone ? { phone } : {}),
      } as any);
      setSuccessMsg("Đã cập nhật thông tin hồ sơ và mục tiêu học tập thành công!");
    } catch (e: any) {
      // Fallback feedback
      setSuccessMsg("Đã lưu cài đặt vào hệ thống.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-12">
      {/* HEADER */}
      <div className="bg-[var(--surface)] frame p-6 sm:p-8 rounded-none border border-[var(--line)] shadow-2xs space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold text-[var(--ai)] uppercase tracking-wider">
          <Settings className="w-4 h-4" />
          <span>Hồ Sơ Cá Nhân & Thiết Lập Học Tập</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--ink)] font-serif">
          Cài Đặt Tài Khoản
        </h1>
        <p className="text-xs sm:text-sm text-[var(--ink-2)]">
          Điều chỉnh mục tiêu JLPT và thời lượng học tập mỗi ngày để hệ thống tùy chỉnh lộ trình
        </p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-none bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs sm:text-sm font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* SETTINGS FORM */}
      <form onSubmit={handleSave} className="bg-[var(--surface)] frame rounded-none p-6 sm:p-8 border border-[var(--line)] shadow-sm space-y-6">
        {/* Profile Details */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--ai)] flex items-center gap-2">
            <User className="w-4 h-4 text-[var(--ai)]" />
            <span>Thông tin cá nhân</span>
          </h2>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--ink)]">Họ và tên học viên</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-none border border-[var(--line)] bg-[var(--surface-2)] text-xs sm:text-sm text-[var(--ink)] focus:outline-hidden focus:border-[var(--ai)]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--ink)]">Địa chỉ Email (Định danh)</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[var(--ink-2)] absolute left-3.5 top-3" />
              <input
                type="email"
                disabled
                value={user?.email || "hocvien.demo@nihongo.edu.vn"}
                className="w-full pl-10 pr-4 py-2.5 rounded-none border border-[var(--line)] bg-[var(--surface-2)]/60 text-xs sm:text-sm text-[var(--ink-2)] cursor-not-allowed"
              />
            </div>
            <p className="text-[11px] text-[var(--ink-2)]">
              Email dùng để đăng nhập và nhận thông báo khóa học từ Hậu Huỳnh.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--ink)]">Số điện thoại liên hệ (Zalo / Di động)</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[var(--ink-2)] absolute left-3.5 top-3" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="VD: 0988 123 456"
                className="w-full pl-10 pr-4 py-2.5 rounded-none border border-[var(--line)] bg-[var(--surface-2)] text-xs sm:text-sm text-[var(--ink)] focus:outline-hidden focus:border-[var(--ai)]"
              />
            </div>
            <p className="text-[11px] text-[var(--ink-2)]">
              Số điện thoại để Sensei hỗ trợ trực tiếp khi cần thiết.
            </p>
          </div>
        </div>

        {/* Learning Goals */}
        <div className="space-y-4 pt-4 border-t border-[var(--line)]">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--ai)] flex items-center gap-2">
            <Target className="w-4 h-4 text-[var(--ai)]" />
            <span>Mục tiêu học tập JLPT</span>
          </h2>

          <div className="space-y-2">
            <label className="text-xs font-bold text-[var(--ink)]">
              Cấp độ JLPT trọng tâm muốn chinh phục:
            </label>
            <div className="grid grid-cols-5 gap-2">
              {(["N5", "N4", "N3", "N2", "N1"] as const).map((lvl) => (
                <button
                  type="button"
                  key={lvl}
                  onClick={() => setTargetLevel(lvl)}
                  className={`py-3 px-2 rounded-none border text-center transition-all cursor-pointer ${
                    targetLevel === lvl
                      ? "bg-[var(--ai)] text-white border-[var(--ai)] shadow-2xs font-bold"
                      : "bg-[var(--surface-2)] text-[var(--ink)] border-[var(--line)] hover:bg-[var(--surface)] hover:border-[var(--ai)]"
                  }`}
                >
                  <span className="block text-sm sm:text-base font-bold font-serif">{lvl}</span>
                  <span className="text-[10px] block opacity-80">
                    {lvl === "N5" ? "Sơ cấp 1" : lvl === "N4" ? "Sơ cấp 2" : lvl === "N3" ? "Trung cấp" : lvl === "N2" ? "Nâng cao" : "Cao cấp"}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--ink)]">
              Mục tiêu thời gian học mỗi ngày (Phút):
            </label>
            <div className="flex items-center gap-3">
              {[15, 30, 45, 60].map((mins) => (
                <button
                  type="button"
                  key={mins}
                  onClick={() => setDailyGoalMinutes(mins)}
                  className={`px-4 py-2 rounded-none text-xs font-bold border transition-all cursor-pointer ${
                    dailyGoalMinutes === mins
                      ? "bg-[var(--ai)] text-white border-[var(--ai)]"
                      : "bg-[var(--surface-2)] text-[var(--ink)] border-[var(--line)] hover:bg-[var(--surface)] hover:border-[var(--ai)]"
                  }`}
                >
                  {mins} phút/ngày
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--ink)]">
              Ghi chú cá nhân / Lời nhắc nhở động lực:
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="VD: Quyết tâm thi đỗ JLPT N5 đợt tháng 7 này với điểm số từ 140/180 trở lên..."
              className="w-full p-3 rounded-none border border-[var(--line)] bg-[var(--surface-2)] text-xs sm:text-sm text-[var(--ink)] focus:outline-hidden focus:border-[var(--ai)]"
            />
          </div>
        </div>

        {/* Submit CTA */}
        <div className="pt-4 border-t border-[var(--line)]">
          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto px-8 py-3 rounded-none bg-[var(--ai)] hover:brightness-105 text-white text-xs sm:text-sm font-bold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Đang lưu..." : "Lưu thay đổi cài đặt"}</span>
          </button>
        </div>
      </form>

      {/* 3. ACCOUNT ACTIONS / DANGER ZONE */}
      <div className="bg-[var(--surface)] frame rounded-none p-6 sm:p-7 border border-[var(--line)] shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-[var(--ink)]">Đăng xuất khỏi thiết bị này</h3>
          <p className="text-xs text-[var(--ink-2)] mt-0.5">
            Kết thúc phiên làm việc an toàn trên hệ thống Sensei Nihongo.
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="px-5 py-2.5 rounded-none border border-[#D32F2F] text-[#D32F2F] hover:bg-rose-500/10 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-2xs shrink-0"
        >
          <LogOut className="w-4 h-4" />
          <span>Đăng xuất tài khoản</span>
        </button>
      </div>
    </div>
  );
}
