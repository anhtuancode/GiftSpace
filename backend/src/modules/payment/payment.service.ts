// backend/src/modules/payment/payment.service.ts
import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PayOS } from '@payos/node'; // 👈 Dùng { PayOS }
import { PrismaService } from '../../core/prisma/prisma.service';
import { OrderStatus, PaymentMethod } from '@prisma/client';

@Injectable()
export class PaymentService {
  private readonly payOS: PayOS; // ✅ Hết lỗi TS(2709)
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    // Khởi tạo theo dạng Object tương thích tốt nhất với SDK mới
    this.payOS = new PayOS({
      clientId: this.configService.getOrThrow<string>('PAYOS_CLIENT_ID'),
      apiKey: this.configService.getOrThrow<string>('PAYOS_API_KEY'),
      checksumKey: this.configService.getOrThrow<string>('PAYOS_CHECKSUM_KEY'),
    });
  }

  // 1. Tạo Link thanh toán
  async createPaymentLink(orderId: string, userId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
      include: { asset: true },
    });

    if (!order) throw new NotFoundException('Không tìm thấy đơn hàng');

    const payosOrderCode = Number(
      `${Math.floor(Date.now() / 1000)}${Math.floor(Math.random() * 90 + 10)}`.slice(-9),
    );
    const frontendUrl = this.configService.get<string>('FRONTEND_URL', 'http://localhost:3000');
    const amountInVnd = Math.round(Number(order.totalAmount));
    const safeDescription = `DH ${order.orderCode.slice(-15)}`.slice(0, 25);

    try {
      const paymentData = {
        orderCode: payosOrderCode,
        amount: amountInVnd,
        description: safeDescription,
        returnUrl: `${frontendUrl}/checkout/success?orderId=${order.id}`,
        cancelUrl: `${frontendUrl}/checkout/cancel?orderId=${order.id}`,
        items: [
          {
            name: order.asset.title.slice(0, 50),
            quantity: 1,
            price: amountInVnd,
          },
        ],
      };

      // Tự động tương thích cả bản v1 và v2 của SDK:
      const paymentLinkData = this.payOS.paymentRequests
        ? await this.payOS.paymentRequests.create(paymentData)
        : await (this.payOS as any).createPaymentLink(paymentData);

      await this.prisma.order.update({
        where: { id: order.id },
        data: {
          paymentMethod: PaymentMethod.VIETQR,
          adminNote: `PayOS_Code:${payosOrderCode}`,
        },
      });

      return {
        checkoutUrl: paymentLinkData.checkoutUrl,
        qrCode: paymentLinkData.qrCode,
        orderCode: payosOrderCode,
        amount: amountInVnd,
      };
    } catch (error) {
      this.logger.error('Lỗi khi tạo payment link trên payOS:', error);
      throw new InternalServerErrorException('Không thể khởi tạo cổng thanh toán VietQR');
    }
  }

  // 2. Xác thực Webhook
  async handleWebhook(webhookBody: any) {
    try {
      const verifiedData = this.payOS.webhooks
        ? this.payOS.webhooks.verify(webhookBody)
        : (this.payOS as any).verifyPaymentWebhookData(webhookBody);

      this.logger.log(`[payOS Webhook] Thanh toán thành công đơn: ${verifiedData.orderCode}`);

      const order = await this.prisma.order.findFirst({
        where: {
          adminNote: { contains: `PayOS_Code:${verifiedData.orderCode}` },
        },
      });

      if (!order) return { success: true };

      await this.prisma.order.update({
        where: { id: order.id },
        data: {
          status: OrderStatus.IN_PROGRESS,
          adminNote: `${order.adminNote || ''} | Đã thanh toán ${verifiedData.amount}đ lúc ${new Date().toISOString()}`,
        },
      });

      return { success: true };
    } catch (error) {
      this.logger.error('Lỗi xác thực webhook:', error);
      throw new BadRequestException('Chữ ký Webhook không hợp lệ');
    }
  }

  // 3. Tra cứu trạng thái
  async checkOrderStatus(orderId: string, userId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
      select: { id: true, status: true },
    });

    if (!order) throw new NotFoundException('Đơn hàng không tồn tại');

    return {
      isPaid: order.status === OrderStatus.IN_PROGRESS || order.status === OrderStatus.COMPLETED,
      status: order.status,
    };
  }
}