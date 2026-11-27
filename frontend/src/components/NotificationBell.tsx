"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  CheckCircle2,
  AlertCircle,
  UserPlus,
  Info,
  Check,
  ExternalLink,
  Clock,
  Sparkles,
} from "lucide-react";
import { fetchApi } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "ENROLLMENT_REQUEST" | "ENROLLMENT_APPROVED" | "ENROLLMENT_REJECTED" | "SYSTEM";
  link?: string | null;
  isRead: boolean;
  createdAt: string;
}

export function NotificationBell() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fetch unread count
  const loadUnreadCount = async () => {
    if (!isAuthenticated) return;
    try {
      const res = await fetchApi<any>("/notifications/unread-count");
      if (res && res.data && typeof res.data.unreadCount === "number") {
        setUnreadCount(res.data.unreadCount);
      }
    } catch {
      // Silently ignore if disconnected
    }
  };

  // Fetch list of notifications
  const loadNotifications = async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const res = await fetchApi<any>("/notifications?limit=10");
      if (res && res.data && Array.isArray(res.data)) {
        setNotifications(res.data);
        if (typeof res.unreadCount === "number") {
          setUnreadCount(res.unreadCount);
        }
      }
    } catch {
      // Fallback empty list
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch and interval poll
  useEffect(() => {
    if (isAuthenticated) {
      loadUnreadCount();
      const interval = setInterval(loadUnreadCount, 45000); // 45s poll
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  // Load list whenever dropdown opens
  useEffect(() => {
    if (isOpen && isAuthenticated) {
      loadNotifications();
    }
  }, [isOpen, isAuthenticated]);

  // Click outside listener
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // If not authenticated, still allow guest to see public platform announcements
  const isGuest = !isAuthenticated;
  const displayUnreadCount = isGuest ? 1 : unreadCount;

  // Mark single notification as read
  const handleMarkAsRead = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      await fetchApi(`/notifications/${id}/read`, { method: "PUT" });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch {
      // Ignore
    }
  };

  // Mark all as read
  const handleMarkAllAsRead = async () => {
    try {
      await fetchApi("/notifications/read-all", { method: "PUT" });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      // Ignore
    }
  };

  // Click on a notification item
  const handleItemClick = async (notif: NotificationItem) => {
    if (!notif.isRead) {
      await handleMarkAsRead(notif.id);
    }
    setIsOpen(false);
    if (notif.link) {
      router.push(notif.link);
    }
  };

  // Format time relative
  const formatTime = (isoString: string) => {
    try {
      const diffMs = Date.now() - new Date(isoString).getTime();
      const diffMins = Math.floor(diffMs / 60000);
      if (diffMins < 1) return "Vừa xong";
      if (diffMins < 60) return `${diffMins} phút trước`;
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours} giờ trước`;
      const diffDays = Math.floor(diffHours / 24);
      return `${diffDays} ngày trước`;
    } catch {
      return "";
    }
  };

  // Render icon based on notification type
  const renderIcon = (type: NotificationItem["type"]) => {
    switch (type) {
      case "ENROLLMENT_REQUEST":
        return <UserPlus className="w-4 h-4 text-[#B99B62]" />;
      case "ENROLLMENT_APPROVED":
        return <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" />;
      case "ENROLLMENT_REJECTED":
        return <AlertCircle className="w-4 h-4 text-[#D32F2F]" />;
      default:
        return <Info className="w-4 h-4 text-[#725B30]" />;
    }
  };

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      {/* Bell Trigger Button matching Image 1 */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="relative w-9 h-9 rounded-xl border border-[rgba(113,132,119,0.22)] dark:border-white/10 bg-black/5 dark:bg-white/5 text-[#343B42] dark:text-[#dfe7e0] hover:bg-black/10 dark:hover:bg-white/10 transition-all cursor-pointer flex items-center justify-center shadow-xs"
        aria-label="Xem thông báo"
        title="Thông báo hệ thống"
      >
        <Bell className="w-4 h-4 text-[#343B42] dark:text-[#dfe7e0]" />
        {displayUnreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 bg-[#e0231c] text-white text-[9px] font-black rounded-full flex items-center justify-center border border-white dark:border-[#05070a] shadow-xs">
            {displayUnreadCount > 99 ? "99+" : displayUnreadCount}
          </span>
        )}
      </button>

      {/* Notification Dropdown Panel */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 frame rounded-none shadow-xl z-50 overflow-hidden animate-in fade-in-50 slide-in-from-top-2">
          <span aria-hidden="true" className="accent-bar block" />
          {/* Header */}
          <div className="p-3.5 bg-[var(--surface-2)] border-b border-[var(--line)] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-[var(--ink)]">Thông báo</span>
              {displayUnreadCount > 0 && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--ai-wash)] text-[var(--ai)]">
                  {displayUnreadCount} mới
                </span>
              )}
            </div>
            {!isGuest && unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllAsRead}
                className="text-[11px] text-[var(--ai)] hover:text-[var(--ai-2)] font-semibold transition-colors cursor-pointer"
              >
                Đọc tất cả
              </button>
            )}
          </div>

          {/* List Content */}
          <div className="max-h-[380px] overflow-y-auto divide-y divide-[var(--line)]">
            {isGuest ? (
              <div className="p-4 space-y-3">
                <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] space-y-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[var(--ai)]" />
                    <span className="font-bold text-xs text-[var(--ink)]">Khai giảng lớp JLPT 2026</span>
                  </div>
                  <p className="text-xs text-[var(--ink-2)] leading-relaxed">
                    Chào mừng bạn đến với Sensei Nihongo! Các khóa học N5, N4, N3, N2 đang mở tuyển sinh cùng Thầy Hậu.
                  </p>
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setIsOpen(false);
                        router.push("/login");
                      }}
                      className="w-full py-2 px-3 rounded-lg bg-[var(--ai)] hover:bg-[var(--ai-2)] text-white text-xs font-bold transition-all text-center"
                    >
                      Đăng nhập để nhận thông báo bài học →
                    </button>
                  </div>
                </div>
              </div>
            ) : loading ? (
              <div className="p-6 text-center text-xs text-[var(--ink-2)] space-y-2">
                <div className="w-5 h-5 border-2 border-[var(--ai)] border-t-transparent rounded-full animate-spin mx-auto" />
                <p>Đang tải thông báo...</p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-[#F6F2E9] text-[#725B30] flex items-center justify-center mx-auto">
                  <Bell className="w-5 h-5 text-[#B99B62]" />
                </div>
                <p className="text-xs font-semibold text-[#34383D]">Chưa có thông báo nào</p>
                <p className="text-[11px] text-[#666C73]">
                  Các cập nhật về đơn đăng ký lớp học sẽ xuất hiện tại đây.
                </p>
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => handleItemClick(notif)}
                  className={`p-3.5 transition-colors cursor-pointer flex items-start gap-3 hover:bg-[#FCFAF6] ${
                    !notif.isRead ? "bg-[#FDFBF7]" : "bg-white"
                  }`}
                >
                  {/* Icon badge */}
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 border ${
                      !notif.isRead
                        ? "bg-white border-[#D8C7A8]"
                        : "bg-[#F6F2E9] border-transparent"
                    }`}
                  >
                    {renderIcon(notif.type)}
                  </div>

                  {/* Body */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h4
                        className={`text-xs leading-snug line-clamp-1 ${
                          !notif.isRead
                            ? "font-bold text-[#34383D]"
                            : "font-semibold text-[#666C73]"
                        }`}
                      >
                        {notif.title}
                      </h4>
                      {!notif.isRead && (
                        <span className="w-2 h-2 rounded-full bg-[var(--ai)] shrink-0 mt-1" />
                      )}
                    </div>
                    <p className="text-[11px] text-[#666C73] leading-relaxed line-clamp-2">
                      {notif.message}
                    </p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[10px] text-[#A0A4A8] flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatTime(notif.createdAt)}
                      </span>
                      {notif.link && (
                        <span className="text-[10px] text-[var(--ai)] font-semibold flex items-center gap-0.5">
                          Xem chi tiết
                          <ExternalLink className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
