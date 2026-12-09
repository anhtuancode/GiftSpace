import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrderStatus, Role } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { generateOrderCode } from '../../common/utils/generate.util';

@Injectable()
export class OrderService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(OrderService.name);
  private readonly ORDER_EXPIRE_MS = 15 * 60 * 1000; // 15 phút chưa thanh toán -> Tự hủy khớp PayOS
  private cleanupTimer: NodeJS.Timeout | null = null;

  constructor(private readonly prisma: PrismaService) { }

  onModuleInit() {
    // Quét tự động mỗi 5 phút để hủy đơn NEW_REQUEST quá 30 phút và hoàn lại lượt Coupon
    this.cleanupTimer = setInterval(() => {
      this.cancelExpiredPendingOrders().catch((err) => {
        this.logger.warn(`Cleanup expired orders skipped: ${String(err)}`);
      });
    }, 5 * 60 * 1000);
    // Không chặn tiến trình Node/Jest thoát
    this.cleanupTimer.unref?.();
  }

  onModuleDestroy() {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
      this.cleanupTimer = null;
    }
  }

  /**
   * Tự động hủy các đơn hàng NEW_REQUEST quá hạn 30 phút chưa thanh toán và hoàn lại lượt Coupon (nếu có)
   */
  async cancelExpiredPendingOrders() {
    const cutoff = new Date(Date.now() - this.ORDER_EXPIRE_MS);
    const expiredOrders = await this.prisma.order.findMany({
      where: {
        status: OrderStatus.NEW_REQUEST,
        paidAt: null,
        createdAt: { lt: cutoff },
      },
      select: {
        id: true,
        orderCode: true,
        couponId: true,
        adminNote: true,
      },
    });

    if (expiredOrders.length === 0) return { cancelledCount: 0 };

    const txOps: any[] = [];
    for (const ord of expiredOrders) {
      const expireNote = '[Hệ thống] Tự động hủy phiên chờ quá hạn 15 phút chưa thanh toán';
      const mergedNote = ord.adminNote ? `${ord.adminNote}\n${expireNote}` : expireNote;

      txOps.push(
        this.prisma.order.update({
          where: { id: ord.id },
          data: {
            status: OrderStatus.CANCELLED,
            adminNote: mergedNote,
          },
        }),
      );

      if (ord.couponId) {
        txOps.push(
          this.prisma.coupon.updateMany({
            where: { id: ord.couponId, usedCount: { gt: 0 } },
            data: { usedCount: { decrement: 1 } },
          }),
        );
      }
    }

    await this.prisma.$transaction(txOps);
    this.logger.log(
      `Auto-cancelled ${expiredOrders.length} expired unpaid orders (>30m) and restored coupons.`,
    );
    return { cancelledCount: expiredOrders.length };
  }

  // 1. CREATE: Tạo đơn hàng mới
  async create(userId: string, dto: CreateOrderDto) {
    // Kiểm tra sản phẩm có tồn tại và đang bán không
    const asset = await this.prisma.asset.findUnique({
      where: { id: dto.assetId },
    });

    if (!asset || !asset.isPublished) {
      throw new NotFoundException('Sản phẩm không tồn tại hoặc đã ngừng cung cấp');
    }

    // Dọn các phiên chờ quét QR (chưa thanh toán) trước đó của cùng user & asset để tránh trùng đơn/kẹt coupon
    const stalePendingOrders = await this.prisma.order.findMany({
      where: {
        userId,
        assetId: asset.id,
        status: OrderStatus.NEW_REQUEST,
        paidAt: null,
      },
      select: { id: true, couponId: true, adminNote: true },
    });

    if (stalePendingOrders.length > 0) {
      const cleanupOps: any[] = [];
      for (const stale of stalePendingOrders) {
        cleanupOps.push(
          this.prisma.order.update({
            where: { id: stale.id },
            data: {
              status: OrderStatus.CANCELLED,
              adminNote: stale.adminNote
                ? `${stale.adminNote}\n[Hệ thống] Đóng phiên chờ cũ do khách tạo mã QR mới`
                : '[Hệ thống] Đóng phiên chờ cũ do khách tạo mã QR mới',
            },
          }),
        );
        if (stale.couponId) {
          cleanupOps.push(
            this.prisma.coupon.updateMany({
              where: { id: stale.couponId, usedCount: { gt: 0 } },
              data: { usedCount: { decrement: 1 } },
            }),
          );
        }
      }
      await this.prisma.$transaction(cleanupOps);
    }

    const originalAmount = asset.price;
    let discountAmount = new Decimal(0);
    let appliedCouponId: string | null = null;

    // Kiểm tra mã giảm giá (nếu có gửi lên) — throw BadRequestException rõ ràng nếu không hợp lệ
    if (dto.couponCode?.trim()) {
      const normalizedCode = dto.couponCode.trim().toUpperCase();
      const coupon = await this.prisma.coupon.findUnique({
        where: { code: normalizedCode },
      });

      if (!coupon) {
        throw new BadRequestException(`Mã giảm giá "${normalizedCode}" không tồn tại`);
      }

      if (!coupon.isActive) {
        throw new BadRequestException(
          `Mã giảm giá "${normalizedCode}" hiện đang tạm ngưng hoạt động`,
        );
      }

      if (coupon.expiresAt && coupon.expiresAt <= new Date()) {
        throw new BadRequestException(`Mã giảm giá "${normalizedCode}" đã hết hạn sử dụng`);
      }

      if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
        throw new BadRequestException(`Mã giảm giá "${normalizedCode}" đã hết lượt sử dụng`);
      }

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
    }

    const totalAmount = originalAmount.sub(discountAmount);

    // Đảm bảo mã đơn là duy nhất
    let orderCode = generateOrderCode();
    let isExisted = await this.prisma.order.findUnique({ where: { orderCode } });
    while (isExisted) {
      orderCode = generateOrderCode();
      isExisted = await this.prisma.order.findUnique({ where: { orderCode } });
    }

    // Chạy nguyên tử trong $transaction: tạo đơn + tăng coupon.usedCount (nếu có)
    // Không tăng asset.ordersCount ở bước NEW_REQUEST (chỉ tăng khi đơn chuyển COMPLETED)
    const txOps: any[] = [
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
    ];

    if (appliedCouponId) {
      txOps.push(
        this.prisma.coupon.update({
          where: { id: appliedCouponId },
          data: { usedCount: { increment: 1 } },
        }),
      );
    }

    const [order] = await this.prisma.$transaction(txOps);

    return order;
  }

  // Hủy phiên chờ quét QR trước khi thanh toán và hoàn lại Coupon ngay lập tức
  async cancelPendingOrder(orderCode: string, userId: string) {
    const order = await this.prisma.order.findUnique({
      where: { orderCode },
      select: {
        id: true,
        orderCode: true,
        userId: true,
        status: true,
        paidAt: true,
        couponId: true,
        adminNote: true,
      },
    });

    if (!order) {
      throw new NotFoundException(`Không tìm thấy phiên thanh toán #${orderCode}`);
    }

    if (order.userId !== userId) {
      throw new BadRequestException('Bạn không có quyền hủy phiên thanh toán này');
    }

    if (order.paidAt || order.status !== OrderStatus.NEW_REQUEST) {
      throw new BadRequestException(
        'Đơn hàng đã thanh toán hoặc đã kết thúc, không thể hủy phiên chờ',
      );
    }

    const cancelNote = '[Khách hàng] Hủy phiên chờ quét QR trước khi chuyển khoản';
    const txOps: any[] = [
      this.prisma.order.update({
        where: { id: order.id },
        data: {
          status: OrderStatus.CANCELLED,
          adminNote: order.adminNote ? `${order.adminNote}\n${cancelNote}` : cancelNote,
        },
      }),
    ];

    if (order.couponId) {
      txOps.push(
        this.prisma.coupon.updateMany({
          where: { id: order.couponId, usedCount: { gt: 0 } },
          data: { usedCount: { decrement: 1 } },
        }),
      );
    }

    await this.prisma.$transaction(txOps);
    return {
      cancelled: true,
      orderCode: order.orderCode,
      message: 'Đã hủy phiên chờ thanh toán và hoàn lại mã giảm giá (nếu có).',
    };
  }

  // 2. READ ALL: Chỉ hiển thị các đơn đã thanh toán thành công (khi nào chuyển tiền mới lên đơn hàng)
  async findAll(userId: string, userRole: Role, status?: OrderStatus, search?: string) {
    // Dọn dẹp các phiên chờ quá hạn 15p trước khi trả danh sách
    await this.cancelExpiredPendingOrders().catch(() => undefined);

    if (status === OrderStatus.NEW_REQUEST) {
      return [];
    }

    const where: any = {
      paidAt: { not: null },
      status: status ? status : { not: OrderStatus.NEW_REQUEST },
    };

    // Nếu không phải ADMIN -> Bắt buộc chỉ lấy đơn của user đó
    if (userRole !== Role.ADMIN) {
      where.userId = userId;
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

  // 4. UPDATE: Cập nhật trạng thái bàn giao (Chỉ Admin) — Chỉ cho cập nhật đơn đã thanh toán PayOS
  async update(id: string, dto: UpdateOrderDto) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) {
      throw new NotFoundException(`Không tìm thấy đơn hàng với ID: ${id}`);
    }

    if (!order.paidAt || order.status === OrderStatus.NEW_REQUEST) {
      throw new BadRequestException(
        'Đơn hàng chưa được PayOS xác nhận thanh toán, không thể cập nhật thủ công.',
      );
    }

    if (dto.status === OrderStatus.NEW_REQUEST) {
      throw new BadRequestException(
        'Không thể chuyển đơn hàng đã thanh toán về trạng thái chờ thanh toán.',
      );
    }

    const nextStatus = dto.status ?? order.status;
    const becomingCompleted =
      order.status !== OrderStatus.COMPLETED && nextStatus === OrderStatus.COMPLETED;
    const leavingCompleted =
      order.status === OrderStatus.COMPLETED && nextStatus !== OrderStatus.COMPLETED;

    const txOps: any[] = [
      this.prisma.order.update({
        where: { id },
        data: {
          ...(dto.status && { status: dto.status }),
          ...(dto.adminNote !== undefined && { adminNote: dto.adminNote }),
          ...(dto.resultUrl !== undefined && { resultUrl: dto.resultUrl }),
        },
        include: {
          asset: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      }),
    ];

    if (becomingCompleted) {
      txOps.push(
        this.prisma.asset.update({
          where: { id: order.assetId },
          data: { ordersCount: { increment: 1 } },
        }),
      );
    } else if (leavingCompleted) {
      txOps.push(
        this.prisma.asset.update({
          where: { id: order.assetId },
          data: { ordersCount: { decrement: 1 } },
        }),
      );
    }

    const [updatedOrder] = await this.prisma.$transaction(txOps);
    return updatedOrder;
  }

  // 5. DELETE: Xóa đơn hàng (Chỉ Admin) — Giảm ordersCount nếu đơn đã COMPLETED
  async remove(id: string) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) {
      throw new NotFoundException(`Không tìm thấy đơn hàng với ID: ${id}`);
    }

    if (order.status === OrderStatus.COMPLETED) {
      const [deletedOrder] = await this.prisma.$transaction([
        this.prisma.order.delete({ where: { id } }),
        this.prisma.asset.update({
          where: { id: order.assetId },
          data: { ordersCount: { decrement: 1 } },
        }),
      ]);
      return deletedOrder;
    }

    return this.prisma.order.delete({
      where: { id },
    });
  }


  private getStatusLabel(status: OrderStatus): string {
    const labels: Record<OrderStatus, string> = {
      [OrderStatus.NEW_REQUEST]: 'CHỜ THANH TOÁN',
      [OrderStatus.CONTACTED]: 'ĐÃ THANH TOÁN',
      [OrderStatus.IN_PROGRESS]: 'ĐANG THIẾT LẬP',
      [OrderStatus.COMPLETED]: 'ĐÃ HOÀN TẤT',
      [OrderStatus.CANCELLED]: 'ĐÃ HỦY',
    };
    return labels[status] ?? status;
  }

  async getMyOrders(userId: string, query: { category?: string; keyword?: string }) {
    const { category, keyword } = query;

    const paidStatuses = [
      OrderStatus.CONTACTED,
      OrderStatus.IN_PROGRESS,
      OrderStatus.COMPLETED,
    ];

    const where: any = {
      userId,
      paidAt: { not: null },
      status: { in: paidStatuses },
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

      // Đếm số lượng theo danh mục phục vụ thanh Tab (chỉ tính đơn đã thanh toán)
      this.prisma.order.findMany({
        where: {
          userId,
          paidAt: { not: null },
          status: { in: paidStatuses },
        },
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
        statusLabel: this.getStatusLabel(o.status),
        createdAt: o.createdAt,
        resultUrl: o.resultUrl, // Link website hoàn thiện bàn giao
        asset: o.asset ? { ...o.asset, price: Number(o.asset.price) } : null,
      })),
    };
  }

  async findByOrderCode(orderCode: string) {
    return this.prisma.order.findUnique({
      where: { orderCode },
      include: {
        asset: {
          select: {
            title: true,
            thumbnailUrl: true,
          },
        },
      },
    });
  }
}