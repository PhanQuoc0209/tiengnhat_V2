/**
 * ============================================================================
 * TASK DB-02.17: ENROLLMENT BACKEND TEST SUITE
 * Project: Sensei Nihongo (D:\Pj\tiengnhat)
 *
 * STRICT SAFETY RULE:
 * - Pure Mocked In-Memory Testing: Zero write operations on real databases.
 * - Real runtime validation with NestJS ValidationPipe and Services.
 *
 * TEST CATEGORIES:
 * - Category A: Static Code, Schema & Routing Integrity Checks (Kiểm tra tĩnh)
 * - Category B: Unit Tests with Mocked PrismaService & State Machine (Kiểm thử đơn vị)
 * - Category C: ValidationPipe DTO Integration Tests (Kiểm thử tích hợp Validation)
 * - Category D: Access Control Restrictions Verification (Kiểm thử giới hạn quyền truy cập)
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
import { EnrollmentService } from '../src/modules/enrollment/enrollment.service';
import {
  CreateEnrollmentDto,
  ApproveEnrollmentDto,
  RejectEnrollmentDto,
  QueryEnrollmentDto,
} from '../src/modules/enrollment/dto/enrollment.dto';
import { LearningService } from '../src/modules/learning/learning.service';

console.log('================================================================================');
console.log('       TASK DB-02.17 – ENROLLMENT BACKEND SUITE (TEST VERIFICATION)');
console.log('================================================================================\n');

let passCount = 0;
let failCount = 0;

function assert(
  condition: boolean,
  testName: string,
  category: 'STATIC' | 'UNIT' | 'VALIDATION' | 'ACCESS_CONTROL',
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

// ----------------------------------------------------------------------------
// MOCK DATA FACTORIES
// ----------------------------------------------------------------------------
const mockTeacherUser: User = {
  id: 'teacher-uuid-0001',
  email: 'sensei.hau@nihongo.edu.vn',
  fullName: 'Thầy Hậu Huỳnh (Sensei)',
  phone: '0988123456',
  passwordHash: '$2b$10$hashedPasswordValue',
  role: Role.TEACHER,
  avatarUrl: null,
  isActive: true,
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
};

const mockStudentUser: User = {
  id: 'student-uuid-0002',
  email: 'hocvien.an@gmail.com',
  fullName: 'Nguyễn Văn An',
  phone: '0912345678',
  passwordHash: '$2b$10$hashedPasswordValue',
  role: Role.STUDENT,
  avatarUrl: null,
  isActive: true,
  createdAt: new Date('2026-02-01'),
  updatedAt: new Date('2026-02-01'),
};

const mockCourseId = 'course-uuid-0003';
const mockCourse = {
  id: mockCourseId,
  teacherId: mockTeacherUser.id,
  levelId: 'level-n3-id',
  title: 'Khóa Học JLPT N3 - Chiến Binh',
  slug: 'khoa-hoc-jlpt-n3-chien-binh',
  subtitle: 'Khóa học N3 toàn diện',
  description: 'Lộ trình đỗ JLPT N3',
  price: 2500000,
  originalPrice: 3500000,
  badge: 'HOT',
  isPublished: true,
  orderIndex: 1,
  createdAt: new Date(),
  updatedAt: new Date(),
  teacher: mockTeacherUser,
};

async function runSuite() {
  // ============================================================================
  // CATEGORY A: STATIC CODE, SCHEMA & ROUTING INTEGRITY CHECKS
  // ============================================================================
  console.log('--- CATEGORY A: STATIC CODE, SCHEMA & ROUTING INTEGRITY CHECKS ---');

  const schemaPath = path.resolve(__dirname, '../prisma/schema.prisma');
  const schemaSrc = fs.readFileSync(schemaPath, 'utf8');

  // A1: Check unique constraint on [userId, courseId]
  assert(
    schemaSrc.includes('@@unique([userId, courseId])'),
    'A1: schema.prisma contains @@unique([userId, courseId]) constraint',
    'STATIC',
  );

  // A2: Check Enrollment model fields (status, notes, rejectionReason, reapplyCount)
  assert(
    schemaSrc.includes('reapplyCount    Int              @default(0)') &&
      schemaSrc.includes('notes           String?') &&
      schemaSrc.includes('rejectionReason String?'),
    'A2: Enrollment model has reapplyCount, notes, and rejectionReason fields',
    'STATIC',
  );

  // A3: Check EnrollmentAction enum
  assert(
    schemaSrc.includes('enum EnrollmentAction') &&
      schemaSrc.includes('APPLIED') &&
      schemaSrc.includes('APPROVED') &&
      schemaSrc.includes('REJECTED') &&
      schemaSrc.includes('REAPPLIED'),
    'A3: EnrollmentAction enum contains APPLIED, APPROVED, REJECTED, REAPPLIED',
    'STATIC',
  );

  // A4: Check NotificationType enum
  assert(
    schemaSrc.includes('enum NotificationType') &&
      schemaSrc.includes('ENROLLMENT_REQUEST') &&
      schemaSrc.includes('ENROLLMENT_APPROVED') &&
      schemaSrc.includes('ENROLLMENT_REJECTED'),
    'A4: NotificationType enum contains all enrollment event types',
    'STATIC',
  );

  // A5: Check EnrollmentController has Role.STUDENT on POST /api/enrollments
  const studentCtrlPath = path.resolve(
    __dirname,
    '../src/modules/enrollment/enrollment.controller.ts',
  );
  const studentCtrlSrc = fs.readFileSync(studentCtrlPath, 'utf8');
  assert(
    studentCtrlSrc.includes("@Roles(Role.STUDENT)") &&
      studentCtrlSrc.includes("@Controller('enrollments')") &&
      studentCtrlSrc.includes("@Get('my')") &&
      studentCtrlSrc.includes("@Get('my/:courseId')"),
    'A5: EnrollmentController exposes Student endpoints with Role.STUDENT guard',
    'STATIC',
  );

  // A6: Check AdminEnrollmentController has Role.TEACHER on approve and reject
  const adminCtrlPath = path.resolve(
    __dirname,
    '../src/modules/enrollment/admin-enrollment.controller.ts',
  );
  const adminCtrlSrc = fs.readFileSync(adminCtrlPath, 'utf8');
  assert(
    adminCtrlSrc.includes("@Roles(Role.TEACHER)") &&
      adminCtrlSrc.includes("@Controller('admin/enrollments')") &&
      adminCtrlSrc.includes("approveEnrollment") &&
      adminCtrlSrc.includes("rejectEnrollment"),
    'A6: AdminEnrollmentController exposes Teacher endpoints with Role.TEACHER guard',
    'STATIC',
  );

  // A7: Check AppModule imports EnrollmentModule and NotificationModule
  const appModulePath = path.resolve(__dirname, '../src/app.module.ts');
  const appModuleSrc = fs.readFileSync(appModulePath, 'utf8');
  assert(
    appModuleSrc.includes('EnrollmentModule') &&
      appModuleSrc.includes('NotificationModule'),
    'A7: AppModule imports EnrollmentModule and NotificationModule',
    'STATIC',
  );

  // ============================================================================
  // CATEGORY B: UNIT TESTS WITH MOCKED PRISMASERVICE & STATE MACHINE
  // ============================================================================
  console.log('\n--- CATEGORY B: UNIT TESTS WITH MOCKED PRISMASERVICE & STATE MACHINE ---');

  // In-memory mock store
  let mockEnrollments: any[] = [];
  let mockEnrollmentLogs: any[] = [];
  let mockNotifications: any[] = [];

  function createMockPrismaService() {
    return {
      course: {
        findUnique: async ({ where }: any) => {
          if (where.id === mockCourseId) return mockCourse;
          if (where.id === 'unpublished-course-id')
            return { ...mockCourse, id: 'unpublished-course-id', isPublished: false };
          return null;
        },
      },
      enrollment: {
        findUnique: async ({ where, include }: any) => {
          let found: any = null;
          if (where.id) {
            found = mockEnrollments.find((e) => e.id === where.id) || null;
          } else if (where.userId_courseId) {
            found =
              mockEnrollments.find(
                (e) =>
                  e.userId === where.userId_courseId.userId &&
                  e.courseId === where.userId_courseId.courseId,
              ) || null;
          }
          if (found) {
            return {
              ...found,
              user: found.user || mockStudentUser,
              course: found.course || mockCourse,
            };
          }
          return null;
        },
        findMany: async ({ where }: any) => {
          return mockEnrollments
            .filter((e) => {
              if (where.userId && e.userId !== where.userId) return false;
              if (where.status && e.status !== where.status) return false;
              if (where.courseId && e.courseId !== where.courseId) return false;
              return true;
            })
            .map((e) => ({
              ...e,
              user: e.user || mockStudentUser,
              course: e.course || mockCourse,
            }));
        },
        count: async ({ where }: any) => {
          return mockEnrollments.filter((e) => {
            if (where && where.status && e.status !== where.status) return false;
            return true;
          }).length;
        },
      },
      $transaction: async (callback: any) => {
        const tx = {
          enrollment: {
            create: async ({ data }: any) => {
              const record = {
                id: `enr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                ...data,
                createdAt: new Date(),
                updatedAt: new Date(),
                course: mockCourse,
                user: mockStudentUser,
              };
              mockEnrollments.push(record);
              return record;
            },
            update: async ({ where, data }: any) => {
              const idx = mockEnrollments.findIndex((e) => e.id === where.id);
              if (idx === -1) throw new Error('Enrollment not found in mock tx');
              const current = mockEnrollments[idx];
              const updated = {
                ...current,
                ...data,
                reapplyCount:
                  data.reapplyCount && data.reapplyCount.increment
                    ? (current.reapplyCount || 0) + data.reapplyCount.increment
                    : data.reapplyCount ?? current.reapplyCount,
                updatedAt: new Date(),
                course: mockCourse,
                user: mockStudentUser,
              };
              mockEnrollments[idx] = updated;
              return updated;
            },
          },
          enrollmentLog: {
            create: async ({ data }: any) => {
              const log = {
                id: `log-${Date.now()}`,
                ...data,
                createdAt: new Date(),
              };
              mockEnrollmentLogs.push(log);
              return log;
            },
          },
          notification: {
            create: async ({ data }: any) => {
              const notif = {
                id: `notif-${Date.now()}`,
                ...data,
                isRead: false,
                createdAt: new Date(),
              };
              mockNotifications.push(notif);
              return notif;
            },
          },
        };
        return callback(tx);
      },
    } as any;
  }

  const mockPrisma = createMockPrismaService();
  const enrollmentService = new EnrollmentService(mockPrisma);

  // B1: Non-STUDENT user cannot create enrollment
  let b1Caught = false;
  try {
    await enrollmentService.createEnrollment(mockTeacherUser, { courseId: mockCourseId });
  } catch (err: any) {
    b1Caught = err instanceof ForbiddenException;
  }
  assert(
    b1Caught,
    'B1: createEnrollment rejects non-student (TEACHER) with ForbiddenException',
    'UNIT',
  );

  // B2: Non-existent course throws NotFoundException
  let b2Caught = false;
  try {
    await enrollmentService.createEnrollment(mockStudentUser, {
      courseId: 'non-existent-course-id',
    });
  } catch (err: any) {
    b2Caught = err instanceof NotFoundException;
  }
  assert(
    b2Caught,
    'B2: createEnrollment throws NotFoundException for invalid courseId',
    'UNIT',
  );

  // B3: Unpublished course throws NotFoundException
  let b3Caught = false;
  try {
    await enrollmentService.createEnrollment(mockStudentUser, {
      courseId: 'unpublished-course-id',
    });
  } catch (err: any) {
    b3Caught = err instanceof NotFoundException;
  }
  assert(
    b3Caught,
    'B3: createEnrollment throws NotFoundException for unpublished course',
    'UNIT',
  );

  // B4: Fresh application creates PENDING enrollment with reapplyCount: 0
  mockEnrollments = [];
  mockEnrollmentLogs = [];
  mockNotifications = [];
  const freshRes = await enrollmentService.createEnrollment(mockStudentUser, {
    courseId: mockCourseId,
    notes: 'Em muốn đăng ký lớp N3 của Thầy Hậu',
  });
  assert(
    freshRes.success &&
      freshRes.data.status === EnrollmentStatus.PENDING &&
      freshRes.data.reapplyCount === 0 &&
      freshRes.data.notes === 'Em muốn đăng ký lớp N3 của Thầy Hậu',
    'B4: Fresh application creates PENDING enrollment with reapplyCount: 0',
    'UNIT',
  );

  // B5: Fresh application creates audit log with APPLIED action and student snapshot
  const createdLog = mockEnrollmentLogs.find(
    (l) => l.action === EnrollmentAction.APPLIED,
  );
  assert(
    Boolean(
      createdLog &&
        createdLog.studentEmailSnapshot === mockStudentUser.email &&
        createdLog.courseTitleSnapshot === mockCourse.title &&
        createdLog.actorId === mockStudentUser.id,
    ),
    'B5: Fresh application writes immutable EnrollmentLog with action APPLIED',
    'UNIT',
  );

  // B6: Fresh application notifies teacher of enrollment request
  const teacherNotif = mockNotifications.find(
    (n) =>
      n.userId === mockTeacherUser.id &&
      n.type === NotificationType.ENROLLMENT_REQUEST,
  );
  assert(
    Boolean(teacherNotif && teacherNotif.message.includes(mockStudentUser.fullName)),
    'B6: Fresh application creates ENROLLMENT_REQUEST notification for Teacher',
    'UNIT',
  );

  // B7: Duplicate enrollment when PENDING throws ConflictException
  let b7Caught = false;
  try {
    await enrollmentService.createEnrollment(mockStudentUser, {
      courseId: mockCourseId,
      notes: 'Thử gửi lại lần 2',
    });
  } catch (err: any) {
    b7Caught = err instanceof ConflictException;
  }
  assert(
    b7Caught,
    'B7: Duplicate enrollment when already PENDING throws ConflictException (409)',
    'UNIT',
  );

  // B8: Teacher approval updates status to APPROVED and sets reviewedBy
  const currentEnr = mockEnrollments[0];
  const approveRes = await enrollmentService.approveEnrollment(
    mockTeacherUser,
    currentEnr.id,
    { notes: 'Đã nhận học phí, duyệt em vào lớp!' },
  );
  assert(
    approveRes.success &&
      approveRes.data.status === EnrollmentStatus.APPROVED &&
      approveRes.data.reviewedBy === mockTeacherUser.id,
    'B8: approveEnrollment updates status to APPROVED with teacher ID and timestamp',
    'UNIT',
  );

  // B9: Approval creates immutable audit log with action APPROVED
  const approveLog = mockEnrollmentLogs.find(
    (l) => l.action === EnrollmentAction.APPROVED,
  );
  assert(
    Boolean(
      approveLog &&
        approveLog.actorId === mockTeacherUser.id &&
        approveLog.actorEmailSnapshot === mockTeacherUser.email,
    ),
    'B9: Approval writes immutable EnrollmentLog with action APPROVED',
    'UNIT',
  );

  // B10: Approval creates notification for student
  const studentApproveNotif = mockNotifications.find(
    (n) =>
      n.userId === mockStudentUser.id &&
      n.type === NotificationType.ENROLLMENT_APPROVED,
  );
  assert(
    Boolean(studentApproveNotif && studentApproveNotif.link === '/dashboard'),
    'B10: Approval creates ENROLLMENT_APPROVED notification for Student',
    'UNIT',
  );

  // B11: Duplicate enrollment when already APPROVED throws BadRequestException
  let b11Caught = false;
  try {
    await enrollmentService.createEnrollment(mockStudentUser, {
      courseId: mockCourseId,
    });
  } catch (err: any) {
    b11Caught = err instanceof BadRequestException;
  }
  assert(
    b11Caught,
    'B11: createEnrollment when already APPROVED throws BadRequestException (400)',
    'UNIT',
  );

  // B12: Non-teacher cannot approve enrollment
  let b12Caught = false;
  try {
    await enrollmentService.approveEnrollment(mockStudentUser, currentEnr.id);
  } catch (err: any) {
    b12Caught = err instanceof ForbiddenException;
  }
  assert(
    b12Caught,
    'B12: approveEnrollment rejects non-teacher with ForbiddenException (403)',
    'UNIT',
  );

  // B13: Non-teacher cannot reject enrollment
  let b13Caught = false;
  try {
    await enrollmentService.rejectEnrollment(mockStudentUser, currentEnr.id, {
      reason: 'Lý do từ chối mẫu',
    });
  } catch (err: any) {
    b13Caught = err instanceof ForbiddenException;
  }
  assert(
    b13Caught,
    'B13: rejectEnrollment rejects non-teacher with ForbiddenException (403)',
    'UNIT',
  );

  // B14: Rejection requires reason >= 5 characters
  let b14Caught = false;
  try {
    await enrollmentService.rejectEnrollment(mockTeacherUser, currentEnr.id, {
      reason: '123',
    });
  } catch (err: any) {
    b14Caught = err instanceof BadRequestException;
  }
  assert(
    b14Caught,
    'B14: rejectEnrollment throws BadRequestException when reason is too short (< 5 chars)',
    'UNIT',
  );

  // B15: Teacher rejection updates status to REJECTED with rejectionReason
  const rejectRes = await enrollmentService.rejectEnrollment(
    mockTeacherUser,
    currentEnr.id,
    { reason: 'Chưa thấy xác nhận giao dịch học phí, em kiểm tra lại nhé.' },
  );
  assert(
    rejectRes.success &&
      rejectRes.data.status === EnrollmentStatus.REJECTED &&
      rejectRes.data.rejectionReason.includes('Chưa thấy xác nhận'),
    'B15: rejectEnrollment updates status to REJECTED and records rejectionReason',
    'UNIT',
  );

  // B16: Rejection writes audit log with action REJECTED
  const rejectLog = mockEnrollmentLogs.find(
    (l) => l.action === EnrollmentAction.REJECTED,
  );
  assert(
    Boolean(
      rejectLog &&
        rejectLog.reasonOrNote.includes('Chưa thấy xác nhận') &&
        rejectLog.actorId === mockTeacherUser.id,
    ),
    'B16: Rejection writes immutable EnrollmentLog with action REJECTED',
    'UNIT',
  );

  // B17: Rejection creates notification for student
  const studentRejectNotif = mockNotifications.find(
    (n) =>
      n.userId === mockStudentUser.id &&
      n.type === NotificationType.ENROLLMENT_REJECTED,
  );
  assert(
    Boolean(studentRejectNotif && studentRejectNotif.message.includes('chưa được duyệt')),
    'B17: Rejection creates ENROLLMENT_REJECTED notification for Student',
    'UNIT',
  );

  // B18: REAPPLY after REJECTION updates existing record, resets reason & increments reapplyCount
  const reapplyRes = await enrollmentService.createEnrollment(mockStudentUser, {
    courseId: mockCourseId,
    notes: 'Em đã chuyển khoản lại và gửi biên lai vào Zalo Thầy.',
  });
  assert(
    reapplyRes.success &&
      reapplyRes.data.status === EnrollmentStatus.PENDING &&
      reapplyRes.data.reapplyCount === 1 &&
      reapplyRes.data.rejectionReason === null &&
      mockEnrollments.length === 1, // Crucial: No duplicate record created!
    'B18: Reapplication updates existing record to PENDING, resets reason, increments reapplyCount to 1 (0 duplicate records)',
    'UNIT',
  );

  // B19: Reapplication writes audit log with action REAPPLIED
  const reapplyLog = mockEnrollmentLogs.find(
    (l) => l.action === EnrollmentAction.REAPPLIED,
  );
  assert(
    Boolean(
      reapplyLog &&
        reapplyLog.actorId === mockStudentUser.id &&
        reapplyLog.metadataJson?.reapplyCount === 1,
    ),
    'B19: Reapplication writes immutable EnrollmentLog with action REAPPLIED',
    'UNIT',
  );

  // B20: Student getMyEnrollments returns array of enrollments
  const myRes = await enrollmentService.getMyEnrollments(mockStudentUser.id);
  assert(
    myRes.success && Array.isArray(myRes.data) && myRes.data.length === 1,
    'B20: getMyEnrollments returns student enrollment list',
    'UNIT',
  );

  // B21: Student getMyEnrollmentForCourse returns single course status
  const courseStatusRes = await enrollmentService.getMyEnrollmentForCourse(
    mockStudentUser.id,
    mockCourseId,
  );
  assert(
    courseStatusRes.success &&
      courseStatusRes.data.isEnrolled === true &&
      courseStatusRes.data.status === EnrollmentStatus.PENDING,
    'B21: getMyEnrollmentForCourse returns isEnrolled: true and current status',
    'UNIT',
  );

  // B22: Student check un-enrolled course returns NOT_ENROLLED
  const notEnrolledRes = await enrollmentService.getMyEnrollmentForCourse(
    mockStudentUser.id,
    'other-course-uuid',
  );
  assert(
    notEnrolledRes.success &&
      notEnrolledRes.data.isEnrolled === false &&
      notEnrolledRes.data.status === 'NOT_ENROLLED',
    'B22: getMyEnrollmentForCourse returns NOT_ENROLLED for un-enrolled course',
    'UNIT',
  );

  // B23: Teacher getAdminEnrollments returns paginated list and statistics
  const adminListRes = await enrollmentService.getAdminEnrollments({
    status: 'ALL',
    page: 1,
    limit: 10,
  });
  assert(
    adminListRes.success &&
      Array.isArray(adminListRes.data) &&
      adminListRes.pagination.totalItems === 1 &&
      adminListRes.stats.pendingCount === 1,
    'B23: getAdminEnrollments returns data, pagination, and status breakdown stats',
    'UNIT',
  );

  // ============================================================================
  // CATEGORY C: VALIDATIONPIPE DTO INTEGRATION TESTS
  // ============================================================================
  console.log('\n--- CATEGORY C: VALIDATIONPIPE DTO INTEGRATION TESTS ---');

  const validationPipe = new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  });

  // C1: Valid CreateEnrollmentDto passes ValidationPipe
  let c1Passed = false;
  try {
    const validDto = await validationPipe.transform(
      {
        courseId: '550e8400-e29b-41d4-a716-446655440000',
        notes: 'Ghi chú hợp lệ',
      },
      { type: 'body', metatype: CreateEnrollmentDto },
    );
    c1Passed = validDto.courseId === '550e8400-e29b-41d4-a716-446655440000';
  } catch (err: any) {
    console.error('C1 error details:', err?.response || err?.message || err);
  }
  assert(c1Passed, 'C1: Valid CreateEnrollmentDto passes ValidationPipe', 'VALIDATION');

  // C2: Non-UUID courseId in CreateEnrollmentDto fails ValidationPipe
  let c2Failed = false;
  try {
    await validationPipe.transform(
      { courseId: 'invalid-uuid-string' },
      { type: 'body', metatype: CreateEnrollmentDto },
    );
  } catch (err: any) {
    c2Failed = err instanceof BadRequestException;
  }
  assert(c2Failed, 'C2: Non-UUID courseId is rejected by ValidationPipe (400)', 'VALIDATION');

  // C3: Empty courseId in CreateEnrollmentDto fails ValidationPipe
  let c3Failed = false;
  try {
    await validationPipe.transform({}, { type: 'body', metatype: CreateEnrollmentDto });
  } catch (err: any) {
    c3Failed = err instanceof BadRequestException;
  }
  assert(c3Failed, 'C3: Missing courseId is rejected by ValidationPipe (400)', 'VALIDATION');

  // C4: Valid RejectEnrollmentDto passes ValidationPipe
  let c4Passed = false;
  try {
    const validReject = await validationPipe.transform(
      { reason: 'Chưa đủ điều kiện tham gia lớp' },
      { type: 'body', metatype: RejectEnrollmentDto },
    );
    c4Passed = validReject.reason === 'Chưa đủ điều kiện tham gia lớp';
  } catch {}
  assert(c4Passed, 'C4: Valid RejectEnrollmentDto passes ValidationPipe', 'VALIDATION');

  // C5: Short reason (< 5 chars) in RejectEnrollmentDto fails ValidationPipe
  let c5Failed = false;
  try {
    await validationPipe.transform(
      { reason: '1234' },
      { type: 'body', metatype: RejectEnrollmentDto },
    );
  } catch (err: any) {
    c5Failed = err instanceof BadRequestException;
  }
  assert(
    c5Failed,
    'C5: Short reason (< 5 chars) in RejectEnrollmentDto is rejected by ValidationPipe (400)',
    'VALIDATION',
  );

  // C6: QueryEnrollmentDto transforms numeric string page and limit to numbers
  let c6Transformed = false;
  try {
    const transformed = await validationPipe.transform(
      { page: '2', limit: '20' },
      { type: 'query', metatype: QueryEnrollmentDto },
    );
    c6Transformed = transformed.page === 2 && transformed.limit === 20;
  } catch {}
  assert(
    c6Transformed,
    'C6: QueryEnrollmentDto automatically transforms page and limit to numbers',
    'VALIDATION',
  );

  // ============================================================================
  // CATEGORY D: ACCESS CONTROL RESTRICTIONS VERIFICATION (learning.service)
  // ============================================================================
  console.log('\n--- CATEGORY D: ACCESS CONTROL RESTRICTIONS VERIFICATION ---');

  // Mock learning Prisma service
  const mockLessons = [
    { id: 'lesson-1', courseId: mockCourseId, orderIndex: 1, isFreePreview: false }, // free preview via orderIndex <= 2
    { id: 'lesson-2', courseId: mockCourseId, orderIndex: 2, isFreePreview: false }, // free preview via orderIndex <= 2
    { id: 'lesson-3', courseId: mockCourseId, orderIndex: 3, isFreePreview: false }, // PAID ONLY
    { id: 'lesson-4', courseId: mockCourseId, orderIndex: 4, isFreePreview: true },  // free preview via isFreePreview: true
    { id: 'lesson-5', courseId: mockCourseId, orderIndex: 5, isFreePreview: false }, // PAID ONLY
  ];

  function createLearningPrismaMock(userEnrollmentStatus: EnrollmentStatus | null) {
    return {
      course: {
        findMany: async () => [{ id: mockCourseId }],
      },
      lesson: {
        findMany: async ({ where }: any) => {
          let list = [...mockLessons];
          if (where.id) {
            list = list.filter((l) => l.id === where.id);
          }
          if (where.OR) {
            list = list.filter((l) => {
              for (const condition of where.OR) {
                if (condition.courseId && condition.courseId.in) {
                  if (condition.courseId.in.includes(l.courseId)) return true;
                }
                if (condition.isFreePreview && l.isFreePreview) return true;
                if (condition.orderIndex && condition.orderIndex.lte && l.orderIndex <= condition.orderIndex.lte)
                  return true;
              }
              return false;
            });
          }
          return list.map((l) => ({ id: l.id }));
        },
      },
      enrollment: {
        findMany: async ({ where }: any) => {
          if (userEnrollmentStatus && where.status === userEnrollmentStatus) {
            return [{ courseId: mockCourseId }];
          }
          return [];
        },
      },
    } as any;
  }

  // D1: Un-enrolled student gets ONLY free preview lessons (lesson-1, lesson-2, lesson-4)
  const learningServiceUnenrolled = new LearningService(createLearningPrismaMock(null));
  const accessibleUnenrolled = await (learningServiceUnenrolled as any).getAccessibleLessonIds(
    JLPTCode.N3,
    mockStudentUser,
  );
  assert(
    accessibleUnenrolled.includes('lesson-1') &&
      accessibleUnenrolled.includes('lesson-2') &&
      accessibleUnenrolled.includes('lesson-4') &&
      !accessibleUnenrolled.includes('lesson-3') &&
      !accessibleUnenrolled.includes('lesson-5'),
    'D1: Un-enrolled student is RESTRICTED to free preview lessons only (3/5 lessons)',
    'ACCESS_CONTROL',
  );

  // D2: Student with status PENDING is RESTRICTED from paid lessons
  const learningServicePending = new LearningService(
    createLearningPrismaMock(EnrollmentStatus.PENDING),
  );
  const accessiblePending = await (learningServicePending as any).getAccessibleLessonIds(
    JLPTCode.N3,
    mockStudentUser,
  );
  assert(
    !accessiblePending.includes('lesson-3') && !accessiblePending.includes('lesson-5'),
    'D2: Student with status PENDING cannot access paid lessons (lesson-3 and lesson-5 blocked)',
    'ACCESS_CONTROL',
  );

  // D3: Student with status REJECTED is RESTRICTED from paid lessons
  const learningServiceRejected = new LearningService(
    createLearningPrismaMock(EnrollmentStatus.REJECTED),
  );
  const accessibleRejected = await (learningServiceRejected as any).getAccessibleLessonIds(
    JLPTCode.N3,
    mockStudentUser,
  );
  assert(
    !accessibleRejected.includes('lesson-3') && !accessibleRejected.includes('lesson-5'),
    'D3: Student with status REJECTED cannot access paid lessons (lesson-3 and lesson-5 blocked)',
    'ACCESS_CONTROL',
  );

  // D4: Student with status APPROVED UNLOCKS 100% of course lessons
  const learningServiceApproved = new LearningService(
    createLearningPrismaMock(EnrollmentStatus.APPROVED),
  );
  const accessibleApproved = await (learningServiceApproved as any).getAccessibleLessonIds(
    JLPTCode.N3,
    mockStudentUser,
  );
  assert(
    accessibleApproved.length === 5 &&
      accessibleApproved.includes('lesson-3') &&
      accessibleApproved.includes('lesson-5'),
    'D4: Student with status APPROVED unlocks 100% of course lessons (5/5 lessons unlocked)',
    'ACCESS_CONTROL',
  );

  // D5: Teacher UNLOCKS 100% of course lessons without requiring enrollment
  const accessibleTeacher = await (learningServiceUnenrolled as any).getAccessibleLessonIds(
    JLPTCode.N3,
    mockTeacherUser,
  );
  assert(
    accessibleTeacher.length === 5,
    'D5: Teacher has full access to all published lessons without enrollment requirement',
    'ACCESS_CONTROL',
  );

  // ============================================================================
  // SUITE SUMMARY
  // ============================================================================
  console.log('\n================================================================================');
  console.log(`TEST SUITE SUMMARY: ${passCount} PASSED, ${failCount} FAILED (TOTAL: ${passCount + failCount})`);
  console.log('================================================================================');

  if (failCount > 0) {
    process.exit(1);
  }
}

runSuite().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
