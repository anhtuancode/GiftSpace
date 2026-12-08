// src/payment/dto/approve-payment.dto.ts
import { IsNotEmpty, IsString } from 'class-validator';

export class ApprovePaymentDto {
  @IsString()
  @IsNotEmpty()
  orderCode: string;
}