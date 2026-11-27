import { IsNotEmpty, IsString, IsEnum, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { ProgressStatus } from '@prisma/client';

export class UpdateLessonProgressDto {
  @IsNotEmpty({ message: 'lessonId không được để trống' })
  @IsString({ message: 'lessonId phải là chuỗi hợp lệ' })
  lessonId: string;

  @IsNotEmpty({ message: 'status không được để trống' })
  @IsEnum(ProgressStatus, {
    message: 'status phải là NOT_STARTED, IN_PROGRESS hoặc COMPLETED',
  })
  status: ProgressStatus;

  @IsNotEmpty({ message: 'progressPercent không được để trống' })
  @Type(() => Number)
  @IsInt({ message: 'progressPercent phải là số nguyên' })
  @Min(0, { message: 'progressPercent phải từ 0 trở lên' })
  @Max(100, { message: 'progressPercent tối đa là 100' })
  progressPercent: number;
}
