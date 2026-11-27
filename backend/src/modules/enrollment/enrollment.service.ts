import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import {
  User,
  Role,
  EnrollmentStatus,
  EnrollmentAction,
  NotificationType,
  Prisma,
} from '@prisma/client';
import {
  CreateEnrollmentDto,
  ApproveEnrollmentDto,
  RejectEnrollmentDto,
  QueryEnrollmentDto,
} from './dto/enrollment.dto';

@Injectable()
export class EnrollmentService {
  constructor(private readonly prisma: PrismaService) {}

  // ============================================================================
  // STUDENT APIS
  // ============================================================================

  /**
   * Submit an enrollment request for a course (or reapply after rejection)
   */
  async createEnrollment(student: User, dto: CreateEnrollmentDto) {
    // 1. Defense-in-depth: Role verification
    if (student.role !== Role.STUDENT) {
      throw new ForbiddenException(
        'Chỉ tài khoản học viên (STUDENT) mới có quyền gửi yêu cầu đăng ký lớp học.',
      );
    }

    if (!dto.notes || !dto.notes.trim()) {
      throw new BadRequestException('Vui lòng nhập lý do đăng ký khóa học.');
    }

    // 2. Validate course existence and publication status
    const course = typeof this.prisma.course.findFirst === 'function'
      ? await this.prisma.course.findFirst({
          where: {
            OR: [
              { id: dto.courseId },
              { slug: dto.courseId },
            ],
          },
          include: { teacher: true },
        })
      : await this.prisma.course.findUnique({
          where: { id: dto.courseId },
          include: { teacher: true },
        });

    if (!course) {
      throw new NotFoundException('Khóa học không tồn tại trong hệ thống.');
    }

    if (!course.isPublished) {
      throw new BadRequestException(
        'Khóa học hiện đang đóng ghi danh hoặc chưa được mở đăng ký.',
      );
    }

    const resolvedCourseId = course.id;

    // 3. Check for existing enrollment record
    const existing = await this.prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId: student.id,
          courseId: resolvedCourseId,
        },
      },
    });

    // 4. Handle State Machine & Conflict Rules
    if (existing) {
      if (existing.status === EnrollmentStatus.APPROVED) {
        throw new BadRequestException(
          'Bạn đã được duyệt tham gia lớp học này rồi.',
        );
      }

      if (existing.status === EnrollmentStatus.PENDING) {
        throw new ConflictException(
          'Đơn đăng ký lớp học của bạn đang được Thầy xem xét. Vui lòng kiên nhẫn chờ đợi.',
        );
      }

      if (existing.status === EnrollmentStatus.REJECTED) {
        // REAPPLY: Update existing record, increment counter, insert immutable audit log
        return this.prisma.$transaction(async (tx) => {
          const updated = await tx.enrollment.update({
            where: { id: existing.id },
            data: {
              status: EnrollmentStatus.PENDING,
              appliedAt: new Date(),
              notes: dto.notes?.trim() || null,
              reapplyCount: { increment: 1 },
              rejectionReason: null,
              reviewedAt: null,
              reviewedBy: null,
            },
            include: {
              course: {
                select: {
                  id: true,
                  title: true,
                  slug: true,
                  price: true,
                },
              },
            },
          });

          // Insert immutable audit log (Append-Only)
          await tx.enrollmentLog.create({
            data: {
              enrollmentId: existing.id,
              studentEmailSnapshot: student.email,
              courseTitleSnapshot: course.title,
              action: EnrollmentAction.REAPPLIED,
              actorId: student.id,
              actorEmailSnapshot: student.email,
              reasonOrNote: dto.notes?.trim() || null,
              metadataJson: { reapplyCount: updated.reapplyCount },
            },
          });

          // Create notification for teacher
          if (course.teacherId) {
            await tx.notification.create({
              data: {
                userId: course.teacherId,
                type: NotificationType.ENROLLMENT_REQUEST,
                title: 'Yêu cầu đăng ký lại lớp học',
                message: `Học viên ${student.fullName} (${student.email}) đã nộp lại đơn đăng ký tham gia lớp "${course.title}".`,
                link: '/admin/students?tab=enrollments',
              },
            });
          }

          return {
            success: true,
            message:
              'Nộp lại đơn đăng ký lớp học thành công. Vui lòng chờ Thầy Hậu phê duyệt.',
            data: updated,
          };
        });
      }
    }

    // 5. Fresh Application (APPLIED)
    return this.prisma.$transaction(async (tx) => {
      const created = await tx.enrollment.create({
        data: {
          userId: student.id,
          courseId: resolvedCourseId,
          status: EnrollmentStatus.PENDING,
          notes: dto.notes?.trim() || null,
          appliedAt: new Date(),
          reapplyCount: 0,
        },
        include: {
          course: {
            select: {
              id: true,
              title: true,
              slug: true,
              price: true,
            },
          },
        },
      });

      // Insert immutable audit log (Append-Only)
      await tx.enrollmentLog.create({
        data: {
          enrollmentId: created.id,
          studentEmailSnapshot: student.email,
          courseTitleSnapshot: course.title,
          action: EnrollmentAction.APPLIED,
          actorId: student.id,
          actorEmailSnapshot: student.email,
          reasonOrNote: dto.notes?.trim() || null,
          metadataJson: { reapplyCount: 0 },
        },
      });

      // Create notification for teacher
      if (course.teacherId) {
        await tx.notification.create({
          data: {
            userId: course.teacherId,
            type: NotificationType.ENROLLMENT_REQUEST,
            title: 'Yêu cầu tham gia lớp mới',
            message: `Học viên ${student.fullName} (${student.email}) đã đăng ký tham gia lớp "${course.title}".`,
            link: '/admin/students?tab=enrollments',
          },
        });
      }

      return {
        success: true,
        message:
          'Nộp đơn đăng ký lớp học thành công. Vui lòng chờ Thầy Hậu phê duyệt.',
        data: created,
      };
    });
  }

  /**
   * Get all enrollments of the authenticated student
   */
  async getMyEnrollments(studentId: string, status?: EnrollmentStatus) {
    const where: Prisma.EnrollmentWhereInput = {
      userId: studentId,
      ...(status ? { status } : {}),
    };

    const enrollments = await this.prisma.enrollment.findMany({
      where,
      include: {
        course: {
          select: {
            id: true,
            title: true,
            slug: true,
            subtitle: true,
            price: true,
            badge: true,
            level: {
              select: {
                id: true,
                code: true,
                title: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      success: true,
      data: enrollments,
    };
  }

  /**
   * Get student's enrollment status for a specific course
   */
  async getMyEnrollmentForCourse(studentId: string, courseId: string) {
    const enrollment =
      typeof this.prisma.enrollment.findFirst === 'function'
        ? await this.prisma.enrollment.findFirst({
            where: {
              userId: studentId,
              OR: [
                { courseId },
                { course: { slug: courseId } },
              ],
            },
            include: {
              course: {
                select: {
                  id: true,
                  title: true,
                  slug: true,
                },
              },
            },
          })
        : await this.prisma.enrollment.findUnique({
            where: {
              userId_courseId: {
                userId: studentId,
                courseId,
              },
            },
            include: {
              course: {
                select: {
                  id: true,
                  title: true,
                  slug: true,
                },
              },
            },
          });

    if (!enrollment) {
      return {
        success: true,
        data: {
          isEnrolled: false,
          status: 'NOT_ENROLLED',
        },
      };
    }

    return {
      success: true,
      data: {
        isEnrolled: true,
        ...enrollment,
      },
    };
  }

  // ============================================================================
  // TEACHER APIS
  // ============================================================================

  /**
   * Get list of enrollment requests with filters, pagination and statistics
   */
  async getAdminEnrollments(query: QueryEnrollmentDto) {
    const page = query.page && query.page > 0 ? query.page : 1;
    const limit = query.limit && query.limit > 0 ? query.limit : 15;
    const skip = (page - 1) * limit;

    const where: Prisma.EnrollmentWhereInput = {};

    // 1. Status Filter
    if (query.status && query.status !== 'ALL') {
      if (
        query.status === EnrollmentStatus.PENDING ||
        query.status === EnrollmentStatus.APPROVED ||
        query.status === EnrollmentStatus.REJECTED
      ) {
        where.status = query.status as EnrollmentStatus;
      }
    } else if (!query.status) {
      // Default to PENDING if unspecified
      where.status = EnrollmentStatus.PENDING;
    }

    // 2. Course Filter
    if (query.courseId) {
      where.courseId = query.courseId;
    }

    // 3. Search Filter (student name, email, phone)
    if (query.search && query.search.trim()) {
      const search = query.search.trim();
      where.user = {
        OR: [
          { fullName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { phone: { contains: search, mode: 'insensitive' } },
        ],
      };
    }

    // 4. Parallel Query: Data, Total, and Status Breakdown Stats
    const [enrollments, totalItems, pendingCount, approvedCount, rejectedCount] =
      await Promise.all([
        this.prisma.enrollment.findMany({
          where,
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                email: true,
                phone: true,
                avatarUrl: true,
                profile: {
                  select: {
                    targetLevel: true,
                    currentLevel: true,
                  },
                },
              },
            },
            course: {
              select: {
                id: true,
                title: true,
                slug: true,
                price: true,
                level: {
                  select: {
                    code: true,
                    title: true,
                  },
                },
              },
            },
            reviewer: {
              select: {
                id: true,
                fullName: true,
                email: true,
              },
            },
          },
          orderBy: { appliedAt: 'desc' },
          skip,
          take: limit,
        }),
        this.prisma.enrollment.count({ where }),
        this.prisma.enrollment.count({ where: { status: EnrollmentStatus.PENDING } }),
        this.prisma.enrollment.count({ where: { status: EnrollmentStatus.APPROVED } }),
        this.prisma.enrollment.count({ where: { status: EnrollmentStatus.REJECTED } }),
      ]);

    const totalPages = Math.ceil(totalItems / limit) || 1;

    return {
      success: true,
      data: enrollments,
      pagination: {
        page,
        limit,
        totalItems,
        totalPages,
      },
      stats: {
        pendingCount,
        approvedCount,
        rejectedCount,
        totalCount: pendingCount + approvedCount + rejectedCount,
      },
    };
  }

  /**
   * Get single enrollment details including complete immutable audit history
   */
  async getAdminEnrollmentDetail(id: string) {
    const enrollment = await this.prisma.enrollment.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            avatarUrl: true,
            isActive: true,
            createdAt: true,
            profile: true,
          },
        },
        course: {
          select: {
            id: true,
            title: true,
            slug: true,
            price: true,
            description: true,
            level: {
              select: {
                code: true,
                title: true,
              },
            },
          },
        },
        reviewer: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        logs: {
          orderBy: { createdAt: 'asc' },
          include: {
            actor: {
              select: {
                id: true,
                fullName: true,
                email: true,
                role: true,
              },
            },
          },
        },
      },
    });

    if (!enrollment) {
      throw new NotFoundException('Không tìm thấy đơn đăng ký lớp học.');
    }

    return {
      success: true,
      data: enrollment,
    };
  }

  /**
   * Get immutable audit history for an enrollment
   */
  async getAdminEnrollmentHistory(id: string) {
    const enrollment = await this.prisma.enrollment.findUnique({
      where: { id },
      select: { id: true, userId: true, courseId: true, status: true },
    });

    if (!enrollment) {
      throw new NotFoundException('Không tìm thấy đơn đăng ký lớp học.');
    }

    const logs = await this.prisma.enrollmentLog.findMany({
      where: { enrollmentId: id },
      orderBy: { createdAt: 'asc' },
      include: {
        actor: {
          select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
          },
        },
      },
    });

    return {
      success: true,
      data: logs,
    };
  }

  /**
   * Approve student enrollment into course
   */
  async approveEnrollment(teacher: User, id: string, dto?: ApproveEnrollmentDto) {
    // 1. Role verification
    if (teacher.role !== Role.TEACHER) {
      throw new ForbiddenException(
        'Chỉ giáo viên (TEACHER) mới có quyền phê duyệt đơn đăng ký lớp học.',
      );
    }

    // 2. Query target enrollment
    const enrollment = await this.prisma.enrollment.findUnique({
      where: { id },
      include: { user: true, course: true },
    });

    if (!enrollment) {
      throw new NotFoundException('Không tìm thấy đơn đăng ký lớp học.');
    }

    // 3. Atomic Transaction: Update enrollment, insert audit log, send notification
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.enrollment.update({
        where: { id },
        data: {
          status: EnrollmentStatus.APPROVED,
          reviewedAt: new Date(),
          reviewedBy: teacher.id,
          rejectionReason: null,
        },
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
              phone: true,
            },
          },
          course: {
            select: {
              id: true,
              title: true,
              slug: true,
              price: true,
            },
          },
        },
      });

      // Insert immutable audit log (Append-Only)
      await tx.enrollmentLog.create({
        data: {
          enrollmentId: id,
          studentEmailSnapshot: enrollment.user.email,
          courseTitleSnapshot: enrollment.course.title,
          action: EnrollmentAction.APPROVED,
          actorId: teacher.id,
          actorEmailSnapshot: teacher.email,
          reasonOrNote:
            dto?.notes?.trim() || 'Thầy Hậu đã phê duyệt học viên vào lớp học.',
          metadataJson: { previousStatus: enrollment.status },
        },
      });

      // Create notification for student
      await tx.notification.create({
        data: {
          userId: enrollment.userId,
          type: NotificationType.ENROLLMENT_APPROVED,
          title: 'Đơn đăng ký lớp đã được phê duyệt! 🎉',
          message: `Chúc mừng bạn! Thầy Hậu đã duyệt bạn tham gia lớp "${enrollment.course.title}". Hãy bắt đầu học ngay!`,
          link: '/dashboard',
        },
      });

      return {
        success: true,
        message: 'Đã phê duyệt học viên vào lớp học thành công.',
        data: updated,
      };
    });
  }

  /**
   * Reject student enrollment with required reason
   */
  async rejectEnrollment(teacher: User, id: string, dto: RejectEnrollmentDto) {
    // 1. Role verification
    if (teacher.role !== Role.TEACHER) {
      throw new ForbiddenException(
        'Chỉ giáo viên (TEACHER) mới có quyền từ chối đơn đăng ký lớp học.',
      );
    }

    // 2. Reason validation
    if (!dto.reason || dto.reason.trim().length < 5) {
      throw new BadRequestException(
        'Vui lòng cung cấp lý do từ chối cụ thể (tối thiểu 5 ký tự).',
      );
    }

    // 3. Query target enrollment
    const enrollment = await this.prisma.enrollment.findUnique({
      where: { id },
      include: { user: true, course: true },
    });

    if (!enrollment) {
      throw new NotFoundException('Không tìm thấy đơn đăng ký lớp học.');
    }

    // 4. Atomic Transaction: Update enrollment, insert audit log, send notification
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.enrollment.update({
        where: { id },
        data: {
          status: EnrollmentStatus.REJECTED,
          rejectionReason: dto.reason.trim(),
          reviewedAt: new Date(),
          reviewedBy: teacher.id,
        },
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
              phone: true,
            },
          },
          course: {
            select: {
              id: true,
              title: true,
              slug: true,
              price: true,
            },
          },
        },
      });

      // Insert immutable audit log (Append-Only)
      await tx.enrollmentLog.create({
        data: {
          enrollmentId: id,
          studentEmailSnapshot: enrollment.user.email,
          courseTitleSnapshot: enrollment.course.title,
          action: EnrollmentAction.REJECTED,
          actorId: teacher.id,
          actorEmailSnapshot: teacher.email,
          reasonOrNote: dto.reason.trim(),
          metadataJson: { previousStatus: enrollment.status },
        },
      });

      // Create notification for student
      await tx.notification.create({
        data: {
          userId: enrollment.userId,
          type: NotificationType.ENROLLMENT_REJECTED,
          title: 'Thông báo về yêu cầu tham gia lớp học',
          message: `Yêu cầu vào lớp "${enrollment.course.title}" chưa được duyệt. Lý do: ${dto.reason.trim()}. Bạn có thể chỉnh sửa và nộp lại đơn.`,
          link: `/courses/${enrollment.course.slug}`,
        },
      });

      return {
        success: true,
        message: 'Đã từ chối đơn đăng ký lớp học thành công.',
        data: updated,
      };
    });
  }
}
