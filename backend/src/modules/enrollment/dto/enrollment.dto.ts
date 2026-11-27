import {
  IsNotEmpty,
  IsString,
  IsOptional,
  IsUUID,
  IsEnum,
  MinLength,
  MaxLength,
  IsInt,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { EnrollmentStatus } from '@prisma/client';

export class CreateEnrollmentDto {
  @IsNotEmpty({ message: 'courseId không được để trống' })
  @IsString({ message: 'courseId phải là chuỗi hợp lệ' })
  courseId: string;

  @IsNotEmpty({ message: 'Lý do đăng ký khóa học không được để trống' })
  @IsString({ message: 'Lý do đăng ký phải là chuỗi ký tự' })
  @MinLength(3, { message: 'Lý do đăng ký tối thiểu 3 ký tự' })
  @MaxLength(1000, { message: 'Ghi chú tối đa 1000 ký tự' })
  notes: string;
}

export class ApproveEnrollmentDto {
  @IsOptional()
  @IsString({ message: 'Ghi chú phê duyệt phải là chuỗi ký tự' })
  @MaxLength(500, { message: 'Ghi chú phê duyệt tối đa 500 ký tự' })
  notes?: string;
}

export class RejectEnrollmentDto {
  @IsNotEmpty({ message: 'Lý do từ chối không được để trống' })
  @IsString({ message: 'Lý do từ chối phải là chuỗi ký tự' })
  @MinLength(5, { message: 'Lý do từ chối tối thiểu 5 ký tự' })
  @MaxLength(500, { message: 'Lý do từ chối tối đa 500 ký tự' })
  reason: string;
}

export class QueryEnrollmentDto {
  @IsOptional()
  @IsString()
  status?: string; // 'PENDING' | 'APPROVED' | 'REJECTED' | 'ALL'

  @IsOptional()
  @IsUUID(undefined, { message: 'courseId lọc phải là UUID hợp lệ' })
  courseId?: string;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Trang phải là số nguyên' })
  @Min(1, { message: 'Trang tối thiểu là 1' })
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Số lượng mục trên trang phải là số nguyên' })
  @Min(1, { message: 'Số lượng mục tối thiểu là 1' })
  @Max(100, { message: 'Số lượng mục tối đa là 100' })
  limit?: number = 15;
}

export class QueryMyEnrollmentDto {
  @IsOptional()
  @IsEnum(EnrollmentStatus, { message: 'status phải là PENDING, APPROVED hoặc REJECTED' })
  status?: EnrollmentStatus;
}
