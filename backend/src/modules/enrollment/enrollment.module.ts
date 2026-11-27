import { Module } from '@nestjs/common';
import { PrismaModule } from '@/prisma/prisma.module';
import { EnrollmentService } from './enrollment.service';
import { EnrollmentController } from './enrollment.controller';
import { AdminEnrollmentController } from './admin-enrollment.controller';

@Module({
  imports: [PrismaModule],
  controllers: [EnrollmentController, AdminEnrollmentController],
  providers: [EnrollmentService],
  exports: [EnrollmentService],
})
export class EnrollmentModule {}
