import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { EnrollmentService } from './enrollment.service';
import { JwtAuthGuard, RolesGuard } from '../auth/jwt-auth.guard';
import { Roles, CurrentUser } from '../auth/roles.decorator';
import { User, Role } from '@prisma/client';
import { CreateEnrollmentDto, QueryMyEnrollmentDto } from './dto/enrollment.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('enrollments')
export class EnrollmentController {
  constructor(private readonly enrollmentService: EnrollmentService) {}

  /**
   * POST /api/enrollments
   * Student submits an enrollment request
   */
  @Post()
  @Roles(Role.STUDENT)
  async createEnrollment(
    @CurrentUser() user: User,
    @Body() dto: CreateEnrollmentDto,
  ) {
    return this.enrollmentService.createEnrollment(user, dto);
  }

  /**
   * GET /api/enrollments/my
   * Student retrieves all their course enrollments
   */
  @Get('my')
  @Roles(Role.STUDENT)
  async getMyEnrollments(
    @CurrentUser() user: User,
    @Query() query: QueryMyEnrollmentDto,
  ) {
    return this.enrollmentService.getMyEnrollments(user.id, query.status);
  }

  /**
   * GET /api/enrollments/my/:courseId
   * Student checks their status for a specific course
   */
  @Get('my/:courseId')
  @Roles(Role.STUDENT)
  async getMyEnrollmentForCourse(
    @CurrentUser() user: User,
    @Param('courseId') courseId: string,
  ) {
    return this.enrollmentService.getMyEnrollmentForCourse(user.id, courseId);
  }
}
