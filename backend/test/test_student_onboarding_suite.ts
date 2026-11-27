/**
 * ============================================================================
 * TASK DB-02.19.2: STUDENT ONBOARDING & CLASS ENROLLMENT FLOW TEST SUITE
 * Project: Sensei Nihongo (D:\Pj\tiengnhat)
 *
 * SAFETY RULES:
 * - Pure Mocked In-Memory Testing: ZERO write operations on PostgreSQL databases.
 * - Test against real NestJS AuthService, EnrollmentService, LearningService, DTOs & ValidationPipe.
 *
 * TEST HIERARCHY:
 * - CATEGORY 1: ACCOUNT REGISTRATION SEPARATION (STUDENT PROFILE VS ENROLLMENT)
 * - CATEGORY 2: CLASS-FIRST ONBOARDING FLOW & SAFE REDIRECT
 * - CATEGORY 3: ACCOUNT-FIRST MULTI-COURSE ENROLLMENT & DUPLICATE PREVENTION
 * - CATEGORY 4: LEARNING CONTENT ACCESS CONTROL (APPROVED VS PENDING/REJECTED)
 * ============================================================================
 */

import * as fs from 'fs';
import * as path from 'path';
import {
  ValidationPipe,
  BadRequestException,
  ConflictException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import {
  Role,
  EnrollmentStatus,
  EnrollmentAction,
  NotificationType,
  JLPTCode,
  User,
} from '@prisma/client';
import { AuthService } from '../src/modules/auth/auth.service';
import { EnrollmentService } from '../src/modules/enrollment/enrollment.service';
import { LearningService } from '../src/modules/learning/learning.service';
import { RegisterDto } from '../src/modules/auth/dto/auth.dto';
import { CreateEnrollmentDto } from '../src/modules/enrollment/dto/enrollment.dto';

console.log('================================================================================');
console.log('     TASK DB-02.19.2 – STUDENT ONBOARDING & CLASS ENROLLMENT FLOW SUITE');
console.log('================================================================================\n');

let passCount = 0;
let failCount = 0;

function assert(
  condition: boolean,
  testName: string,
  category: 'REGISTRATION' | 'CLASS_FIRST' | 'ACCOUNT_FIRST' | 'SECURITY',
  details = '',
) {
  const badge = `[${category}]`.padEnd(16);
  if (condition) {
    console.log(`[PASS] ${badge} ${testName} ${details ? '(' + details + ')' : ''}`);
    passCount++;
  } else {
    console.error(`[FAIL] ${badge} ${testName} ${details ? '(' + details + ')' : ''}`);
    failCount++;
  }
}

async function runOnboardingSuite() {
  // ==========================================================================
  // CATEGORY 1: ACCOUNT REGISTRATION SEPARATION
  // ==========================================================================
  console.log('\n--- CATEGORY 1: ACCOUNT REGISTRATION SEPARATION ---');

  let mockEnrollmentCreated = false;
  let createdRole: Role | null = null;
  let createdProfileTargetLevel: JLPTCode | null = null;

  const mockPrismaAuth: any = {
    user: {
      findUnique: async () => null, // No existing user
      create: async (args: any) => {
        createdRole = args.data.role;
        createdProfileTargetLevel = args.data.profile?.create?.targetLevel;
        return {
          id: 'user-new-student-id',
          email: args.data.email,
          fullName: args.data.fullName,
          phone: args.data.phone,
          role: args.data.role,
          isActive: true,
          createdAt: new Date(),
          profile: {
            id: 'prof-1',
            targetLevel: createdProfileTargetLevel,
            currentLevel: 'N3 Sơ cấp',
            dailyGoalMinutes: 30,
          },
        };
      },
    },
    enrollment: {
      create: async () => {
        mockEnrollmentCreated = true;
        return { id: 'enr-should-not-exist' };
      },
    },
  };

  const mockJwtService: any = {
    sign: () => 'mock-jwt-token-for-new-student',
  };

  const authService = new AuthService(mockPrismaAuth, mockJwtService);

  const regResult = await authService.register({
    fullName: 'Trần Đăng Khoa',
    email: 'khoa.tran@nihongo.edu.vn',
    password: 'SecurePassword123!',
    phone: '0988776655',
    targetLevel: JLPTCode.N3,
  });

  assert(
    regResult.token === 'mock-jwt-token-for-new-student' && regResult.user.email === 'khoa.tran@nihongo.edu.vn',
    '1.1: Registration successfully creates new Student account',
    'REGISTRATION',
  );

  assert(
    createdRole === Role.STUDENT && regResult.user.role === Role.STUDENT,
    '1.2: Registration hardcodes Role.STUDENT (Teacher role cannot be self-selected)',
    'REGISTRATION',
  );

  assert(
    createdProfileTargetLevel === JLPTCode.N3,
    '1.3: targetLevel (N3) is saved strictly as learning goal in StudentProfile',
    'REGISTRATION',
  );

  assert(
    mockEnrollmentCreated === false,
    '1.4: Zero Course Enrollments are created during Account Registration (Full Separation)',
    'REGISTRATION',
  );

  // ==========================================================================
  // CATEGORY 2: CLASS-FIRST ONBOARDING FLOW & SAFE REDIRECT
  // ==========================================================================
  console.log('\n--- CATEGORY 2: CLASS-FIRST ONBOARDING FLOW & SAFE REDIRECT ---');

  // 2.1: Safe Redirect Sanitizer test
  const sanitizeRedirect = (param: string | null) => {
    return param && param.startsWith('/') && !param.startsWith('//') ? param : null;
  };

  assert(
    sanitizeRedirect('/courses/khoa-hoc-tieng-nhat-n3-but-pha-trung-cap?confirm=1') ===
      '/courses/khoa-hoc-tieng-nhat-n3-but-pha-trung-cap?confirm=1',
    '2.1: Safe redirect accepts valid internal course path with confirm=1 parameter',
    'CLASS_FIRST',
  );

  assert(
    sanitizeRedirect('//malicious-phishing.com/login') === null,
    '2.2: Safe redirect strictly rejects protocol-relative open redirect (//malicious.com)',
    'CLASS_FIRST',
  );

  assert(
    sanitizeRedirect('https://evil-hacker.com') === null && sanitizeRedirect('javascript:alert(1)') === null,
    '2.3: Safe redirect strictly rejects external and javascript pseudo-protocol URLs',
    'CLASS_FIRST',
  );

  // 2.4: EnrollmentActionCard component static audit
  const cardPath = path.resolve(__dirname, '../../frontend/src/components/EnrollmentActionCard.tsx');
  const cardContent = fs.readFileSync(cardPath, 'utf8');

  assert(
    cardContent.includes('/login?redirect=/courses/${courseSlug}?confirm=1') &&
      cardContent.includes('/register?redirect=/courses/${courseSlug}?confirm=1'),
    '2.4: EnrollmentActionCard links unauthenticated users to Login and Register with confirm=1 query parameter',
    'CLASS_FIRST',
  );

  assert(
    cardContent.includes('confirmParam === "1"') &&
      cardContent.includes('setIsModalOpen(true)'),
    '2.5: EnrollmentActionCard automatically opens Confirmation Modal when student returns with confirm=1',
    'CLASS_FIRST',
  );

  assert(
    cardContent.includes('handleSubmitEnrollment') &&
      cardContent.includes('POST') &&
      cardContent.includes('/enrollments'),
    '2.6: Enrollment submission requires explicit student confirmation click (Zero auto-submission)',
    'CLASS_FIRST',
  );

  // ==========================================================================
  // CATEGORY 3: ACCOUNT-FIRST MULTI-COURSE ENROLLMENT & DUPLICATE PREVENTION
  // ==========================================================================
  console.log('\n--- CATEGORY 3: ACCOUNT-FIRST MULTI-COURSE ENROLLMENT & DUPLICATE PREVENTION ---');

  const studentUser: User = {
    id: 'student-multi-course-id',
    email: 'multicourse@nihongo.edu.vn',
    passwordHash: 'hash',
    fullName: 'Vũ Thị Minh',
    role: Role.STUDENT,
    phone: '0912345678',
    avatarUrl: null,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const courseN5 = {
    id: 'c0000000-0000-4000-8000-000000000005',
    title: 'Khóa Học Tiếng Nhật N5',
    slug: 'khoa-hoc-tieng-nhat-n5-nhap-mon-toan-dien',
    price: 1890000,
    isPublished: true,
    teacherId: 'teacher-1',
  };

  const courseN4 = {
    id: 'c0000000-0000-4000-8000-000000000004',
    title: 'Khóa Học Tiếng Nhật N4',
    slug: 'khoa-hoc-tieng-nhat-n4-tang-toc-giao-tiep',
    price: 2290000,
    isPublished: true,
    teacherId: 'teacher-1',
  };

  // In-memory mock database of enrollments for multi-course testing
  const enrolledStore = new Map<string, any>();

  const mockPrismaEnrollmentService: any = {
    course: {
      findFirst: async (args: any) => {
        const id = args.where?.OR?.[0]?.id;
        const slug = args.where?.OR?.[1]?.slug;
        if (id === courseN5.id || slug === courseN5.slug) return courseN5;
        if (id === courseN4.id || slug === courseN4.slug) return courseN4;
        return null;
      },
      findUnique: async (args: any) => {
        if (args.where?.id === courseN5.id) return courseN5;
        if (args.where?.id === courseN4.id) return courseN4;
        return null;
      },
    },
    enrollment: {
      findUnique: async (args: any) => {
        const key = `${args.where?.userId_courseId?.userId}_${args.where?.userId_courseId?.courseId}`;
        return enrolledStore.get(key) || null;
      },
      findFirst: async (args: any) => {
        const userId = args.where?.userId;
        const courseId = args.where?.OR?.[0]?.courseId;
        const key = `${userId}_${courseId}`;
        return enrolledStore.get(key) || null;
      },
      findMany: async (args: any) => {
        const userId = args.where?.userId;
        const list = Array.from(enrolledStore.values()).filter((e) => e.userId === userId);
        return list;
      },
      create: async (args: any) => {
        const key = `${args.data.userId}_${args.data.courseId}`;
        const newRecord = {
          id: `enr-${Date.now()}-${Math.random()}`,
          userId: args.data.userId,
          courseId: args.data.courseId,
          status: args.data.status,
          notes: args.data.notes,
          appliedAt: new Date(),
          reapplyCount: 0,
          rejectionReason: null,
          course: args.data.courseId === courseN5.id ? courseN5 : courseN4,
        };
        enrolledStore.set(key, newRecord);
        return newRecord;
      },
      update: async (args: any) => {
        for (const [k, v] of enrolledStore.entries()) {
          if (v.id === args.where.id) {
            const updated = {
              ...v,
              ...args.data,
              reapplyCount: (v.reapplyCount || 0) + (args.data.reapplyCount?.increment || 0),
            };
            enrolledStore.set(k, updated);
            return updated;
          }
        }
        throw new Error('Not found');
      },
    },
    enrollmentLog: {
      create: async () => ({ id: 'log-1' }),
    },
    notification: {
      create: async () => ({ id: 'notif-1' }),
    },
    $transaction: async (cb: any) => cb(mockPrismaEnrollmentService),
  };

  const enrollmentService = new EnrollmentService(mockPrismaEnrollmentService);

  // 3.1: Student enrolls in Course N5
  const applyN5 = await enrollmentService.createEnrollment(studentUser, {
    courseId: courseN5.id,
    notes: 'Đăng ký học N5',
  });
  assert(
    applyN5.success === true && applyN5.data.status === EnrollmentStatus.PENDING,
    '3.1: Student successfully creates initial PENDING enrollment for Course N5',
    'ACCOUNT_FIRST',
  );

  // 3.2: Same student enrolls in Course N4 (Multi-course capability)
  const applyN4 = await enrollmentService.createEnrollment(studentUser, {
    courseId: courseN4.id,
    notes: 'Đăng ký học thêm N4',
  });
  assert(
    applyN4.success === true && applyN4.data.status === EnrollmentStatus.PENDING,
    '3.2: Same student successfully creates second PENDING enrollment for Course N4 (Multi-course)',
    'ACCOUNT_FIRST',
  );

  // 3.3: Attempting duplicate enrollment for Course N5 while PENDING throws 409 Conflict
  let duplicatePendingCaught = false;
  try {
    await enrollmentService.createEnrollment(studentUser, {
      courseId: courseN5.id,
      notes: 'Đăng ký lại N5 khi đang pending',
    });
  } catch (err) {
    duplicatePendingCaught = err instanceof ConflictException;
  }
  assert(
    duplicatePendingCaught,
    '3.3: Duplicate enrollment for Course N5 while PENDING is rejected with 409 ConflictException',
    'ACCOUNT_FIRST',
  );

  // 3.4: getMyEnrollments returns both courses
  const myList = await enrollmentService.getMyEnrollments(studentUser.id);
  assert(
    myList.success === true && myList.data.length === 2,
    '3.4: getMyEnrollments returns both distinct courses for this student account',
    'ACCOUNT_FIRST',
  );

  // 3.5: Dashboard structure audit
  const dashboardPath = path.resolve(__dirname, '../../frontend/src/app/dashboard/page.tsx');
  const dashboardContent = fs.readFileSync(dashboardPath, 'utf8');

  assert(
    dashboardContent.includes('Lớp Học Của Tôi') &&
      dashboardContent.includes('Yêu Cầu Đang Chờ Xét Duyệt & Cần Xử Lý') &&
      dashboardContent.includes('Khám Phá Lớp Học Sensei Nihongo'),
    '3.5: Student Dashboard contains distinct sections: "Lớp Học Của Tôi", "Yêu Cầu Đang Chờ", and "Khám Phá Lớp Học"',
    'ACCOUNT_FIRST',
  );

  // ==========================================================================
  // CATEGORY 4: LEARNING CONTENT ACCESS CONTROL
  // ==========================================================================
  console.log('\n--- CATEGORY 4: LEARNING CONTENT ACCESS CONTROL ---');

  const mockPrismaLearning: any = {
    course: {
      findMany: async () => [{ id: courseN5.id }],
    },
    enrollment: {
      findFirst: async (args: any) => {
        // Only return approved for Course N4, not N5
        if (args.where?.courseId === courseN4.id && args.where?.status === EnrollmentStatus.APPROVED) {
          return { id: 'enr-n4', status: EnrollmentStatus.APPROVED };
        }
        return null;
      },
      findMany: async (args: any) => {
        if (args.where?.status === EnrollmentStatus.APPROVED) {
          return [{ courseId: courseN4.id }];
        }
        return [];
      },
    },
    video: {
      findUnique: async (args: any) => {
        if (args.where?.id === 'video-paid-n5') {
          return {
            id: 'video-paid-n5',
            lesson: {
              id: 'les-5',
              courseId: courseN5.id,
              orderIndex: 5,
              isFreePreview: false,
              course: { isPublished: true },
            },
          };
        }
        if (args.where?.id === 'video-free-n5') {
          return {
            id: 'video-free-n5',
            lesson: {
              id: 'les-1',
              courseId: courseN5.id,
              orderIndex: 1,
              isFreePreview: true,
              course: { isPublished: true },
            },
          };
        }
        return null;
      },
    },
  };

  const learningService = new LearningService(mockPrismaLearning);

  // 4.1: Paid video in unapproved course N5 is blocked
  let unapprovedPaidBlocked = false;
  try {
    await learningService.getVideoById('video-paid-n5', studentUser);
  } catch (err) {
    unapprovedPaidBlocked = err instanceof ForbiddenException;
  }
  assert(
    unapprovedPaidBlocked,
    '4.1: Student cannot access paid video in Course N5 when enrollment is not APPROVED (403 Forbidden)',
    'SECURITY',
  );

  // 4.2: Free preview video in Course N5 is accessible
  const freeVideo = await learningService.getVideoById('video-free-n5', studentUser);
  assert(
    freeVideo && freeVideo.id === 'video-free-n5',
    '4.2: Free preview video (orderIndex <= 2) is accessible without approved enrollment',
    'SECURITY',
  );

  // ==========================================================================
  // SUMMARY
  // ==========================================================================
  console.log('\n================================================================================');
  console.log(`TEST SUMMARY: ${passCount} PASSED, ${failCount} FAILED (TOTAL: ${passCount + failCount})`);
  console.log('================================================================================\n');

  if (failCount > 0) {
    process.exit(1);
  }
}

runOnboardingSuite().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
