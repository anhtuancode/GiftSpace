// src/payment/dto/create-payment.dto.ts
import { IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';

export class CreatePaymentDto {
  @IsNumber()
  @Min(1000)
  amount: number;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsString()
  @IsNotEmpty()
  orderId: string; // ID đơn hàng nội bộ trong hệ thống DB của bạn
}