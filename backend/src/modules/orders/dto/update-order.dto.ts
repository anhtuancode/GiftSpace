import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Min,
} from 'class-validator';
import { OrderStatus } from '@prisma/client';

export class UpdateOrderDto {
  @IsEnum(OrderStatus)
  @IsOptional()
  status?: OrderStatus;

  @IsString()
  @IsOptional()
  adminNote?: string;

  @IsString()
  @IsOptional()
  resultUrl?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  totalAmount?: number;
}