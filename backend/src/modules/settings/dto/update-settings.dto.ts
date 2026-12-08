import { IsEmail, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateSettingsDto {
  @IsOptional()
  @IsString({ message: 'Tên thương hiệu phải là chuỗi ký tự' })
  brandName?: string;

  @IsOptional()
  @IsString({ message: 'Số điện thoại Zalo phải là chuỗi ký tự' })
  zaloPhone?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Email liên hệ không đúng định dạng' })
  contactEmail?: string;

  @IsOptional()
  @IsString({ message: 'Tên miền hiển thị phải là chuỗi ký tự' })
  siteDomain?: string;

  @IsOptional()
  @IsString({ message: 'Mã ngân hàng phải là chuỗi ký tự' })
  bankId?: string;

  @IsOptional()
  @IsString({ message: 'Số tài khoản ngân hàng phải là chuỗi ký tự' })
  bankAccountNo?: string;

  @IsOptional()
  @IsString({ message: 'Tên chủ tài khoản phải là chuỗi ký tự' })
  bankAccountName?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Tỷ giá USD/VND phải là số' })
  @Min(1000, { message: 'Tỷ giá USD/VND không hợp lệ' })
  usdToVndRate?: number;
}
