"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { fetchApi } from "@/lib/api";

export interface StudentProfileData {
  id?: string;
  targetLevel: "N5" | "N4" | "N3" | "N2" | "N1";
  currentLevel?: string;
  dailyGoalMinutes: number;
  notes?: string;
}

export interface UserData {
  id: string;
  email: string;
  fullName: string;
  role: "TEACHER" | "ADMIN" | "STUDENT" | "DEMO";
  phone?: string;
  avatarUrl?: string;
  createdAt: string;
  isApproved?: boolean;
  isDemo?: boolean;
  profile?: StudentProfileData;
}

interface AuthContextType {
  user: UserData | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string; role?: string }>;
  register: (data: {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
    targetLevel?: "N5" | "N4" | "N3" | "N2" | "N1";
  }) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<StudentProfileData> & { fullName?: string }) => Promise<void>;
  startDemoSession: () => Promise<{ success: boolean; message?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserData | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Helper to clear all authentication state & storage
  const clearSession = () => {
    setToken(null);
    setUser(null);
    if (typeof window !== "undefined") {
      localStorage.removeItem("nihongo_session_token");
      localStorage.removeItem("nihongo_demo_role");
      localStorage.removeItem("sensei_user_name");
      window.dispatchEvent(new CustomEvent("SENSEI_AUTH_CHANGE"));
    }
  };

  // Check existing session on mount
  useEffect(() => {
    async function initAuth() {
      try {
        const storedToken = typeof window !== "undefined" ? localStorage.getItem("nihongo_session_token") : null;
        if (storedToken) {
          setToken(storedToken);
          // Verify token against backend /api/auth/me
          try {
            const me = await fetchApi<UserData>("/auth/me");
            if (me && me.id) {
              setUser(me);
              if (typeof window !== "undefined") {
                localStorage.setItem("sensei_user_name", me.fullName || "");
                window.dispatchEvent(new CustomEvent("SENSEI_AUTH_CHANGE"));
              }
              return;
            } else {
              clearSession();
            }
          } catch (e) {
            // Token expired, invalid signature, or user deactivated
            clearSession();
          }
        } else {
          clearSession();
        }
      } catch (err) {
        clearSession();
      } finally {
        setIsLoading(false);
      }
    }

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    // Clear any pre-existing session to prevent token/user desynchronization
    clearSession();

    try {
      const res = await fetchApi<{ token: string; user: UserData; message: string }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });

      if (res && res.token && res.user) {
        setToken(res.token);
        setUser(res.user);
        if (typeof window !== "undefined") {
          localStorage.setItem("nihongo_session_token", res.token);
          localStorage.setItem("sensei_user_name", res.user.fullName || "");
          window.dispatchEvent(new CustomEvent("SENSEI_AUTH_CHANGE"));
        }
        return { success: true, message: res.message || "Đăng nhập thành công", role: res.user.role };
      } else {
        clearSession();
        return { success: false, message: "Phản hồi xác thực không hợp lệ từ máy chủ." };
      }
    } catch (error: any) {
      clearSession();
      const message = error?.message || "Email hoặc mật khẩu không chính xác.";
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
    targetLevel?: "N5" | "N4" | "N3" | "N2" | "N1";
  }) => {
    setIsLoading(true);
    clearSession();

    try {
      const res = await fetchApi<{ token: string; user: UserData; message: string }>("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          ...data,
          email: data.email.trim().toLowerCase(),
        }),
      });

      if (res && res.token && res.user) {
        setToken(res.token);
        setUser(res.user);
        if (typeof window !== "undefined") {
          localStorage.setItem("nihongo_session_token", res.token);
        }
        return { success: true, message: res.message || "Đăng ký thành công" };
      } else {
        clearSession();
        return { success: false, message: "Đăng ký không thành công. Phản hồi không hợp lệ." };
      }
    } catch (error: any) {
      clearSession();
      const message = error?.message || "Đăng ký không thành công. Vui lòng kiểm tra lại thông tin.";
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await fetchApi("/auth/logout", { method: "POST" });
    } catch (e) {
      // Backend logout endpoint notification failed, proceed with local cleanup
    } finally {
      clearSession();
    }
  };

  const updateProfile = async (data: Partial<StudentProfileData> & { fullName?: string }) => {
    try {
      await fetchApi("/student/profile", {
        method: "PUT",
        body: JSON.stringify(data),
      });

      setUser((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          fullName: data.fullName || prev.fullName,
          profile: {
            targetLevel: data.targetLevel || prev.profile?.targetLevel || "N5",
            currentLevel: data.targetLevel ? `${data.targetLevel} Sơ cấp` : prev.profile?.currentLevel,
            dailyGoalMinutes: data.dailyGoalMinutes || prev.profile?.dailyGoalMinutes || 30,
            notes: data.notes || prev.profile?.notes,
          },
        };
      });
    } catch (e: any) {
      throw new Error(e?.message || "Không thể cập nhật hồ sơ cá nhân.");
    }
  };

  const startDemoSession = async () => {
    setIsLoading(true);
    clearSession();
    try {
      const res = await fetchApi<{ success: boolean; token: string; user: UserData; message: string }>("/auth/demo-session", {
        method: "POST",
      });
      if (res && res.token && res.user) {
        setToken(res.token);
        setUser({ ...res.user, isDemo: true });
        if (typeof window !== "undefined") {
          localStorage.setItem("nihongo_session_token", res.token);
        }
        return { success: true, message: res.message || "Bắt đầu phiên học thử Demo thành công!" };
      }
      return { success: false, message: "Không thể khởi tạo phiên học thử Demo." };
    } catch (err: any) {
      return { success: false, message: err?.message || "Lỗi khi bắt đầu phiên học thử Demo." };
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        updateProfile,
        startDemoSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
