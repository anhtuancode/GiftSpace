// src/modules/payment/payment.service.ts
import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PayOS, type Webhook } from '@payos/node';
import * as QRCode from 'qrcode';
import { PrismaService } from '../../core/prisma/prisma.service';
import { SettingsService } from '../settings/settings.service';
import { NotificationsService } from '../notifications/notifications.service';
import { OrderStatus } from '@prisma/client';

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);
  private readonly ORDER_EXPIRE_MS = 30 * 60 * 1000; // 30 phút

  constructor(
    private readonly prisma: PrismaService,
    private readonly settingsService: SettingsService,
    private readonly configService: ConfigService,
    private readonly notificationsService: NotificationsService,
  ) {}

  private notifyOrderPaidAsync(
    order: {
      orderCode: string;
      customerName: string;
      customerEmail: string;
      customerPhone: string;
      asset?: { title: string } | null;
    },
    paidAmountVnd: number,
    transactionId: string | null,
    providerLabel: string,
  ) {
    const payload = {
      orderCode: order.orderCode,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      customerPhone: order.customerPhone,
      assetTitle: order.asset?.title || 'Template GiftSpace',
      paidAmountVnd,
      transactionId,
      providerLabel,
    };

    Promise.allSettled([
      this.notificationsService.sendOrderPaidReceiptEmail(payload),
      this.notificationsService.sendAdminTelegramOrderPaidAlert(payload),
    ]).catch((err) => {
      this.logger.warn(`Async payment notifications failed: ${String(err)}`);
    });
  }

  private async expireOrderIfOverdue(order: {
    id: string;
    orderCode: string;
    status: OrderStatus;
    paidAt: Date | null;
    couponId: string | null;
    adminNote: string | null;
    createdAt: Date;
  }): Promise<boolean> {
    if (order.status !== OrderStatus.NEW_REQUEST || order.paidAt) return false;
    if (Date.now() - new Date(order.createdAt).getTime() <= this.ORDER_EXPIRE_MS) {
      return false;
    }

    const expireNote = '[Hệ thống] Tự động hủy đơn quá hạn 30 phút chưa thanh toán';
    const mergedNote = order.adminNote ? `${order.adminNote}\n${expireNote}` : expireNote;

    const txOps: any[] = [
      this.prisma.order.update({
        where: { id: order.id },
        data: { status: OrderStatus.CANCELLED, adminNote: mergedNote },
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
    return true;
  }

  /**
   * Khởi tạo PayOS SDK client từ biến môi trường (tách thành method riêng để dễ mock trong unit test)
   */
  protected createPayOSClient(): PayOS {
    const clientId = this.configService.get<string>('PAYOS_CLIENT_ID', '').trim();
    const apiKey = this.configService.get<string>('PAYOS_API_KEY', '').trim();
    const checksumKey = this.configService.get<string>('PAYOS_CHECKSUM_KEY', '').trim();

    if (!clientId || !apiKey || !checksumKey) {
      throw new BadRequestException(
        'Chưa cấu hình đầy đủ PAYOS_CLIENT_ID, PAYOS_API_KEY, PAYOS_CHECKSUM_KEY trên máy chủ',
      );
    }

    return new PayOS({
      clientId,
      apiKey,
      checksumKey,
    });
  }

  /**
   * Sinh số nguyên dương duy nhất cho PayOS orderCode (nằm gọn trong Number.MAX_SAFE_INTEGER)
   */
  private generateNumericOrderCode(): number {
    const timePart = String(Date.now()).slice(-9);
    const randomPart = String(Math.floor(100 + Math.random() * 900));
    return Number(`${timePart}${randomPart}`);
  }

  /**
   * Chuẩn hóa mô tả giao dịch ngân hàng (không dấu, tối đa 25 ký tự theo chuẩn PayOS)
   */
  private buildPayOSDescription(orderCode: string): string {
    return `GiftSpace ${orderCode}`
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9 -]/g, '')
      .trim()
      .slice(0, 25);
  }

  /**
   * 1. Tạo yêu cầu thanh toán động qua PayOS (`payos.paymentRequests.create`) và render QR nét bằng `qrcode`
   */
  async generateVietQRForOrder(orderCode: string) {
    const order = await this.prisma.order.findUnique({
      where: { orderCode },
      include: {
        asset: {
          select: { title: true, slug: true },
        },
      },
    });

    if (!order) {
      throw new NotFoundException(`Không tìm thấy đơn hàng #${orderCode}`);
    }

    if (order.status === OrderStatus.COMPLETED || order.status === OrderStatus.CANCELLED) {
      throw new BadRequestException(`Đơn hàng #${orderCode} đã hoàn tất hoặc bị hủy`);
    }

    if (await this.expireOrderIfOverdue(order)) {
      throw new BadRequestException(
        `Đơn hàng #${orderCode} đã quá hạn thanh toán 30 phút và đã tự động hủy. Vui lòng tạo đơn mới.`,
      );
    }

    // Giá trong DB đã lưu trực tiếp bằng VNĐ
    const settings = await this.settingsService.getSettings();
    const amountVnd = Math.round(Number(order.totalAmount));

    if (amountVnd < 2000) {
      throw new BadRequestException(
        'Số tiền thanh toán tối thiểu qua PayOS là 2.000 VNĐ',
      );
    }

    const frontendUrl = this.configService
      .get<string>('FRONTEND_URL', 'http://localhost:3000')
      .replace(/\/+$/, '');

    const payosOrderCode = this.generateNumericOrderCode();
    const description = this.buildPayOSDescription(order.orderCode);
    const expiredAt = Math.floor(Date.now() / 1000) + 15 * 60; // Hết hạn sau 15 phút
    const returnUrl = `${frontendUrl}/order-tracking/${order.orderCode}`;
    const cancelUrl = `${frontendUrl}/checkout?slug=${encodeURIComponent(order.asset.slug || '')}&cancelled=1`;

    const payos = this.createPayOSClient();

    try {
      const payosResponse = await payos.paymentRequests.create({
        orderCode: payosOrderCode,
        amount: amountVnd,
        description,
        returnUrl,
        cancelUrl,
        expiredAt,
        buyerName: order.customerName,
        buyerEmail: order.customerEmail,
        buyerPhone: order.customerPhone,
        items: [
          {
            name: order.asset.title.slice(0, 50),
            quantity: 1,
            price: amountVnd,
          },
        ],
      });

      // Lưu payosOrderCode & paymentLinkId vào DB để đối soát Webhook chính xác
      await this.prisma.order.update({
        where: { id: order.id },
        data: {
          payosOrderCode: BigInt(payosResponse.orderCode),
          paymentLinkId: payosResponse.paymentLinkId,
        },
      });

      // Render chuỗi VietQR raw từ PayOS thành PNG base64 siêu nét
      const qrDataUrl = await QRCode.toDataURL(payosResponse.qrCode, {
        width: 320,
        margin: 2,
        errorCorrectionLevel: 'M',
      });

      return {
        provider: 'PAYOS' as const,
        orderCode: order.orderCode,
        payosOrderCode: payosResponse.orderCode,
        paymentLinkId: payosResponse.paymentLinkId,
        amount: amountVnd,
        amountVnd,
        status: order.status,
        customerName: order.customerName,
        assetTitle: order.asset.title,
        zaloPhone: settings.zaloPhone,
        bankInfo: {
          bankId: payosResponse.bin || settings.bankId,
          bin: payosResponse.bin,
          accountNumber: payosResponse.accountNumber,
          accountName: payosResponse.accountName,
        },
        transferContent: payosResponse.description,
        description: payosResponse.description,
        qrCode: payosResponse.qrCode,
        qrDataUrl,
        qrImageUrl: qrDataUrl,
        checkoutUrl: payosResponse.checkoutUrl,
        expiredAt: payosResponse.expiredAt ?? expiredAt,
      };
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : String(error);
      this.logger.warn(
        `PayOS unavailable for #${order.orderCode} (${errMsg}). Falling back to SystemSetting VietQR.`,
      );

      // Fallback an toàn sang VietQR từ cấu hình SystemSetting (/admin/settings) để không chặn khách thanh toán
      const fallbackMemo = order.orderCode;
      const fallbackQrUrl = `https://img.vietqr.io/image/${settings.bankId}-${settings.bankAccountNo}-compact2.png?amount=${amountVnd}&addInfo=${encodeURIComponent(
        fallbackMemo,
      )}&accountName=${encodeURIComponent(settings.bankAccountName)}`;

      return {
        provider: 'VIETQR_FALLBACK' as const,
        fallbackReason: errMsg,
        orderCode: order.orderCode,
        amount: amountVnd,
        amountVnd,
        status: order.status,
        customerName: order.customerName,
        assetTitle: order.asset.title,
        zaloPhone: settings.zaloPhone,
        bankInfo: {
          bankId: settings.bankId,
          accountNumber: settings.bankAccountNo,
          accountName: settings.bankAccountName,
        },
        transferContent: fallbackMemo,
        description: fallbackMemo,
        qrImageUrl: fallbackQrUrl,
        expiredAt,
      };
    }
  }

  /**
   * 2. Client polling trạng thái đơn hàng (mỗi 2.5 - 3s)
   * Tự động đồng bộ chủ động với PayOS (`payos.paymentRequests.get`) nếu đơn đang NEW_REQUEST
   * -> Hoạt động ngay cả trên Localhost (không cần webhook tunnel) và là lớp dự phòng khi webhook bị trễ.
   */
  async checkOrderStatus(orderCode: string) {
    let order = await this.prisma.order.findUnique({
      where: { orderCode },
      select: {
        id: true,
        orderCode: true,
        status: true,
        totalAmount: true,
        payosOrderCode: true,
        couponId: true,
        paidAt: true,
        transactionId: true,
        adminNote: true,
        customerName: true,
        customerEmail: true,
        customerPhone: true,
        createdAt: true,
        updatedAt: true,
        asset: { select: { title: true } },
      },
    });

    if (!order) {
      throw new NotFoundException(`Không tìm thấy đơn hàng #${orderCode}`);
    }

    // Nếu đơn vẫn đang chờ thanh toán và có payosOrderCode -> chủ động hỏi trực tiếp PayOS API
    if (order.status === OrderStatus.NEW_REQUEST && order.payosOrderCode) {
      try {
        const payos = this.createPayOSClient();
        const paymentLink = await payos.paymentRequests.get(Number(order.payosOrderCode));

        if (paymentLink && paymentLink.status === 'PAID') {
          const expectedAmountVnd = Math.round(Number(order.totalAmount));
          const paidAmount = Number(paymentLink.amountPaid || paymentLink.amount || 0);

          if (paidAmount >= expectedAmountVnd) {
            const firstTx = paymentLink.transactions?.[0];
            const parsedPaidAt = firstTx?.transactionDateTime
              ? new Date(firstTx.transactionDateTime.replace(' ', 'T'))
              : new Date();
            const paidAt = Number.isNaN(parsedPaidAt.getTime()) ? new Date() : parsedPaidAt;
            const txRef = firstTx?.reference || null;

            const autoLog = `[PayOS Auto-Paid] Nhận ${paidAmount.toLocaleString(
              'vi-VN',
            )} VNĐ | Mã GD: ${txRef || 'N/A'} | Lúc: ${
              firstTx?.transactionDateTime || paidAt.toISOString()
            }`;
            const mergedAdminNote = order.adminNote
              ? `${order.adminNote}\n${autoLog}`
              : autoLog;

            const updated = await this.prisma.order.update({
              where: { id: order.id },
              data: {
                status: OrderStatus.CONTACTED,
                paidAt,
                transactionId: txRef,
                adminNote: mergedAdminNote,
              },
              select: {
                id: true,
                orderCode: true,
                status: true,
                totalAmount: true,
                payosOrderCode: true,
                couponId: true,
                paidAt: true,
                transactionId: true,
                adminNote: true,
                customerName: true,
                customerEmail: true,
                customerPhone: true,
                createdAt: true,
                updatedAt: true,
                asset: { select: { title: true } },
              },
            });

            order = updated;
            this.logger.log(
              `PayOS active-sync approved order #${order.orderCode} (${paidAmount} VND)`,
            );
            this.notifyOrderPaidAsync(order, paidAmount, txRef, 'PayOS VietQR (Auto Sync)');
          }
        }
      } catch (error) {
        // Không làm lỗi polling nếu PayOS tạm thời không phản hồi
        this.logger.warn(
          `PayOS active-sync check skipped for #${order.orderCode}: ${String(error)}`,
        );
      }
    }

    // Nếu sau khi hỏi PayOS vẫn chưa thanh toán và đã quá 30 phút -> tự hủy & hoàn lượt Coupon
    if (await this.expireOrderIfOverdue(order)) {
      order = { ...order, status: OrderStatus.CANCELLED };
    }

    const isPaid =
      order.status === OrderStatus.CONTACTED ||
      order.status === OrderStatus.IN_PROGRESS ||
      order.status === OrderStatus.COMPLETED;

    return {
      orderCode: order.orderCode,
      status: order.status,
      isPaid,
      isExpired: order.status === OrderStatus.CANCELLED,
      paidAt: order.paidAt,
      transactionId: order.transactionId,
      updatedAt: order.updatedAt,
    };
  }

  /**
   * 3. Admin bấm xác nhận thủ công (Fallback khi khách chuyển khoản trực tiếp ngoài PayOS)
   */
  async approvePayment(orderCode: string, adminNote?: string) {
    const order = await this.prisma.order.findUnique({
      where: { orderCode },
      include: { asset: { select: { title: true } } },
    });

    if (!order) {
      throw new NotFoundException(`Không tìm thấy đơn hàng #${orderCode}`);
    }

    if (order.status !== OrderStatus.NEW_REQUEST) {
      return {
        message: 'Đơn hàng này đã được xác nhận trước đó',
        status: order.status,
      };
    }

    const updatedOrder = await this.prisma.order.update({
      where: { orderCode },
      data: {
        status: OrderStatus.CONTACTED,
        paidAt: order.paidAt ?? new Date(),
        adminNote: adminNote || 'Đã xác nhận thanh toán thủ công bởi Admin',
      },
      include: { asset: { select: { title: true } } },
    });

    this.notifyOrderPaidAsync(
      updatedOrder,
      Math.round(Number(updatedOrder.totalAmount)),
      updatedOrder.transactionId ?? null,
      'Duyệt thủ công bởi Admin',
    );

    return {
      success: true,
      message: `Đã xác nhận thanh toán cho đơn hàng #${orderCode}`,
      order: updatedOrder,
    };
  }

  /**
   * 4. Public PayOS Webhook: xác thực checksum, chống trùng lặp (idempotency), kiểm tra đủ tiền và tự động cập nhật đơn
   */
  async handlePayOSWebhook(payload: Webhook) {
    const checksumKey = this.configService.get<string>('PAYOS_CHECKSUM_KEY', '').trim();
    if (!checksumKey) {
      throw new BadRequestException('Chưa cấu hình PAYOS_CHECKSUM_KEY trên máy chủ');
    }

    const payos = new PayOS({
      clientId: this.configService.get<string>('PAYOS_CLIENT_ID', '') || 'payos-client',
      apiKey: this.configService.get<string>('PAYOS_API_KEY', '') || 'payos-api-key',
      checksumKey,
    });

    let verifiedData;
    try {
      verifiedData = await payos.webhooks.verify(payload);
    } catch (error) {
      this.logger.warn(`PayOS webhook signature verification failed: ${String(error)}`);
      throw new BadRequestException('Chữ ký PayOS Webhook không hợp lệ');
    }

    const isPaymentSuccess =
      payload.success === true &&
      (verifiedData.code === '00' || payload.code === '00');

    if (!isPaymentSuccess) {
      return {
        received: true,
        updated: false,
        message: 'Giao dịch chưa ở trạng thái thành công',
      };
    }

    // Ưu tiên tìm đơn theo payosOrderCode (số nguyên chính xác 100%), fallback theo GH-XXXX trong description
    let order = verifiedData.orderCode
      ? await this.prisma.order.findUnique({
          where: { payosOrderCode: BigInt(verifiedData.orderCode) },
          include: { asset: { select: { title: true } } },
        })
      : null;

    if (!order && verifiedData.description) {
      const matchedCode = verifiedData.description
        .match(/GH-[A-Z0-9]+/i)?.[0]
        ?.toUpperCase();
      if (matchedCode) {
        order = await this.prisma.order.findUnique({
          where: { orderCode: matchedCode },
          include: { asset: { select: { title: true } } },
        });
      }
    }

    if (!order) {
      this.logger.log(
        `PayOS webhook received for unknown/test orderCode: ${verifiedData.orderCode}`,
      );
      return {
        received: true,
        updated: false,
        payosOrderCode: verifiedData.orderCode,
        message: 'Không tìm thấy đơn hàng tương ứng (có thể là webhook kiểm thử)',
      };
    }

    // Idempotency: nếu đơn đã qua trạng thái NEW_REQUEST hoặc đã ghi paidAt -> bỏ qua an toàn
    if (order.status !== OrderStatus.NEW_REQUEST || order.paidAt) {
      return {
        received: true,
        updated: false,
        idempotent: true,
        orderCode: order.orderCode,
        status: order.status,
        message: 'Đơn hàng đã được xác nhận thanh toán trước đó',
      };
    }

    // Kiểm tra số tiền thực nhận phải >= số tiền VNĐ của đơn hàng
    const expectedAmountVnd = Math.round(Number(order.totalAmount));
    const paidAmount = Number(verifiedData.amount || 0);

    if (paidAmount < expectedAmountVnd) {
      const warningLog = `[PayOS Cảnh báo thiếu tiền] Nhận ${paidAmount.toLocaleString(
        'vi-VN',
      )} VNĐ / Cần ${expectedAmountVnd.toLocaleString('vi-VN')} VNĐ | Mã GD: ${
        verifiedData.reference || 'N/A'
      }`;
      const combinedNote = order.adminNote
        ? `${order.adminNote}\n${warningLog}`
        : warningLog;

      await this.prisma.order.update({
        where: { id: order.id },
        data: { adminNote: combinedNote },
      });

      this.logger.warn(
        `PayOS underpayment for #${order.orderCode}: received ${paidAmount}, expected ${expectedAmountVnd}`,
      );

      return {
        received: true,
        updated: false,
        underpaid: true,
        orderCode: order.orderCode,
        paidAmount,
        expectedAmountVnd,
        message: 'Số tiền thanh toán chưa đủ so với giá trị đơn hàng',
      };
    }

    const parsedPaidAt = verifiedData.transactionDateTime
      ? new Date(verifiedData.transactionDateTime.replace(' ', 'T'))
      : new Date();
    const paidAt = Number.isNaN(parsedPaidAt.getTime()) ? new Date() : parsedPaidAt;

    const autoLog = `[PayOS Auto-Paid] Nhận ${paidAmount.toLocaleString(
      'vi-VN',
    )} VNĐ | Mã GD: ${verifiedData.reference || 'N/A'} | Lúc: ${
      verifiedData.transactionDateTime || paidAt.toISOString()
    }`;
    const mergedAdminNote = order.adminNote ? `${order.adminNote}\n${autoLog}` : autoLog;

    const updatedOrder = await this.prisma.order.update({
      where: { id: order.id },
      data: {
        status: OrderStatus.CONTACTED,
        paidAt,
        transactionId: verifiedData.reference || null,
        adminNote: mergedAdminNote,
      },
      include: { asset: { select: { title: true } } },
    });

    this.logger.log(`PayOS auto-approved order #${updatedOrder.orderCode}`);
    this.notifyOrderPaidAsync(
      updatedOrder,
      paidAmount,
      updatedOrder.transactionId ?? null,
      'PayOS Webhook Tự động',
    );

    return {
      received: true,
      updated: true,
      orderCode: updatedOrder.orderCode,
      status: updatedOrder.status,
      paidAt: updatedOrder.paidAt,
      transactionId: updatedOrder.transactionId,
      adminNote: updatedOrder.adminNote,
    };
  }
}
