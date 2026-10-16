// backend/src/modules/assets/dto/create-asset.dto.ts
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsArray,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateAssetDto {
  @IsString()
  @IsNotEmpty({ message: 'Tên sản phẩm không được để trống' })
  title: string;

  @IsOptional()
  @IsString()
  slug?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  @IsNotEmpty()
  category: string;

  @IsOptional()
  @IsArray()
  techStack?: string[];

  @IsString()
  @IsNotEmpty({ message: 'Ảnh thumbnail là bắt buộc' })
  thumbnailUrl: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  originalPrice: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  price: number;

  @IsOptional()
  @IsString()
  webDemoUrl?: string;

  @IsOptional()
  @IsString()
  mobileDemoUrl?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  mobilePerfScore?: number;

  @IsOptional()
  @IsString()
  interactiveSpeed?: string;

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;
}