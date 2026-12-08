import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class ValidateCouponDto {
  @IsString({ message: 'Mã giảm giá phải là chuỗi ký tự' })
  @IsNotEmpty({ message: 'Vui lòng nhập mã giảm giá' })
  code: string;

  @IsUUID('4', { message: 'ID sản phẩm không hợp lệ' })
  @IsNotEmpty({ message: 'Thiếu thông tin sản phẩm' })
  assetId: string;
}
