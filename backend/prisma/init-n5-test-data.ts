/**
 * ============================================================================
 * Sensei Nihongo - Dedicated Minimal JLPT N5 Test Data Initializer
 * File: backend/prisma/init-n5-test-data.ts
 *
 * TASK: DB-02.20
 *
 * SAFETY & COMPLIANCE RULES:
 * 1. STRICT TARGET VERIFICATION:
 *    - Asserts DATABASE_URL and DIRECT_URL target ONLY 'tiengnhat_dev' on localhost:5433.
 *    - Explicitly blocks and aborts if either points to primary DB 'tiengnhat'.
 *    - Executes runtime database identity check ('SELECT current_database(), inet_server_port()').
 * 2. MASTER TEACHER ASSOCIATION:
 *    - Queries existing Master Teacher in tiengnhat_dev (role: TEACHER).
 *    - Aborts if no teacher or multiple teachers exist.
 * 3. STRICT MINIMAL SCOPE:
 *    - Exactly 1 JLPTLevel (code: N5).
 *    - Exactly 1 Course (id: c0000000-0000-4000-8000-000000000005, matching frontend mockData).
 *    - Exactly 1 Lesson (orderIndex: 1).
 *    - Exactly 1 Video (linked to lesson, non-playable test URL).
 *    - Zero Students, zero Enrollments, zero Notifications, zero payments.
 * 4. IDEMPOTENT PRISMA TRANSACTION:
 *    - Uses an atomic transaction.
 *    - Safe to run multiple times without duplicating records.
 * ============================================================================
 */

import { PrismaClient, Role, JLPTCode } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

// Target constants
const EXPECTED_DB = 'tiengnhat_dev';
const EXPECTED_PORT = 5433;
const FORBIDDEN_DB = 'tiengnhat';

// Test Data Definitions
export const TEST_DATA_DEFINITIONS = {
  level: {
    code: JLPTCode.N5,
    title: 'JLPT N5 — Khởi Đầu Vững Chắc (TEST DATA)',
    tagline: 'Khóa học nền tảng N5 phục vụ kiểm thử hệ thống E2E',
    description: 'Dữ liệu kiểm thử JLPT N5 được khởi tạo an toàn cho môi trường Development.',
    duration: '2 - 3 Tháng',
    orderIndex: 1,
    requiredVocab: 800,
    requiredKanji: 120,
    requiredGrammar: 60,
  },
  course: {
    id: 'c0000000-0000-4000-8000-000000000005',
    slug: 'khoa-hoc-tieng-nhat-n5-nhap-mon-toan-dien',
    title: 'Khóa Học Tiếng Nhật N5: Nhập Môn Toàn Diện (TEST DATA)',
    subtitle: 'Xây dựng gốc rễ vững chắc từ bảng chữ cái, phát âm chuẩn đến 25 bài sơ cấp',
    description: 'Khóa học thiết kế tỉ mỉ bởi Thầy Hậu Huỳnh phục vụ kiểm thử E2E Onboarding & Enrollment Flow.',
    price: 1890000,
    originalPrice: 2800000,
    badge: 'Khóa Học Tiêu Biểu',
    isPublished: true,
    orderIndex: 1,
  },
  lesson: {
    id: 'l0000000-0000-4000-8000-000000000001',
    title: 'Bài 01: Đại từ nhân xưng, Câu khẳng định & Chào hỏi cơ bản (TEST DATA)',
    summary: 'Bài học kiểm thử: Cấu trúc câu A は B です, trợ từ は, の, も và các mẫu chào hỏi.',
    orderIndex: 1,
    estimatedMinutes: 45,
    isFreePreview: true,
  },
  video: {
    id: 'v0000000-0000-4000-8000-000000000001',
    title: 'Video Bài 01: Giới thiệu bản thân & Chào hỏi tự nhiên (TEST DATA)',
    videoUrl: 'https://test-data.senseinihongo.edu.vn/videos/n5-lesson-01-test.mp4',
    durationSeconds: 155,
  },
};

/**
 * Loads .env variables if not already present in process.env
 */
function loadEnvIfPresent(): void {
  const envPath = path.resolve(__dirname, '../.env');
  if (typeof (process as any).loadEnvFile === 'function') {
    try {
      (process as any).loadEnvFile(envPath);
      return;
    } catch {
      // Fall through to manual parser
    }
  }

  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    const lines = content.split('\n');
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eqIdx = line.indexOf('=');
      if (eqIdx === -1) continue;
      const key = line.slice(0, eqIdx).trim();
      let val = line.slice(eqIdx + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

/**
 * Extracts database name from connection URL safely
 */
function extractDatabaseName(urlStr: string | undefined): string {
  if (!urlStr) return '';
  try {
    const parsed = new URL(urlStr);
    return parsed.pathname.replace(/^\//, '').split('?')[0].trim();
  } catch {
    const match = urlStr.match(/\/([^/?#]+)(\?.*)?$/);
    return match ? match[1].trim() : '';
  }
}

/**
 * Extracts port from connection URL safely
 */
function extractPort(urlStr: string | undefined): number {
  if (!urlStr) return 0;
  try {
    const parsed = new URL(urlStr);
    return parseInt(parsed.port, 10) || 5432;
  } catch {
    const match = urlStr.match(/:(\d+)\//);
    return match ? parseInt(match[1], 10) : 0;
  }
}

/**
 * Validates connection strings against strict safety rules
 */
function assertSafeDatabaseTargets(): void {
  const dbUrl = process.env.DATABASE_URL;
  const directUrl = process.env.DIRECT_URL;

  if (!dbUrl) {
    throw new Error('FATAL SAFETY ERROR: DATABASE_URL is not set in environment or .env!');
  }

  const dbNameFromDbUrl = extractDatabaseName(dbUrl);
  const portFromDbUrl = extractPort(dbUrl);

  if (dbNameFromDbUrl === FORBIDDEN_DB) {
    throw new Error(
      `FATAL SECURITY VIOLATION: DATABASE_URL targets primary database '${FORBIDDEN_DB}'! Execution strictly blocked.`
    );
  }
  if (dbNameFromDbUrl !== EXPECTED_DB) {
    throw new Error(
      `FATAL SAFETY ERROR: DATABASE_URL must target '${EXPECTED_DB}', but found '${dbNameFromDbUrl}'!`
    );
  }
  if (portFromDbUrl !== EXPECTED_PORT) {
    throw new Error(
      `FATAL SAFETY ERROR: DATABASE_URL must connect on port ${EXPECTED_PORT}, but found ${portFromDbUrl}!`
    );
  }

  if (directUrl) {
    const dbNameFromDirectUrl = extractDatabaseName(directUrl);
    const portFromDirectUrl = extractPort(directUrl);

    if (dbNameFromDirectUrl === FORBIDDEN_DB) {
      throw new Error(
        `FATAL SECURITY VIOLATION: DIRECT_URL targets primary database '${FORBIDDEN_DB}'! Execution strictly blocked.`
      );
    }
    if (dbNameFromDirectUrl !== EXPECTED_DB) {
      throw new Error(
        `FATAL SAFETY ERROR: DIRECT_URL must target '${EXPECTED_DB}', but found '${dbNameFromDirectUrl}'!`
      );
    }
    if (portFromDirectUrl !== EXPECTED_PORT) {
      throw new Error(
        `FATAL SAFETY ERROR: DIRECT_URL must connect on port ${EXPECTED_PORT}, but found ${portFromDirectUrl}!`
      );
    }
  }
}

/**
 * Main execution function
 */
export async function initializeN5TestData(): Promise<{
  levelId: string;
  courseId: string;
  lessonId: string;
  videoId: string;
  teacherId: string;
  isIdempotent: boolean;
}> {
  loadEnvIfPresent();
  assertSafeDatabaseTargets();

  const prisma = new PrismaClient();

  try {
    // 1. Runtime Database Identity Verification
    console.log('[SAFETY CHECK] Verifying runtime PostgreSQL connection...');
    const identityResult = await prisma.$queryRawUnsafe<
      Array<{
        current_db: string;
        current_usr: string;
        server_port: string;
        server_ver: string;
      }>
    >(`
      SELECT 
        current_database()::text as current_db,
        current_user::text as current_usr,
        inet_server_port()::text as server_port,
        version()::text as server_ver
    `);

    if (!identityResult || identityResult.length === 0) {
      throw new Error('FATAL: Unable to retrieve database identity from PostgreSQL!');
    }

    const { current_db, current_usr, server_port, server_ver } = identityResult[0];

    console.log(`[VERIFIED TARGET] Database: ${current_db}`);
    console.log(`[VERIFIED TARGET] User:     ${current_usr}`);
    console.log(`[VERIFIED TARGET] Port:     ${server_port}`);
    console.log(`[VERIFIED TARGET] Version:  ${server_ver.split(',')[0]}`);

    if (current_db === FORBIDDEN_DB) {
      throw new Error(
        `FATAL SECURITY VIOLATION: Connected to primary database '${FORBIDDEN_DB}'! Aborting immediately.`
      );
    }
    if (current_db !== EXPECTED_DB) {
      throw new Error(
        `FATAL SAFETY ERROR: Expected database '${EXPECTED_DB}', but connected to '${current_db}'! Aborting.`
      );
    }
    if (parseInt(server_port, 10) !== EXPECTED_PORT) {
      throw new Error(
        `FATAL SAFETY ERROR: Expected port ${EXPECTED_PORT}, but connected on ${server_port}! Aborting.`
      );
    }

    // 2. Query and verify existing Master Teacher
    console.log('[SAFETY CHECK] Locating Master Teacher account...');
    const teachers = await prisma.user.findMany({
      where: { role: Role.TEACHER },
      select: { id: true, email: true, fullName: true, role: true, isActive: true },
    });

    if (teachers.length === 0) {
      throw new Error(
        'FATAL PRECONDITION FAILED: No Master Teacher found in database! Run init-teacher.ts first.'
      );
    }
    if (teachers.length > 1) {
      throw new Error(
        `FATAL SAFETY VIOLATION: Multiple teacher records found (${teachers.length})! Expected exactly 1.`
      );
    }

    const teacher = teachers[0];
    if (!teacher.isActive) {
      throw new Error(`FATAL: Master Teacher account '${teacher.email}' is inactive!`);
    }

    console.log(`[VERIFIED TEACHER] Found Teacher: ${teacher.fullName} (${teacher.email})`);
    console.log(`[VERIFIED TEACHER] Teacher ID:    ${teacher.id}`);

    // 3. Pre-transaction check: Check if Course N5 already exists
    const existingCourse = await prisma.course.findFirst({
      where: {
        OR: [
          { id: TEST_DATA_DEFINITIONS.course.id },
          { slug: TEST_DATA_DEFINITIONS.course.slug },
        ],
      },
    });

    const isAlreadySeeded = !!existingCourse;
    if (isAlreadySeeded) {
      console.log('[IDEMPOTENCY] Course N5 already exists. Running in idempotent update mode.');
    }

    // 4. Atomic Transaction Execution
    console.log('[TRANSACTION] Starting atomic test data initialization...');
    const result = await prisma.$transaction(async (tx) => {
      // 4.1 Upsert JLPT Level N5
      const level = await tx.jLPTLevel.upsert({
        where: { code: TEST_DATA_DEFINITIONS.level.code },
        update: {
          title: TEST_DATA_DEFINITIONS.level.title,
          tagline: TEST_DATA_DEFINITIONS.level.tagline,
          description: TEST_DATA_DEFINITIONS.level.description,
          duration: TEST_DATA_DEFINITIONS.level.duration,
          orderIndex: TEST_DATA_DEFINITIONS.level.orderIndex,
        },
        create: {
          code: TEST_DATA_DEFINITIONS.level.code,
          title: TEST_DATA_DEFINITIONS.level.title,
          tagline: TEST_DATA_DEFINITIONS.level.tagline,
          description: TEST_DATA_DEFINITIONS.level.description,
          duration: TEST_DATA_DEFINITIONS.level.duration,
          orderIndex: TEST_DATA_DEFINITIONS.level.orderIndex,
          requiredVocab: TEST_DATA_DEFINITIONS.level.requiredVocab,
          requiredKanji: TEST_DATA_DEFINITIONS.level.requiredKanji,
          requiredGrammar: TEST_DATA_DEFINITIONS.level.requiredGrammar,
        },
      });
      console.log(`[TRANSACTION] JLPTLevel N5 verified/created. ID: ${level.id}`);

      // 4.2 Upsert Course N5
      const course = await tx.course.upsert({
        where: { slug: TEST_DATA_DEFINITIONS.course.slug },
        update: {
          title: TEST_DATA_DEFINITIONS.course.title,
          subtitle: TEST_DATA_DEFINITIONS.course.subtitle,
          description: TEST_DATA_DEFINITIONS.course.description,
          price: TEST_DATA_DEFINITIONS.course.price,
          originalPrice: TEST_DATA_DEFINITIONS.course.originalPrice,
          badge: TEST_DATA_DEFINITIONS.course.badge,
          isPublished: TEST_DATA_DEFINITIONS.course.isPublished,
          orderIndex: TEST_DATA_DEFINITIONS.course.orderIndex,
          teacherId: teacher.id,
          levelId: level.id,
        },
        create: {
          id: TEST_DATA_DEFINITIONS.course.id,
          slug: TEST_DATA_DEFINITIONS.course.slug,
          title: TEST_DATA_DEFINITIONS.course.title,
          subtitle: TEST_DATA_DEFINITIONS.course.subtitle,
          description: TEST_DATA_DEFINITIONS.course.description,
          price: TEST_DATA_DEFINITIONS.course.price,
          originalPrice: TEST_DATA_DEFINITIONS.course.originalPrice,
          badge: TEST_DATA_DEFINITIONS.course.badge,
          isPublished: TEST_DATA_DEFINITIONS.course.isPublished,
          orderIndex: TEST_DATA_DEFINITIONS.course.orderIndex,
          teacherId: teacher.id,
          levelId: level.id,
        },
      });
      console.log(`[TRANSACTION] Course N5 verified/created. ID: ${course.id}`);

      // 4.3 Find or create Lesson 1
      let lesson = await tx.lesson.findFirst({
        where: {
          courseId: course.id,
          orderIndex: TEST_DATA_DEFINITIONS.lesson.orderIndex,
        },
      });

      if (!lesson) {
        lesson = await tx.lesson.create({
          data: {
            id: TEST_DATA_DEFINITIONS.lesson.id,
            courseId: course.id,
            title: TEST_DATA_DEFINITIONS.lesson.title,
            summary: TEST_DATA_DEFINITIONS.lesson.summary,
            orderIndex: TEST_DATA_DEFINITIONS.lesson.orderIndex,
            estimatedMinutes: TEST_DATA_DEFINITIONS.lesson.estimatedMinutes,
            isFreePreview: TEST_DATA_DEFINITIONS.lesson.isFreePreview,
          },
        });
        console.log(`[TRANSACTION] Lesson 1 created. ID: ${lesson.id}`);
      } else {
        lesson = await tx.lesson.update({
          where: { id: lesson.id },
          data: {
            title: TEST_DATA_DEFINITIONS.lesson.title,
            summary: TEST_DATA_DEFINITIONS.lesson.summary,
            isFreePreview: TEST_DATA_DEFINITIONS.lesson.isFreePreview,
          },
        });
        console.log(`[TRANSACTION] Lesson 1 verified/updated. ID: ${lesson.id}`);
      }

      // 4.4 Find or create Video for Lesson 1
      let video = await tx.video.findFirst({
        where: { lessonId: lesson.id },
      });

      if (!video) {
        video = await tx.video.create({
          data: {
            id: TEST_DATA_DEFINITIONS.video.id,
            lessonId: lesson.id,
            title: TEST_DATA_DEFINITIONS.video.title,
            videoUrl: TEST_DATA_DEFINITIONS.video.videoUrl,
            durationSeconds: TEST_DATA_DEFINITIONS.video.durationSeconds,
          },
        });
        console.log(`[TRANSACTION] Video for Lesson 1 created. ID: ${video.id}`);
      } else {
        video = await tx.video.update({
          where: { id: video.id },
          data: {
            title: TEST_DATA_DEFINITIONS.video.title,
            videoUrl: TEST_DATA_DEFINITIONS.video.videoUrl,
            durationSeconds: TEST_DATA_DEFINITIONS.video.durationSeconds,
          },
        });
        console.log(`[TRANSACTION] Video for Lesson 1 verified/updated. ID: ${video.id}`);
      }

      return {
        levelId: level.id,
        courseId: course.id,
        lessonId: lesson.id,
        videoId: video.id,
        teacherId: teacher.id,
        isIdempotent: isAlreadySeeded,
      };
    });

    console.log('[TRANSACTION SUCCESS] Minimal JLPT N5 test data transaction committed successfully.');
    return result;
  } finally {
    await prisma.$disconnect();
  }
}

// Direct execution CLI entrypoint
if (require.main === module) {
  initializeN5TestData()
    .then((res) => {
      console.log('\n============================================================');
      console.log('INIT-N5-TEST-DATA SUMMARY:');
      console.log(`- Level ID:    ${res.levelId} (N5)`);
      console.log(`- Course ID:   ${res.courseId} (Match Frontend Mock ID)`);
      console.log(`- Lesson ID:   ${res.lessonId}`);
      console.log(`- Video ID:    ${res.videoId}`);
      console.log(`- Teacher ID:  ${res.teacherId}`);
      console.log(`- Idempotent:  ${res.isIdempotent ? 'UPDATED (Existed)' : 'CREATED (Fresh)'}`);
      console.log('============================================================\n');
      process.exit(0);
    })
    .catch((err) => {
      console.error('\n[FATAL ERROR IN INITIALIZATION]:', err.message);
      process.exit(1);
    });
}
