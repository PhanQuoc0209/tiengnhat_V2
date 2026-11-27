import { Controller, Get, Put, Body, UseGuards } from '@nestjs/common';
import { StudentService } from './student.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/roles.decorator';
import { User, JLPTCode } from '@prisma/client';

@UseGuards(JwtAuthGuard)
@Controller('student')
export class StudentController {
  constructor(private readonly studentService: StudentService) {}

  @Get('dashboard')
  async getDashboard(@CurrentUser() user: User) {
    return this.studentService.getDashboard(user.id);
  }

  @Get('analytics')
  async getAnalytics(@CurrentUser() user: User) {
    return this.studentService.getAnalytics(user.id);
  }

  @Put('profile')
  async updateProfile(
    @CurrentUser() user: User,
    @Body()
    dto: {
      fullName?: string;
      phone?: string;
      targetLevel?: JLPTCode;
      dailyGoalMinutes?: number;
    },
  ) {
    return this.studentService.updateProfile(user.id, dto);
  }
}
