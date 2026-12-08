import { IsNotEmpty, IsString } from 'class-validator';

export class ExchangeOAuthCodeDto {
  @IsString({ message: 'Mã xác thực OAuth phải là chuỗi ký tự' })
  @IsNotEmpty({ message: 'Mã xác thực OAuth không được để trống' })
  code: string;
}
