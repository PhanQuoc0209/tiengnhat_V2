"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  PlayCircle,
  Sparkles,
  ArrowLeft,
  BookOpen,
  GraduationCap,
  Award,
  Video,
} from "lucide-react";
import { InteractiveVideoLearning } from "@/components/InteractiveVideoLearning";

function VideoPageContent() {
  const searchParams = useSearchParams();
  const lessonId = searchParams.get("lessonId") || undefined;

  return (
    <div className="space-y-6">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-xs text-[#666C73]">
        <Link href="/dashboard" className="hover:text-[#B99B62]">
          Bàn học
        </Link>
        <span>/</span>
        <span className="text-[#34383D] font-semibold">Video bài giảng tương tác</span>
      </div>

      {/* Main Interactive Video Learning Component */}
      <InteractiveVideoLearning initialLessonId={lessonId} />
    </div>
  );
}

export default function VideoDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-sm font-semibold text-[#666C73]">
          Đang tải phòng học video tương tác...
        </div>
      }
    >
      <VideoPageContent />
    </Suspense>
  );
}
