/**
 * ============================================================================
 * Sensei Nihongo - Centralized Branding & Identity Configuration
 * File: frontend/src/config/branding.ts
 *
 * Provides a single source of truth for:
 * - Website branding, name, typography marks
 * - Teacher profile metadata & neutral fallback avatar
 * - Student fallback identity
 *
 * NOTE: As per project guidelines, no external placeholder or fake images are
 * invented. When an avatar image is null, UI renders an elegant Japanese-style
 * initials avatar in Warm Gold (#B99B62 / #725B30) tone.
 * ============================================================================
 */

export interface TeacherBranding {
  name: string;
  japaneseName: string;
  title: string;
  roleBadge: string;
  email: string;
  avatarUrl: string | null;
  initials: string;
  bioQuote: string;
}

export interface BrandConfig {
  brandName: string;
  brandShortName: string;
  logoKanji: string;
  tagline: string;
  subTagline: string;
  copyright: string;
  teacher: TeacherBranding;
  studentFallback: {
    title: string;
    initials: string;
  };
}

export const BRAND_CONFIG: BrandConfig = {
  brandName: "Sensei Nihongo",
  brandShortName: "Sensei",
  logoKanji: "先生",
  tagline: "Học Tiếng Nhật Chuyên Sâu Cùng Thầy Hậu Huỳnh",
  subTagline: "Nền tảng Luyện thi JLPT & Học tiếng Nhật Thực chiến",
  copyright: "© 2026 Sensei Nihongo. Bản quyền thuộc về Thầy Hậu Huỳnh.",
  teacher: {
    name: "Thầy Hậu Huỳnh (Sensei)",
    japaneseName: "ホウ先生 (Hau Sensei)",
    title: "Cử nhân Sư phạm Tiếng Nhật • Thạc sĩ Ngôn ngữ • JLPT N1",
    roleBadge: "Giáo viên Quản trị Hệ thống",
    email: "sensei.hau@nihongo.edu.vn",
    avatarUrl: null, // Neutral fallback: Render Warm Gold Initials until official image is supplied
    initials: "H",
    bioQuote:
      "Trực tiếp giảng dạy và đồng hành cùng học viên chinh phục JLPT N5 - N2 với phương pháp tư duy phản xạ tự nhiên.",
  },
  studentFallback: {
    title: "Học viên Sensei",
    initials: "HV",
  },
};

/**
 * Returns initials from a full name (e.g., "Nguyễn Văn Minh" -> "M", "Thầy Hậu Huỳnh" -> "H")
 */
export function getInitials(name?: string | null, fallback = "HV"): string {
  if (!name || !name.trim()) return fallback;
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  }
  // If Vietnamese teacher name with "Thầy" prefix:
  if (parts[0].toLowerCase() === "thầy" && parts.length > 1) {
    return parts[1].charAt(0).toUpperCase();
  }
  // Last word initial
  return parts[parts.length - 1].charAt(0).toUpperCase();
}
