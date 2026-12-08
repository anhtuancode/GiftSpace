import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DiscountType } from '@prisma/client';
import { PrismaService } from '../../core/prisma/prisma.service';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';

@Injectable()
export class CouponsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(search?: string) {
    const coupons = await this.prisma.coupon.findMany({
      where: search
        ? {
            OR: [
              { code: { contains: search.trim().toUpperCase() } },
              { description: { contains: search.trim() } },
            ],
          }
        : undefined,
      orderBy: { createdAt: 'desc' },
    });

    return coupons.map((c) => ({
      ...c,
      discountValue: Number(c.discountValue),
    }));
  }

  async findOne(id: string) {
    const coupon = await this.prisma.coupon.findUnique({ where: { id } });
    if (!coupon) {
      throw new NotFoundException(`Không tìm thấy mã giảm giá với ID: ${id}`);
    }
    return {
      ...coupon,
      discountValue: Number(coupon.discountValue),
    };
  }

  async create(dto: CreateCouponDto) {
    const normalizedCode = dto.code.trim().toUpperCase();
    const discountType = dto.discountType ?? DiscountType.FIXED;

    if (discountType === DiscountType.PERCENTAGE && dto.discountValue > 100) {
      throw new BadRequestException('Giá trị giảm theo phần trăm không được vượt quá 100%');
    }

    const existing = await this.prisma.coupon.findUnique({
      where: { code: normalizedCode },
    });
    if (existing) {
      throw new ConflictException(`Mã giảm giá "${normalizedCode}" đã tồn tại`);
    }

    const created = await this.prisma.coupon.create({
      data: {
        code: normalizedCode,
        description: dto.description?.trim() || null,
        discountType,
        discountValue: dto.discountValue,
        maxUses: dto.maxUses ?? null,
        expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
        isActive: dto.isActive ?? true,
      },
    });

    return {
      ...created,
      discountValue: Number(created.discountValue),
    };
  }

  async update(id: string, dto: UpdateCouponDto) {
    const existing = await this.prisma.coupon.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Không tìm thấy mã giảm giá với ID: ${id}`);
    }

    const normalizedCode = dto.code ? dto.code.trim().toUpperCase() : undefined;
    if (normalizedCode && normalizedCode !== existing.code) {
      const duplicate = await this.prisma.coupon.findUnique({
        where: { code: normalizedCode },
      });
      if (duplicate) {
        throw new ConflictException(`Mã giảm giá "${normalizedCode}" đã tồn tại`);
      }
    }

    const effectiveType = dto.discountType ?? existing.discountType;
    const effectiveValue =
      dto.discountValue !== undefined ? dto.discountValue : Number(existing.discountValue);

    if (effectiveType === DiscountType.PERCENTAGE && effectiveValue > 100) {
      throw new BadRequestException('Giá trị giảm theo phần trăm không được vượt quá 100%');
    }

    const updated = await this.prisma.coupon.update({
      where: { id },
      data: {
        ...(normalizedCode !== undefined && { code: normalizedCode }),
        ...(dto.description !== undefined && {
          description: dto.description ? dto.description.trim() : null,
        }),
        ...(dto.discountType !== undefined && { discountType: dto.discountType }),
        ...(dto.discountValue !== undefined && { discountValue: dto.discountValue }),
        ...(dto.maxUses !== undefined && { maxUses: dto.maxUses }),
        ...(dto.expiresAt !== undefined && {
          expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
        }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
    });

    return {
      ...updated,
      discountValue: Number(updated.discountValue),
    };
  }

  async toggleActive(id: string) {
    const existing = await this.prisma.coupon.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Không tìm thấy mã giảm giá với ID: ${id}`);
    }

    const updated = await this.prisma.coupon.update({
      where: { id },
      data: { isActive: !existing.isActive },
    });

    return {
      ...updated,
      discountValue: Number(updated.discountValue),
    };
  }

  async remove(id: string) {
    const existing = await this.prisma.coupon.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Không tìm thấy mã giảm giá với ID: ${id}`);
    }

    await this.prisma.coupon.delete({ where: { id } });
    return { deleted: true, id };
  }

  async validateCoupon(code: string, assetId: string) {
    const asset = await this.prisma.asset.findUnique({
      where: { id: assetId },
      select: { id: true, title: true, price: true, isPublished: true },
    });

    if (!asset || !asset.isPublished) {
      throw new NotFoundException('Sản phẩm không tồn tại hoặc đã ngừng cung cấp');
    }

    const normalizedCode = code.trim().toUpperCase();
    const coupon = await this.prisma.coupon.findUnique({
      where: { code: normalizedCode },
    });

    if (!coupon) {
      throw new BadRequestException(`Mã giảm giá "${normalizedCode}" không tồn tại`);
    }

    if (!coupon.isActive) {
      throw new BadRequestException(`Mã giảm giá "${normalizedCode}" hiện đang tạm ngưng hoạt động`);
    }

    if (coupon.expiresAt && coupon.expiresAt <= new Date()) {
      throw new BadRequestException(`Mã giảm giá "${normalizedCode}" đã hết hạn sử dụng`);
    }

    if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
      throw new BadRequestException(`Mã giảm giá "${normalizedCode}" đã hết lượt sử dụng`);
    }

    const originalAmount = Number(asset.price);
    const discountValue = Number(coupon.discountValue);
    let discountAmount =
      coupon.discountType === DiscountType.PERCENTAGE
        ? (originalAmount * discountValue) / 100
        : discountValue;

    if (discountAmount > originalAmount) {
      discountAmount = originalAmount;
    }

    discountAmount = Math.round(discountAmount * 100) / 100;
    const finalAmount = Math.round((originalAmount - discountAmount) * 100) / 100;

    return {
      valid: true,
      code: coupon.code,
      description: coupon.description,
      discountType: coupon.discountType,
      discountValue,
      originalAmount,
      discountAmount,
      finalAmount,
    };
  }
}
