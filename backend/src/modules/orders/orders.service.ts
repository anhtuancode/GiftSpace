import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrderStatus, Role } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { generateOrderCode } from '../../common/utils/generate.util';

@Injectable()
export class OrderService {
  constructor(private readonly prisma: PrismaService) {}

  // 1. CREATE: Tạo đơn hàng mới
  async create(userId: string, dto: CreateOrderDto) {
    // Kiểm tra sản phẩm có tồn tại và đang bán không
    const asset = await this.prisma.asset.findUnique({
      where: { id: dto.assetId },
    });

    if (!asset || !asset.isPublished) {
      throw new NotFoundException('Sản phẩm không tồn tại hoặc đã ngừng cung cấp');
    }

    const originalAmount = asset.price;
    let discountAmount = new Decimal(0);
    let appliedCouponId: string | null = null;

    // Kiểm tra mã giảm giá (nếu có gửi lên)
    if (dto.couponCode) {
      const coupon = await this.prisma.coupon.findUnique({
        where: { code: dto.couponCode.toUpperCase() },
      });

      if (
        coupon &&
        coupon.isActive &&
        (!coupon.expiresAt || coupon.expiresAt > new Date()) &&
        (!coupon.maxUses || coupon.usedCount < coupon.maxUses)
      ) {
        appliedCouponId = coupon.id;
        if (coupon.discountType === 'PERCENTAGE') {
          discountAmount = originalAmount.mul(coupon.discountValue).div(100);
        } else {
          discountAmount = coupon.discountValue;
        }

        // Không cho tiền giảm lớn hơn giá trị đơn
        if (discountAmount.gt(originalAmount)) {
          discountAmount = originalAmount;
        }

        // Tăng lượt sử dụng mã
        await this.prisma.coupon.update({
          where: { id: coupon.id },
          data: { usedCount: { increment: 1 } },
        });
      }
    }

    const totalAmount = originalAmount.sub(discountAmount);

    // Đảm bảo mã đơn là duy nhất
    let orderCode = generateOrderCode();
    let isExisted = await this.prisma.order.findUnique({ where: { orderCode } });
    while (isExisted) {
      orderCode = generateOrderCode();
      isExisted = await this.prisma.order.findUnique({ where: { orderCode } });
    }

    // Giao dịch tạo đơn và tăng số lượt mua của sản phẩm
    const [order] = await this.prisma.$transaction([
      this.prisma.order.create({
        data: {
          orderCode,
          userId,
          assetId: asset.id,
          couponId: appliedCouponId,
          customerName: dto.customerName,
          customerPhone: dto.customerPhone,
          customerEmail: dto.customerEmail,
          customerNote: dto.customerNote,
          originalAmount,
          discountAmount,
          totalAmount,
          paymentMethod: dto.paymentMethod || 'VIETQR',
          status: OrderStatus.NEW_REQUEST,
        },
        include: {
          asset: {
            select: {
              id: true,
              title: true,
              slug: true,
              thumbnailUrl: true,
            },
          },
        },
      }),
      this.prisma.asset.update({
        where: { id: asset.id },
        data: { ordersCount: { increment: 1 } },
      }),
    ]);

    return order;
  }

  // 2. READ ALL: Lấy danh sách đơn (Admin lấy hết, User chỉ lấy đơn của mình)
  async findAll(userId: string, userRole: Role, status?: OrderStatus, search?: string) {
    const where: any = {};

    // Nếu không phải ADMIN -> Bắt buộc chỉ lấy đơn của user đó
    if (userRole !== Role.ADMIN) {
      where.userId = userId;
    }

    if (status) {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { orderCode: { contains: search } },
        { customerName: { contains: search } },
        { customerPhone: { contains: search } },
        { customerEmail: { contains: search } },
      ];
    }

    return this.prisma.order.findMany({
      where,
      include: {
        asset: {
          select: {
            id: true,
            title: true,
            slug: true,
            thumbnailUrl: true,
            price: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // 3. READ ONE: Chi tiết 1 đơn
  async findOne(id: string, userId: string, userRole: Role) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        asset: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException(`Không tìm thấy đơn hàng với ID: ${id}`);
    }

    // Kiểm tra quyền: không phải Admin và không phải chủ đơn -> Chặn
    if (userRole !== Role.ADMIN && order.userId !== userId) {
      throw new BadRequestException('Bạn không có quyền truy cập đơn hàng này');
    }

    return order;
  }

  // 4. UPDATE: Cập nhật đơn hàng (Chỉ Admin)
  async update(id: string, dto: UpdateOrderDto) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) {
      throw new NotFoundException(`Không tìm thấy đơn hàng với ID: ${id}`);
    }

    return this.prisma.order.update({
      where: { id },
      data: {
        ...(dto.status && { status: dto.status }),
        ...(dto.adminNote !== undefined && { adminNote: dto.adminNote }),
        ...(dto.resultUrl !== undefined && { resultUrl: dto.resultUrl }),
        ...(dto.totalAmount !== undefined && { totalAmount: new Decimal(dto.totalAmount) }),
      },
      include: {
        asset: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });
  }

  // 5. DELETE: Xóa đơn hàng (Chỉ Admin)
  async remove(id: string) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) {
      throw new NotFoundException(`Không tìm thấy đơn hàng với ID: ${id}`);
    }

    return this.prisma.order.delete({
      where: { id },
    });
  }


  async getMyOrders(userId: string, query: { category?: string; keyword?: string }) {
    const { category, keyword } = query;

    const where: any = {
      userId,
      status: OrderStatus.COMPLETED, // Chỉ hiển thị đơn hàng đã mua hoàn tất
    };

    if (category && category !== 'ALL') {
      where.asset = { category };
    }

    if (keyword) {
      where.OR = [
        { orderCode: { contains: keyword } },
        { asset: { title: { contains: keyword } } },
      ];
    }

    const [orders, allUserOrders] = await Promise.all([
      this.prisma.order.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        include: {
          asset: {
            select: {
              id: true,
              slug: true,
              title: true,
              category: true,
              thumbnailUrl: true,
              techStack: true,
              webDemoUrl: true,
              price: true,
            },
          },
        },
      }),

      // Đếm số lượng theo danh mục phục vụ thanh Tab
      this.prisma.order.findMany({
        where: { userId, status: OrderStatus.COMPLETED },
        select: { asset: { select: { category: true } } },
      }),
    ]);

    const categoryCounts: Record<string, number> = { ALL: allUserOrders.length };
    for (const ord of allUserOrders) {
      const cat = ord.asset?.category;
      if (cat) categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    }

    return {
      categoryCounts,
      data: orders.map((o) => ({
        id: o.id,
        orderCode: o.orderCode,
        totalAmount: Number(o.totalAmount),
        status: o.status,
        statusLabel: 'ĐÃ HOÀN TẤT',
        createdAt: o.createdAt,
        resultUrl: o.resultUrl, // Link website hoàn thiện bàn giao
        asset: o.asset ? { ...o.asset, price: Number(o.asset.price) } : null,
      })),
    };
  }
}