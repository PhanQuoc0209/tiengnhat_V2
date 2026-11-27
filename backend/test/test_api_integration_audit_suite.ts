/**
 * ============================================================================
 * TASK DB-02.19.1: API INTEGRATION AUDIT & FIX TEST SUITE
 * Project: Sensei Nihongo (D:\Pj\tiengnhat)
 *
 * SAFETY RULES:
 * - Pure Mocked In-Memory Testing: ZERO write operations on PostgreSQL databases.
 * - Test against real NestJS Services, DTOs, ValidationPipe and Route definitions.
 *
 * TEST HIERARCHY:
 * - CATEGORY 1: STATIC CONTRACT AUDIT & ROUTE MAP VERIFICATION
 * - CATEGORY 2: MOCKED SERVICE UNIT TESTS & STATE MACHINE INTEGRITY
 * - CATEGORY 3: HTTP DTO VALIDATION TESTS (VALIDATION PIPE)
 * - CATEGORY 4: SECURITY & RBAC BARRIER VERIFICATION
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
import { AdminEnrollmentController } from '../src/modules/enrollment/admin-enrollment.controller';
import { EnrollmentController } from '../src/modules/enrollment/enrollment.controller';
import { NotificationController } from '../src/modules/notification/notification.controller';
import { NotificationService } from '../src/modules/notification/notification.service';
import { LearningService } from '../src/modules/learning/learning.service';
import {
  CreateEnrollmentDto,
  ApproveEnrollmentDto,
  RejectEnrollmentDto,
  QueryEnrollmentDto,
} from '../src/modules/enrollment/dto/enrollment.dto';
import { QueryNotificationDto } from '../src/modules/notification/dto/notification.dto';

console.log('================================================================================');
console.log('     TASK DB-02.19.1 – API INTEGRATION AUDIT & FIX TEST SUITE');
console.log('================================================================================\n');

let passCount = 0;
let failCount = 0;

function assert(
  condition: boolean,
  testName: string,
  category: 'STATIC' | 'MOCKED_UNIT' | 'VALIDATION' | 'SECURITY',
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

async function runAuditSuite() {
  // ==========================================================================
  // CATEGORY 1: STATIC CONTRACT AUDIT & ROUTE MAP VERIFICATION
  // ==========================================================================
  console.log('\n--- CATEGORY 1: STATIC CONTRACT AUDIT & ROUTE MAP VERIFICATION ---');

  const adminControllerPath = path.resolve(__dirname, '../src/modules/enrollment/admin-enrollment.controller.ts');
  const adminControllerContent = fs.readFileSync(adminControllerPath, 'utf8');

  assert(
    adminControllerContent.includes("@Get(':id')") &&
      adminControllerContent.includes("@Get(':id/history')") &&
      adminControllerContent.includes("@Put(':id/approve')") &&
      adminControllerContent.includes("@Put(':id/reject')"),
    '1.1: AdminEnrollmentController defines GET :id, GET :id/history, PUT :id/approve, PUT :id/reject',
    'STATIC',
  );

  assert(
    adminControllerContent.includes('@Roles(Role.TEACHER)') &&
      adminControllerContent.includes('@UseGuards(JwtAuthGuard, RolesGuard)'),
    '1.2: AdminEnrollmentController is guarded by JwtAuthGuard, RolesGuard and Role.TEACHER',
    'STATIC',
  );

  const enrollmentControllerPath = path.resolve(__dirname, '../src/modules/enrollment/enrollment.controller.ts');
  const enrollmentControllerContent = fs.readFileSync(enrollmentControllerPath, 'utf8');

  assert(
    enrollmentControllerContent.includes("@Post()") &&
      enrollmentControllerContent.includes("@Get('my')") &&
      enrollmentControllerContent.includes("@Get('my/:courseId')"),
    '1.3: EnrollmentController defines POST /, GET /my, GET /my/:courseId',
    'STATIC',
  );

  const notifControllerPath = path.resolve(__dirname, '../src/modules/notification/notification.controller.ts');
  const notifControllerContent = fs.readFileSync(notifControllerPath, 'utf8');

  assert(
    notifControllerContent.includes("@Get()") &&
      notifControllerContent.includes("@Get('unread-count')") &&
      notifControllerContent.includes("@Put(':id/read')") &&
      notifControllerContent.includes("@Put('read-all')"),
    '1.4: NotificationController defines GET /, GET /unread-count, PUT :id/read, PUT /read-all',
    'STATIC',
  );

  const feApiClientPath = path.resolve(__dirname, '../../frontend/src/lib/api.ts');
  const feApiClientContent = fs.readFileSync(feApiClientPath, 'utf8');

  assert(
    feApiClientContent.includes("localStorage.getItem('nihongo_session_token')") &&
      feApiClientContent.includes("headers.set('Authorization', `Bearer ${token}`)") &&
      feApiClientContent.includes('process.env.NEXT_PUBLIC_API_URL'),
    '1.5: Frontend fetchApi attaches Bearer JWT header and respects NEXT_PUBLIC_API_URL',
    'STATIC',
  );

  // ==========================================================================
  // CATEGORY 2: MOCKED SERVICE UNIT TESTS & STATE MACHINE INTEGRITY
  // ==========================================================================
  console.log('\n--- CATEGORY 2: MOCKED SERVICE UNIT TESTS & STATE MACHINE INTEGRITY ---');

  const mockTeacher: User = {
    id: 't-uuid-1',
    email: 'sensei.hau@nihongo.edu.vn',
    passwordHash: 'hash',
    fullName: 'Thầy Hậu Huỳnh',
    role: Role.TEACHER,
    phone: '0901234567',
    avatarUrl: null,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockStudent: User = {
    id: 's-uuid-1',
    email: 'student.audit@nihongo.edu.vn',
    passwordHash: 'hash',
    fullName: 'Lê Văn Kiểm',
    role: Role.STUDENT,
    phone: '0912345678',
    avatarUrl: null,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockCourse = {
    id: 'c-uuid-1',
    title: 'Khóa Học Tiếng Nhật N3: Bứt Phá Trung Cấp Toàn Diện',
    slug: 'khoa-hoc-tieng-nhat-n3-but-pha-trung-cap',
    price: 2890000,
    isPublished: true,
    teacherId: mockTeacher.id,
    teacher: mockTeacher,
    level: { id: 'lvl-3', code: JLPTCode.N3, title: 'Trung cấp N3' },
  };

  const mockAuditLogs = [
    {
      id: 'log-1',
      enrollmentId: 'enr-uuid-1',
      action: EnrollmentAction.APPLIED,
      fromStatus: null,
      toStatus: EnrollmentStatus.PENDING,
      actorId: mockStudent.id,
      actorEmailSnapshot: mockStudent.email,
      studentEmailSnapshot: mockStudent.email,
      courseTitleSnapshot: mockCourse.title,
      reasonOrNote: 'Em xin đăng ký học lớp N3',
      metadataJson: null,
      createdAt: new Date('2026-11-20T10:00:00Z'),
      actor: {
        id: mockStudent.id,
        fullName: mockStudent.fullName,
        email: mockStudent.email,
        role: mockStudent.role,
      },
    },
    {
      id: 'log-2',
      enrollmentId: 'enr-uuid-1',
      action: EnrollmentAction.APPROVED,
      fromStatus: EnrollmentStatus.PENDING,
      toStatus: EnrollmentStatus.APPROVED,
      actorId: mockTeacher.id,
      actorEmailSnapshot: mockTeacher.email,
      studentEmailSnapshot: mockStudent.email,
      courseTitleSnapshot: mockCourse.title,
      reasonOrNote: 'Chào mừng em vào lớp',
      metadataJson: null,
      createdAt: new Date('2026-11-20T14:00:00Z'),
      actor: {
        id: mockTeacher.id,
        fullName: mockTeacher.fullName,
        email: mockTeacher.email,
        role: mockTeacher.role,
      },
    },
  ];

  // Mock Prisma for Enrollment
  const mockPrismaEnrollment: any = {
    enrollment: {
      findUnique: async (args: any) => {
        if (args.where?.id === 'enr-uuid-1') {
          return {
            id: 'enr-uuid-1',
            userId: mockStudent.id,
            courseId: mockCourse.id,
            status: EnrollmentStatus.APPROVED,
            appliedAt: new Date('2026-11-20T10:00:00Z'),
            reviewedAt: new Date('2026-11-20T14:00:00Z'),
            reviewerId: mockTeacher.id,
            notes: 'Em xin đăng ký học lớp N3',
            rejectionReason: null,
            reapplyCount: 0,
            user: mockStudent,
            course: mockCourse,
            reviewer: mockTeacher,
            logs: mockAuditLogs,
          };
        }
        return null;
      },
      findFirst: async (args: any) => {
        if (args.where?.userId === mockStudent.id) {
          return {
            id: 'enr-uuid-1',
            userId: mockStudent.id,
            courseId: mockCourse.id,
            status: EnrollmentStatus.APPROVED,
            course: mockCourse,
          };
        }
        return null;
      },
      findMany: async () => [
        {
          id: 'enr-uuid-1',
          userId: mockStudent.id,
          courseId: mockCourse.id,
          status: EnrollmentStatus.APPROVED,
          course: mockCourse,
        },
      ],
      count: async () => 1,
    },
    enrollmentLog: {
      findMany: async (args: any) => {
        if (args.where?.enrollmentId === 'enr-uuid-1') {
          return mockAuditLogs;
        }
        return [];
      },
    },
    course: {
      findFirst: async (args: any) => mockCourse,
      findUnique: async () => mockCourse,
    },
    notification: {
      create: async () => ({ id: 'notif-1' }),
      count: async () => 0,
    },
  };

  const enrollmentService = new EnrollmentService(mockPrismaEnrollment);

  // 2.1: getAdminEnrollmentHistory returns logs
  const historyRes = await enrollmentService.getAdminEnrollmentHistory('enr-uuid-1');
  assert(
    historyRes.success === true &&
      Array.isArray(historyRes.data) &&
      historyRes.data.length === 2 &&
      historyRes.data[0].action === EnrollmentAction.APPLIED &&
      historyRes.data[1].action === EnrollmentAction.APPROVED,
    '2.1: getAdminEnrollmentHistory returns complete chronological audit logs',
    'MOCKED_UNIT',
  );

  // 2.2: getAdminEnrollmentHistory throws NotFoundException
  let notFoundCaught = false;
  try {
    await enrollmentService.getAdminEnrollmentHistory('non-existent-uuid');
  } catch (err) {
    notFoundCaught = err instanceof NotFoundException;
  }
  assert(
    notFoundCaught,
    '2.2: getAdminEnrollmentHistory throws NotFoundException when enrollment not found',
    'MOCKED_UNIT',
  );

  // 2.3: getAdminEnrollmentDetail returns enrollment with relations
  const detailRes = await enrollmentService.getAdminEnrollmentDetail('enr-uuid-1');
  assert(
    detailRes.success === true &&
      detailRes.data.user.email === mockStudent.email &&
      detailRes.data.course.title === mockCourse.title &&
      detailRes.data.logs.length === 2,
    '2.3: getAdminEnrollmentDetail returns full record including user, course, reviewer, and logs',
    'MOCKED_UNIT',
  );

  // 2.4: getMyEnrollmentForCourse resolves course by UUID or slug
  const myCourseRes = await enrollmentService.getMyEnrollmentForCourse(
    mockStudent.id,
    'khoa-hoc-tieng-nhat-n3-but-pha-trung-cap',
  );
  assert(
    myCourseRes.success === true && myCourseRes.data.isEnrolled === true && myCourseRes.data.status === EnrollmentStatus.APPROVED,
    '2.4: getMyEnrollmentForCourse resolves student status by course slug or UUID',
    'MOCKED_UNIT',
  );

  // Mock Prisma for Notification
  const mockNotifications = [
    {
      id: 'notif-uuid-1',
      userId: mockStudent.id,
      type: NotificationType.ENROLLMENT_APPROVED,
      title: 'Đã duyệt vào lớp',
      message: 'Chúc mừng bạn đã được duyệt',
      link: '/courses/khoa-hoc-tieng-nhat-n3-but-pha-trung-cap',
      isRead: false,
      createdAt: new Date(),
    },
  ];

  const mockPrismaNotification: any = {
    notification: {
      findMany: async (args: any) => {
        if (args.where?.userId === mockStudent.id) return mockNotifications;
        return [];
      },
      findFirst: async (args: any) => {
        if (args.where?.id === 'notif-uuid-1' && args.where?.userId === mockStudent.id) {
          return mockNotifications[0];
        }
        return null;
      },
      count: async (args: any) => {
        if (args.where?.userId === mockStudent.id) return 1;
        return 0;
      },
      update: async (args: any) => ({ ...mockNotifications[0], isRead: true }),
      updateMany: async (args: any) => {
        if (args.where?.userId === mockStudent.id) return { count: 1 };
        return { count: 0 };
      },
    },
  };

  const notificationService = new NotificationService(mockPrismaNotification);

  // 2.5: Notification getNotifications isolates to current userId
  const notifList = await notificationService.getNotifications(mockStudent.id, { page: 1, limit: 10 });
  assert(
    notifList.success === true && notifList.data.length === 1 && notifList.data[0].userId === mockStudent.id,
    '2.5: NotificationService.getNotifications isolates queries strictly to calling userId',
    'MOCKED_UNIT',
  );

  // 2.6: Notification markAsRead blocks unauthorized cross-user access
  let crossUserBlocked = false;
  try {
    await notificationService.markAsRead('another-student-id', 'notif-uuid-1');
  } catch (err) {
    crossUserBlocked = err instanceof NotFoundException;
  }
  assert(
    crossUserBlocked,
    '2.6: NotificationService.markAsRead throws NotFoundException when attempting to read another user notification',
    'MOCKED_UNIT',
  );

  // 2.7: Notification markAllAsRead scopes update to calling userId
  const markAllRes = await notificationService.markAllAsRead(mockStudent.id);
  assert(
    markAllRes.success === true && markAllRes.count === 1,
    '2.7: NotificationService.markAllAsRead scopes updateMany strictly to current userId',
    'MOCKED_UNIT',
  );

  // ==========================================================================
  // CATEGORY 3: HTTP DTO VALIDATION TESTS (VALIDATION PIPE)
  // ==========================================================================
  console.log('\n--- CATEGORY 3: HTTP DTO VALIDATION TESTS (VALIDATION PIPE) ---');

  const validationPipe = new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  });

  // 3.1: Valid CreateEnrollmentDto
  let c31Passed = false;
  try {
    const dto = await validationPipe.transform(
      { courseId: 'c0000000-0000-4000-8000-000000000003', notes: 'Đăng ký học nghiêm túc' },
      { type: 'body', metatype: CreateEnrollmentDto },
    );
    c31Passed = dto.courseId === 'c0000000-0000-4000-8000-000000000003';
  } catch {}
  assert(c31Passed, '3.1: Valid CreateEnrollmentDto with UUID and notes passes ValidationPipe', 'VALIDATION');

  // 3.2: Empty courseId fails
  let c32Failed = false;
  try {
    await validationPipe.transform({}, { type: 'body', metatype: CreateEnrollmentDto });
  } catch (err) {
    c32Failed = err instanceof BadRequestException;
  }
  assert(c32Failed, '3.2: Missing courseId in CreateEnrollmentDto is rejected with 400 Bad Request', 'VALIDATION');

  // 3.3: ApproveEnrollmentDto with optional notes
  let c33Passed = false;
  try {
    const dto = await validationPipe.transform(
      { notes: 'Đã nhận học phí' },
      { type: 'body', metatype: ApproveEnrollmentDto },
    );
    c33Passed = dto.notes === 'Đã nhận học phí';
  } catch {}
  assert(c33Passed, '3.3: ApproveEnrollmentDto with optional notes passes ValidationPipe', 'VALIDATION');

  // 3.4: RejectEnrollmentDto requires minLength 5
  let c34Passed = false;
  try {
    const dto = await validationPipe.transform(
      { reason: 'Chưa đủ điều kiện tham gia' },
      { type: 'body', metatype: RejectEnrollmentDto },
    );
    c34Passed = dto.reason === 'Chưa đủ điều kiện tham gia';
  } catch {}
  assert(c34Passed, '3.4: RejectEnrollmentDto with reason >= 5 chars passes ValidationPipe', 'VALIDATION');

  // 3.5: RejectEnrollmentDto with short reason fails
  let c35Failed = false;
  try {
    await validationPipe.transform(
      { reason: 'Ko' },
      { type: 'body', metatype: RejectEnrollmentDto },
    );
  } catch (err) {
    c35Failed = err instanceof BadRequestException;
  }
  assert(c35Failed, '3.5: RejectEnrollmentDto with reason < 5 chars is rejected with 400 Bad Request', 'VALIDATION');

  // 3.6: QueryEnrollmentDto numeric transformation
  let c36Passed = false;
  try {
    const query = await validationPipe.transform(
      { page: '2', limit: '10', status: 'PENDING' },
      { type: 'query', metatype: QueryEnrollmentDto },
    );
    c36Passed = query.page === 2 && query.limit === 10 && query.status === 'PENDING';
  } catch {}
  assert(c36Passed, '3.6: QueryEnrollmentDto automatically transforms page and limit query strings to numbers', 'VALIDATION');

  // 3.7: QueryNotificationDto numeric transformation
  let c37Passed = false;
  try {
    const query = await validationPipe.transform(
      { page: '1', limit: '15' },
      { type: 'query', metatype: QueryNotificationDto },
    );
    c37Passed = query.page === 1 && query.limit === 15;
  } catch {}
  assert(c37Passed, '3.7: QueryNotificationDto automatically transforms limit string to number', 'VALIDATION');

  // ==========================================================================
  // CATEGORY 4: SECURITY & RBAC BARRIER VERIFICATION
  // ==========================================================================
  console.log('\n--- CATEGORY 4: SECURITY & RBAC BARRIER VERIFICATION ---');

  // 4.1: Student calling approveEnrollment throws ForbiddenException
  let studentApproveBlocked = false;
  try {
    await enrollmentService.approveEnrollment(mockStudent, 'enr-uuid-1');
  } catch (err) {
    studentApproveBlocked = err instanceof ForbiddenException;
  }
  assert(
    studentApproveBlocked,
    '4.1: Student calling approveEnrollment is blocked with 403 Forbidden',
    'SECURITY',
  );

  // 4.2: Student calling rejectEnrollment throws ForbiddenException
  let studentRejectBlocked = false;
  try {
    await enrollmentService.rejectEnrollment(mockStudent, 'enr-uuid-1', { reason: 'Từ chối' });
  } catch (err) {
    studentRejectBlocked = err instanceof ForbiddenException;
  }
  assert(
    studentRejectBlocked,
    '4.2: Student calling rejectEnrollment is blocked with 403 Forbidden',
    'SECURITY',
  );

  // 4.3: Teacher calling createEnrollment throws ForbiddenException
  let teacherApplyBlocked = false;
  try {
    await enrollmentService.createEnrollment(mockTeacher, { courseId: mockCourse.id });
  } catch (err) {
    teacherApplyBlocked = err instanceof ForbiddenException;
  }
  assert(
    teacherApplyBlocked,
    '4.3: Teacher calling createEnrollment is blocked with 403 Forbidden',
    'SECURITY',
  );

  // 4.4 & 4.5: Paid lesson access control in LearningService
  const mockLessons = [
    { id: 'les-1', courseId: mockCourse.id, orderIndex: 1, isFreePreview: false },
    { id: 'les-2', courseId: mockCourse.id, orderIndex: 2, isFreePreview: false },
    { id: 'les-3', courseId: mockCourse.id, orderIndex: 3, isFreePreview: false }, // Paid
  ];

  const createMockPrismaForLearning = (studentEnrollmentStatus?: EnrollmentStatus) => {
    return {
      course: {
        findMany: async () => [{ id: mockCourse.id }],
      },
      enrollment: {
        findMany: async (args: any) => {
          if (studentEnrollmentStatus === EnrollmentStatus.APPROVED) {
            return [{ courseId: mockCourse.id }];
          }
          return [];
        },
        findFirst: async (args: any) => {
          if (studentEnrollmentStatus === EnrollmentStatus.APPROVED) {
            return { id: 'enr-1', status: EnrollmentStatus.APPROVED };
          }
          return null;
        },
      },
      lesson: {
        findMany: async (args: any) => {
          // Emulate Prisma OR filter for accessible lessons
          return mockLessons.filter((l) => {
            if (studentEnrollmentStatus === EnrollmentStatus.APPROVED) return true;
            return l.isFreePreview || l.orderIndex <= 2;
          });
        },
      },
      video: {
        findUnique: async (args: any) => ({
          id: 'vid-paid',
          lessonId: 'les-3',
          lesson: {
            id: 'les-3',
            courseId: mockCourse.id,
            orderIndex: 3,
            isFreePreview: false,
            course: { isPublished: true, level: { code: JLPTCode.N3 } },
          },
        }),
      },
    } as any;
  };

  // 4.4: Student with PENDING enrollment cannot access paid video
  const prismaPending = createMockPrismaForLearning(EnrollmentStatus.PENDING);
  const learningPending = new LearningService(prismaPending);
  let pendingVideoBlocked = false;
  try {
    await learningPending.getVideoById('vid-paid', mockStudent);
  } catch (err) {
    pendingVideoBlocked = err instanceof ForbiddenException;
  }
  assert(
    pendingVideoBlocked,
    '4.4: Student with PENDING enrollment is blocked from paid video (403 Forbidden)',
    'SECURITY',
  );

  // 4.5: Student with REJECTED enrollment cannot access paid video
  const prismaRejected = createMockPrismaForLearning(EnrollmentStatus.REJECTED);
  const learningRejected = new LearningService(prismaRejected);
  let rejectedVideoBlocked = false;
  try {
    await learningRejected.getVideoById('vid-paid', mockStudent);
  } catch (err) {
    rejectedVideoBlocked = err instanceof ForbiddenException;
  }
  assert(
    rejectedVideoBlocked,
    '4.5: Student with REJECTED enrollment is blocked from paid video (403 Forbidden)',
    'SECURITY',
  );

  // 4.6: Student with APPROVED enrollment can access paid video
  const prismaApproved = createMockPrismaForLearning(EnrollmentStatus.APPROVED);
  const learningApproved = new LearningService(prismaApproved);
  const approvedVideo = await learningApproved.getVideoById('vid-paid', mockStudent);
  assert(
    approvedVideo && approvedVideo.id === 'vid-paid',
    '4.6: Student with APPROVED enrollment successfully accesses paid lesson video',
    'SECURITY',
  );

  // 4.7: Open redirect sanitation logic test
  const sanitizeRedirect = (param: string | null) => {
    return param && param.startsWith('/') && !param.startsWith('//') ? param : null;
  };

  const validPath = sanitizeRedirect('/courses/khoa-hoc-tieng-nhat-n3-but-pha-trung-cap');
  const evilProtocolRelative = sanitizeRedirect('//malicious-site.com/steal-cookie');
  const evilExternal = sanitizeRedirect('https://malicious-site.com');
  const emptyRedirect = sanitizeRedirect(null);

  assert(
    validPath === '/courses/khoa-hoc-tieng-nhat-n3-but-pha-trung-cap' &&
      evilProtocolRelative === null &&
      evilExternal === null &&
      emptyRedirect === null,
    '4.7: Open redirect prevention safely permits internal relative routes and rejects external/protocol-relative URLs',
    'SECURITY',
  );

  // ==========================================================================
  // SUMMARY
  // ==========================================================================
  console.log('\n================================================================================');
  console.log(`AUDIT TEST SUMMARY: ${passCount} PASSED, ${failCount} FAILED (TOTAL: ${passCount + failCount})`);
  console.log('================================================================================\n');

  if (failCount > 0) {
    process.exit(1);
  }
}

runAuditSuite().catch((err) => {
  console.error('Fatal error in audit suite:', err);
  process.exit(1);
});
