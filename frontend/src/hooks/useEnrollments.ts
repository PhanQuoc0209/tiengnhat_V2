"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { fetchApi } from "@/lib/api";

export type EnrollmentStatusType = "PENDING" | "APPROVED" | "REJECTED" | "NOT_ENROLLED";

export interface UserEnrollmentItem {
  id: string;
  courseId: string;
  status: EnrollmentStatusType;
  appliedAt?: string;
  reviewedAt?: string;
  rejectionReason?: string | null;
  notes?: string | null;
  course: {
    id: string;
    title: string;
    slug: string;
    subtitle?: string;
    price?: number;
    badge?: string;
    level?: {
      id?: string;
      code: string;
      title?: string;
    };
  };
}

export function useEnrollments() {
  const { user, isAuthenticated } = useAuth();
  const [enrollments, setEnrollments] = useState<UserEnrollmentItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshIndex, setRefreshIndex] = useState(0);

  useEffect(() => {
    let isCancelled = false;

    async function loadData() {
      if (!isAuthenticated || user?.role !== "STUDENT" || user?.isDemo) {
        if (!isCancelled) {
          setEnrollments([]);
          setLoading(false);
        }
        return;
      }

      try {
        const res = await fetchApi<{ success: boolean; data: UserEnrollmentItem[] }>("/enrollments/my");
        if (!isCancelled) {
          if (res && res.success && Array.isArray(res.data)) {
            setEnrollments(res.data);
          } else {
            setEnrollments([]);
          }
        }
      } catch {
        if (!isCancelled) {
          setEnrollments([]);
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
  }, [isAuthenticated, user, refreshIndex]);

  const refreshEnrollments = useCallback(() => {
    setLoading(true);
    setRefreshIndex((prev) => prev + 1);
  }, []);

  const isLevelApproved = useCallback(
    (levelCode: string): boolean => {
      if (!user) return false;
      if (user.role === "TEACHER" || user.role === "ADMIN") return true;

      const normalized = levelCode.toUpperCase().trim();
      return enrollments.some(
        (e) =>
          e.status === "APPROVED" &&
          (e.course?.level?.code?.toUpperCase() === normalized ||
            e.course?.slug?.includes(normalized.toLowerCase())),
      );
    },
    [user, enrollments],
  );

  const getLevelStatus = useCallback(
    (levelCode: string): EnrollmentStatusType => {
      if (!user) return "NOT_ENROLLED";
      if (user.role === "TEACHER" || user.role === "ADMIN") return "APPROVED";

      const normalized = levelCode.toUpperCase().trim();
      const match = enrollments.find(
        (e) =>
          e.course?.level?.code?.toUpperCase() === normalized ||
          e.course?.slug?.includes(normalized.toLowerCase()),
      );

      return match ? match.status : "NOT_ENROLLED";
    },
    [user, enrollments],
  );

  const getCourseStatus = useCallback(
    (courseIdOrSlug: string): EnrollmentStatusType => {
      if (!user) return "NOT_ENROLLED";
      if (user.role === "TEACHER" || user.role === "ADMIN") return "APPROVED";

      const match = enrollments.find(
        (e) => e.courseId === courseIdOrSlug || e.course?.slug === courseIdOrSlug,
      );

      return match ? match.status : "NOT_ENROLLED";
    },
    [user, enrollments],
  );

  return {
    enrollments,
    loading,
    isDemo: !!user?.isDemo,
    isLevelApproved,
    getLevelStatus,
    getCourseStatus,
    refreshEnrollments,
  };
}
