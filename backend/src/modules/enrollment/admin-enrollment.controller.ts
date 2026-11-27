import {
  Controller,
  Get,
  Put,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { EnrollmentService } from './enrollment.service';
import { JwtAuthGuard, RolesGuard } from '../auth/jwt-auth.guard';
import { Roles, CurrentUser } from '../auth/roles.decorator';
import { User, Role } from '@prisma/client';
import {
  QueryEnrollmentDto,
  ApproveEnrollmentDto,
  RejectEnrollmentDto,
} from './dto/enrollment.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.TEACHER)
@Controller('admin/enrollments')
export class AdminEnrollmentController {
  constructor(private readonly enrollmentService: EnrollmentService) {}

  /**
   * GET /api/admin/enrollments
   * Teacher retrieves list of enrollments with filters, pagination, and counts
   */
  @Get()
  async getEnrollments(@Query() query: QueryEnrollmentDto) {
    return this.enrollmentService.getAdminEnrollments(query);
  }

  /**
   * GET /api/admin/enrollments/:id
   * Teacher views full enrollment detail with complete immutable audit trail
   */
  @Get(':id')
  async getEnrollmentDetail(@Param('id') id: string) {
    return this.enrollmentService.getAdminEnrollmentDetail(id);
  }

  /**
   * GET /api/admin/enrollments/:id/history
   * Teacher views complete immutable audit trail of enrollment
   */
  @Get(':id/history')
  async getEnrollmentHistory(@Param('id') id: string) {
    return this.enrollmentService.getAdminEnrollmentHistory(id);
  }

  /**
   * PUT /api/admin/enrollments/:id/approve & PATCH /api/admin/enrollments/:id/approve
   * Teacher approves enrollment into course
   */
  @Put(':id/approve')
  async approveEnrollment(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: ApproveEnrollmentDto,
  ) {
    return this.enrollmentService.approveEnrollment(user, id, dto);
  }

  @Patch(':id/approve')
  async patchApproveEnrollment(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: ApproveEnrollmentDto,
  ) {
    return this.enrollmentService.approveEnrollment(user, id, dto);
  }

  /**
   * PUT /api/admin/enrollments/:id/reject & PATCH /api/admin/enrollments/:id/reject
   * Teacher rejects enrollment with mandatory reason
   */
  @Put(':id/reject')
  async rejectEnrollment(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: RejectEnrollmentDto,
  ) {
    return this.enrollmentService.rejectEnrollment(user, id, dto);
  }

  @Patch(':id/reject')
  async patchRejectEnrollment(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: RejectEnrollmentDto,
  ) {
    return this.enrollmentService.rejectEnrollment(user, id, dto);
  }
}
