import {
  IsEnum,
  IsOptional,
  IsString,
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
}
