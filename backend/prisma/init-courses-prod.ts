/**
 * ============================================================================
 * Sensei Nihongo - Dedicated Minimal Production Course Initializer
 * File: backend/prisma/init-courses-prod.ts
 *
 * SAFETY REQUIREMENTS & INTEGRITY CONSTRAINTS:
 * 1. DEFAULT DRY-RUN:
 *    - Default mode is always DRY-RUN (0 database writes).
 *    - LIVE mode requires ALL THREE conditions:
 *      a) CLI flag: --live
 *      b) CLI flag: --confirm-production-course-init
 *      c) Environment variable: ALLOW_PRODUCTION_COURSE_INIT=true
 * 2. PRIVACY & PII REDACTION:
 *    - NEVER prints teacher email, full name, phone, or credentials.
 *    - Only logs confirmation that an authorized TEACHER account was found.
 * 3. ATOMIC TRANSACTION:
 *    - All database writes are wrapped in a single Prisma transaction (prisma.$transaction).
 *    - Any failure rolls back all changes atomically.
 * 4. STRICT ZERO-OVERWRITE POLICY:
 *    - Reuses existing TEACHER account; NEVER creates, updates, or deletes Users.
 *    - Creates missing JLPTLevel records only (N5, N4, N3, N2).
 *    - Creates missing Course records only (N5, N4, N3, N2).
 *    - NEVER updates or overwrites teacherId, isPublished, price, or title of existing courses.
 *    - ZERO operations on enrollments, lessons, vocab, quiz, or learning progress.
 * ============================================================================
 */

import { PrismaClient, Role, JLPTCode } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Loads .env file if present in the environment (for local or staging runs)
 */
function loadEnvIfPresent(): void {
  const envPath = path.resolve(__dirname, '../.env');
  if (typeof (process as any).loadEnvFile === 'function') {
    try {
      (process as any).loadEnvFile(envPath);
      return;
    } catch {
      // Fall through to manual parser or system environment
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

loadEnvIfPresent();

const prisma = new PrismaClient();

// Definitions for JLPT Levels (N5, N4, N3, N2 only)
const LEVEL_DEFINITIONS = [
  {
    code: JLPTCode.N5,
    title: 'JLPT N5 — Khởi Đầu Vững Chắc',
    tagline: 'Nền móng phát âm chuẩn, bảng chữ cái và giao tiếp cơ bản thường ngày',
    description: 'Làm chủ trọn vẹn 2 bảng chữ cái, 120 Kanji căn bản và 25 bài sơ cấp.',
    duration: '2 - 3 Tháng',
    orderIndex: 1,
    requiredVocab: 800,
    requiredKanji: 120,
    requiredGrammar: 60,
  },
  {
    code: JLPTCode.N4,
    title: 'JLPT N4 — Nâng Tầm Giao Tiếp',
    tagline: 'Làm chủ các thể động từ biến hóa và câu ghép diễn đạt tự nhiên',
    description: 'Chinh phục 8 thể động từ phức hợp và giao tiếp phản xạ trôi chảy.',
    duration: '3 - 4 Tháng',
    orderIndex: 2,
    requiredVocab: 1200,
    requiredKanji: 200,
    requiredGrammar: 80,
  },
  {
    code: JLPTCode.N3,
    title: 'JLPT N3 — Bứt Phá Trung Cấp',
    tagline: 'Chiếc chìa khóa vàng mở ra cơ hội làm việc trong môi trường Nhật Bản',
    description: 'Chuyển hóa tư duy từ câu đơn sang diễn đạt logic đa tầng.',
    duration: '4 - 5 Tháng',
    orderIndex: 3,
    requiredVocab: 1800,
    requiredKanji: 350,
    requiredGrammar: 110,
  },
  {
    code: JLPTCode.N2,
    title: 'JLPT N2 — Đỉnh Cao Chuyên Nghiệp',
    tagline: 'Làm chủ tiếng Nhật học thuật, đàm phán thương mại và môi trường chuyên gia',
    description: 'Cấp độ tiêu chuẩn của các tập đoàn đa quốc gia và BrSE/Comtor.',
    duration: '5 - 6 Tháng',
    orderIndex: 4,
    requiredVocab: 2500,
    requiredKanji: 500,
    requiredGrammar: 130,
  },
];

// Definitions for Courses (Matching Frontend Slugs exactly)
const COURSE_DEFINITIONS = [
  {
    levelCode: JLPTCode.N5,
    slug: 'khoa-hoc-tieng-nhat-n5-nhap-mon-toan-dien',
    title: 'Khóa Học Tiếng Nhật N5: Nhập Môn Toàn Diện',
    subtitle: 'Xây dựng gốc rễ vững chắc từ phát âm, chữ viết đến 25 bài sơ cấp chuẩn mực',
    description: 'Khóa học thiết kế tỉ mỉ bởi Thầy Hậu Huỳnh với Flashcard SRS, Kanji câu chuyện và Dictation.',
    price: 1890000,
    originalPrice: 2800000,
    badge: 'Bán chạy nhất',
    orderIndex: 1,
  },
  {
    levelCode: JLPTCode.N4,
    slug: 'khoa-hoc-tieng-nhat-n4-tang-toc-giao-tiep',
    title: 'Khóa Học Tiếng Nhật N4: Tăng Tốc & Phản Xạ Giao Tiếp',
    subtitle: 'Chinh phục toàn bộ các thể động từ biến hóa và câu ghép tự nhiên',
    description: 'Làm chủ các thể bị động, sai khiến, cho nhận và 200 Kanji trung sơ cấp.',
    price: 2290000,
    originalPrice: 3200000,
    badge: 'Được yêu thích',
    orderIndex: 2,
  },
  {
    levelCode: JLPTCode.N3,
    slug: 'khoa-hoc-tieng-nhat-n3-chinh-phuc-trung-cap',
    title: 'Khóa Học Tiếng Nhật N3: Bứt Phá Trung Cấp',
    subtitle: 'Đọc hiểu mượt mà tài liệu công việc, làm chủ ngữ pháp sắc thái tương đồng',
    description: 'Làm quen với tốc độ đọc nhanh, cách phân biệt các mẫu câu dễ gây nhầm lẫn trong kỳ thi thật.',
    price: 2690000,
    originalPrice: 3800000,
    badge: 'Mục tiêu đi làm',
    orderIndex: 3,
  },
  {
    levelCode: JLPTCode.N2,
    slug: 'khoa-hoc-tieng-nhat-n2-cao-cap-thuong-mai',
    title: 'Khóa Học Tiếng Nhật N2: Tiếng Nhật Thương Mại & Học Thuật',
    subtitle: 'Chinh phục cánh cửa BrSE, Comtor và làm việc tại các tập đoàn công nghệ hàng đầu',
    description: 'Rèn luyện tư duy phân tích các bài văn nghị luận dài, kính ngữ chuyên sâu và kỹ năng nghe trong phòng họp.',
    price: 3290000,
    originalPrice: 4500000,
    badge: 'Chuyên gia',
    orderIndex: 4,
  },
];

async function main() {
  const isLiveRequested = process.argv.includes('--live');
  const hasConfirmFlag = process.argv.includes('--confirm-production-course-init');
  const hasEnvConfirmation = process.env.ALLOW_PRODUCTION_COURSE_INIT === 'true';

  let isLive = false;

  if (isLiveRequested) {
    if (!hasConfirmFlag || !hasEnvConfirmation) {
      console.error('❌ FATAL SECURITY GUARD: LIVE execution was requested with --live, but confirmation is incomplete:');
      if (!hasConfirmFlag) {
        console.error('   - Missing required CLI flag: --confirm-production-course-init');
      }
      if (!hasEnvConfirmation) {
        console.error('   - Missing required environment variable: ALLOW_PRODUCTION_COURSE_INIT=true');
      }
      console.error('Action aborted immediately. Zero database writes performed.');
      process.exit(1);
    }
    isLive = true;
  }

  console.log('================================================================');
  console.log('🚀 Sensei Nihongo — Production Course Initializer');
  console.log(`MODE: ${isLive ? '⚡ LIVE EXECUTION (Writing to Database)' : '🔍 DRY-RUN (Read-Only Simulation — No DB Writes)'}`);
  console.log('================================================================');

  // 1. Verify and Select Master Teacher (No PII logged)
  const teacher = await prisma.user.findFirst({
    where: { role: Role.TEACHER },
  });

  if (!teacher) {
    console.error('❌ FATAL ERROR: No user with role TEACHER found in the database!');
    console.error('Action aborted safely to prevent orphan course records.');
    process.exit(1);
  }

  console.log('✅ A valid TEACHER account was found in the database.');

  // 2. Identify missing JLPT Levels
  console.log('\n--- Checking JLPT Levels (N5, N4, N3, N2) ---');
  const levelIdMap = new Map<JLPTCode, string>();
  const levelsToCreate: typeof LEVEL_DEFINITIONS = [];
  let levelsSkipped = 0;

  for (const def of LEVEL_DEFINITIONS) {
    const existing = await prisma.jLPTLevel.findUnique({
      where: { code: def.code },
    });

    if (existing) {
      console.log(`ℹ️ JLPTLevel [${def.code}] already exists. Skipped (reusing existing level).`);
      levelIdMap.set(def.code, existing.id);
      levelsSkipped++;
    } else {
      console.log(`📌 JLPTLevel [${def.code}] is missing.`);
      levelsToCreate.push(def);
    }
  }

  // 3. Identify missing Courses
  console.log('\n--- Checking Courses (N5, N4, N3, N2) ---');
  const coursesToCreate: typeof COURSE_DEFINITIONS = [];
  let coursesSkipped = 0;

  for (const def of COURSE_DEFINITIONS) {
    const existing = await prisma.course.findUnique({
      where: { slug: def.slug },
    });

    if (existing) {
      console.log(`ℹ️ Course [${def.slug}] already exists.`);
      console.log(`   --> Skipped (Preserving existing record, teacher assignment, and publication status).`);
      coursesSkipped++;
    } else {
      console.log(`📌 Course [${def.slug}] is missing.`);
      coursesToCreate.push(def);
    }
  }

  // 4. Execute writes in an atomic transaction if in LIVE mode
  if (isLive) {
    console.log('\n--- Executing Atomic Database Transaction (LIVE) ---');
    await prisma.$transaction(async (tx) => {
      // 4.1. Create missing JLPTLevels
      for (const def of levelsToCreate) {
        const created = await tx.jLPTLevel.create({
          data: def,
        });
        console.log(`✅ [LIVE] Created JLPTLevel [${def.code}].`);
        levelIdMap.set(def.code, created.id);
      }

      // 4.2. Create missing Courses
      for (const def of coursesToCreate) {
        const levelId = levelIdMap.get(def.levelCode);
        if (!levelId) {
          throw new Error(`Transaction aborted: Level ID could not be resolved for level ${def.levelCode}`);
        }

        await tx.course.create({
          data: {
            levelId,
            teacherId: teacher.id,
            title: def.title,
            slug: def.slug,
            subtitle: def.subtitle,
            description: def.description,
            price: def.price,
            originalPrice: def.originalPrice,
            badge: def.badge,
            isPublished: true,
            orderIndex: def.orderIndex,
          },
        });
        console.log(`✅ [LIVE] Created Course [${def.slug}].`);
      }
    });
    console.log('✅ Transaction committed successfully.');
  } else {
    console.log('\n--- Simulating Creation (DRY-RUN) ---');
    for (const def of levelsToCreate) {
      console.log(`[DRY-RUN] Would create JLPTLevel [${def.code}]: "${def.title}"`);
    }
    for (const def of coursesToCreate) {
      console.log(`[DRY-RUN] Would create Course [${def.slug}]: "${def.title}" (Price: ${def.price.toLocaleString('vi-VN')} đ)`);
    }
    console.log('ℹ️ [DRY-RUN] No writes were performed.');
  }

  // 5. Final Summary
  console.log('\n================================================================');
  console.log('📊 EXECUTION SUMMARY');
  console.log(`Mode:            ${isLive ? 'LIVE (Committed)' : 'DRY-RUN (Simulated — 0 Writes)'}`);
  console.log(`TEACHER Account: Verified existing account`);
  console.log(`JLPT Levels:     ${levelsToCreate.length} created, ${levelsSkipped} already existed`);
  console.log(`Courses:         ${coursesToCreate.length} created, ${coursesSkipped} already existed`);
  console.log('Users Modified:  0 (Guaranteed zero writes on users)');
  console.log('Enrollments:     0 (Guaranteed zero writes on enrollments)');
  console.log('Lessons:         0 (Guaranteed zero writes on lessons)');
  console.log('================================================================');
  console.log('🎉 Course initialization process completed safely.');
}

main()
  .catch((e) => {
    console.error('❌ Execution error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
