import { IsNotEmpty, IsString } from 'class-validator';

export class GetVietQRDto {
  @IsString()
  @IsNotEmpty({ message: 'orderCode không được để trống' })
  orderCode: string;
}