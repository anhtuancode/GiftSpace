import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { DiscountType } from '@prisma/client';

export class CreateCouponDto {
  @IsString({ message: 'Mã giảm giá phải là chuỗi ký tự' })
  @IsNotEmpty({ message: 'Mã giảm giá không được để trống' })
  @MaxLength(50, { message: 'Mã giảm giá tối đa 50 ký tự' })
  code: string;

  @IsOptional()
  @IsString({ message: 'Mô tả phải là chuỗi ký tự' })
  @MaxLength(255, { message: 'Mô tả tối đa 255 ký tự' })
  description?: string;

  @IsOptional()
  @IsEnum(DiscountType, { message: 'Loại giảm giá phải là PERCENTAGE hoặc FIXED' })
  discountType?: DiscountType;

  @Type(() => Number)
  @IsNumber({}, { message: 'Giá trị giảm giá phải là số' })
  @Min(0.01, { message: 'Giá trị giảm giá phải lớn hơn 0' })
  discountValue: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Số lượt sử dụng tối đa phải là số nguyên' })
  @Min(1, { message: 'Số lượt sử dụng tối đa phải lớn hơn hoặc bằng 1' })
  maxUses?: number | null;

  @IsOptional()
  @IsDateString({}, { message: 'Ngày hết hạn không đúng định dạng ISO 8601' })
  expiresAt?: string | null;

  @IsOptional()
  @IsBoolean({ message: 'Trạng thái kích hoạt phải là boolean' })
  isActive?: boolean;
}
