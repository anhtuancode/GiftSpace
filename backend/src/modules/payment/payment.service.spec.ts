import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import {
  BadGatewayException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { OrderStatus } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { createHmac } from 'crypto';
import { PaymentService } from './payment.service';
import { PrismaService } from '../../core/prisma/prisma.service';
import { SettingsService } from '../settings/settings.service';
import { NotificationsService } from '../notifications/notifications.service';

describe('PaymentService (PayOS Integration)', () => {
  let service: PaymentService;
  let prisma: {
    order: { findUnique: jest.Mock<any>; update: jest.Mock<any> };
    coupon: { updateMany: jest.Mock<any> };
    $transaction: jest.Mock<any>;
  };
  let settingsService: { getSettings: jest.Mock<any> };
  let notificationsService: {
    sendOrderPaidReceiptEmail: jest.Mock<any>;
    sendAdminTelegramOrderPaidAlert: jest.Mock<any>;
  };
  let mockPayosCreate: jest.Mock<any>;
  let mockPayosGet: jest.Mock<any>;

  const CHECKSUM_KEY = 'test-checksum-secret-key';

  function signWebhookData(data: Record<string, any>): string {
    const sortedQuery = Object.keys(data)
      .sort()
      .map((k) => `${k}=${data[k] ?? ''}`)
      .join('&');
    return createHmac('sha256', CHECKSUM_KEY).update(sortedQuery).digest('hex');
  }

  beforeEach(async () => {
    prisma = {
      order: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      coupon: {
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
      $transaction: jest.fn().mockImplementation(async (ops: any[]) => Promise.all(ops)),
    };

    notificationsService = {
      sendOrderPaidReceiptEmail: jest.fn().mockResolvedValue(undefined),
      sendAdminTelegramOrderPaidAlert: jest.fn().mockResolvedValue(undefined),
    };

    settingsService = {
      getSettings: jest.fn().mockResolvedValue({
        brandName: 'GiftSpace',
        zaloPhone: '0789496755',
        contactEmail: 'lead1122@giftspace.vn',
        siteDomain: 'https://giftspace.vn',
        bankId: 'VCB',
        bankAccountNo: '1020304050',
        bankAccountName: 'GIFTSPACE STUDIO',
        usdToVndRate: 25500,
      }),
    };

    const configService = {
      get: jest.fn((key: string, defaultValue?: any) => {
        const map: Record<string, any> = {
          PAYOS_CLIENT_ID: 'test-client-id',
          PAYOS_API_KEY: 'test-api-key',
          PAYOS_CHECKSUM_KEY: CHECKSUM_KEY,
          FRONTEND_URL: 'http://localhost:3000',
        };
        return map[key] ?? defaultValue;
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentService,
        { provide: PrismaService, useValue: prisma },
        { provide: SettingsService, useValue: settingsService },
        { provide: ConfigService, useValue: configService },
        { provide: NotificationsService, useValue: notificationsService },
      ],
    }).compile();

    service = module.get<PaymentService>(PaymentService);
    mockPayosCreate = jest.fn();
    mockPayosGet = jest.fn();
    jest.spyOn(service as any, 'createPayOSClient').mockReturnValue({
      paymentRequests: {
        create: mockPayosCreate,
        get: mockPayosGet,
      },
    });
  });

  describe('generateVietQRForOrder (PayOS Dynamic Payment Link)', () => {
    it('gọi PayOS API với số tiền VNĐ, lưu payosOrderCode và render qrDataUrl', async () => {
      prisma.order.findUnique.mockResolvedValue({
        id: 'order-uuid-1',
        orderCode: 'GH-8821',
        totalAmount: new Decimal(1250000),
        status: OrderStatus.NEW_REQUEST,
        paidAt: null,
        couponId: null,
        adminNote: null,
        createdAt: new Date(),
        customerName: 'Nguyen Van A',
        customerEmail: 'a@example.com',
        customerPhone: '0901234567',
        asset: { title: 'Lumina Portfolio', slug: 'lumina-portfolio' },
      });

      mockPayosCreate.mockResolvedValue({
        bin: '970422',
        accountNumber: '1020304050',
        accountName: 'GIFTSPACE STUDIO',
        amount: 1250000,
        description: 'GiftSpace GH-8821',
        orderCode: 987654321123,
        currency: 'VND',
        paymentLinkId: 'payos-link-abc',
        status: 'PENDING',
        checkoutUrl: 'https://pay.payos.vn/web/payos-link-abc',
        qrCode: '00020101021238570010A0000007270127000697042201131020304050208QRIBFTTA5303704540712500005802VN62210817GiftSpace GH-88216304ABCD',
      });

      prisma.order.update.mockResolvedValue({});

      const res = await service.generateVietQRForOrder('GH-8821');

      expect(res.amountVnd).toBe(1250000);
      expect(res.payosOrderCode).toBe(987654321123);
      expect(res.paymentLinkId).toBe('payos-link-abc');
      expect(res.checkoutUrl).toBe('https://pay.payos.vn/web/payos-link-abc');
      expect(res.qrDataUrl).toMatch(/^data:image\/png;base64,/);

      expect(mockPayosCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          amount: 1250000,
          description: 'GiftSpace GH-8821',
          returnUrl: 'http://localhost:3000/order-tracking/GH-8821',
        }),
      );
      expect(prisma.order.update).toHaveBeenCalledWith({
        where: { id: 'order-uuid-1' },
        data: {
          payosOrderCode: BigInt(987654321123),
          paymentLinkId: 'payos-link-abc',
        },
      });
    });

    it('tự động fallback sang VietQR từ SystemSetting khi PayOS lỗi (VD: code 214 hoặc timeout)', async () => {
      prisma.order.findUnique.mockResolvedValue({
        id: 'order-uuid-2',
        orderCode: 'GH-5555',
        totalAmount: new Decimal(590000),
        status: OrderStatus.NEW_REQUEST,
        paidAt: null,
        couponId: null,
        adminNote: null,
        createdAt: new Date(),
        customerName: 'Tran B',
        customerEmail: 'b@example.com',
        customerPhone: '0911111111',
        asset: { title: 'Veloce UI Kit', slug: 'veloce' },
      });

      mockPayosCreate.mockRejectedValue(
        new Error('Cổng thanh toán không tồn tại hoặc đã tạm dừng (code: 214)'),
      );

      const res: any = await service.generateVietQRForOrder('GH-5555');

      expect(res.provider).toBe('VIETQR_FALLBACK');
      expect(res.amountVnd).toBe(590000);
      expect(res.bankInfo).toEqual({
        bankId: 'VCB',
        accountNumber: '1020304050',
        accountName: 'GIFTSPACE STUDIO',
      });
      expect(res.qrImageUrl).toContain('https://img.vietqr.io/image/VCB-1020304050-compact2.png');
      expect(res.qrImageUrl).toContain('addInfo=GH-5555');
    });

    it('ném NotFoundException nếu không tìm thấy đơn hàng', async () => {
      prisma.order.findUnique.mockResolvedValue(null);
      await expect(service.generateVietQRForOrder('GH-0000')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('ném BadRequestException nếu đơn hàng đã COMPLETED hoặc CANCELLED', async () => {
      prisma.order.findUnique.mockResolvedValue({
        id: 'order-done',
        orderCode: 'GH-9999',
        totalAmount: new Decimal(49),
        status: OrderStatus.COMPLETED,
        customerName: 'A',
        asset: { title: 'Kit', slug: 'kit' },
      });

      await expect(service.generateVietQRForOrder('GH-9999')).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('handlePayOSWebhook', () => {
    it('từ chối webhook giả mạo / sai checksum bằng BadRequestException', async () => {
      await expect(
        service.handlePayOSWebhook({
          code: '00',
          desc: 'success',
          success: true,
          data: {
            orderCode: 987654321123,
            amount: 1249500,
            description: 'GiftSpace GH-8821',
            accountNumber: '1020304050',
            reference: 'FT261207001',
            transactionDateTime: '2026-12-07 19:30:00',
            currency: 'VND',
            paymentLinkId: 'link-1',
            code: '00',
            desc: 'Thanh cong',
          },
          signature: 'fake-invalid-signature',
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('xác thực chữ ký hợp lệ & đủ tiền -> chuyển trạng thái sang CONTACTED, lưu paidAt & transactionId', async () => {
      const data: Record<string, any> = {
        accountNumber: '1020304050',
        amount: 1249500,
        code: '00',
        currency: 'VND',
        desc: 'Thanh cong',
        description: 'GiftSpace GH-8821',
        orderCode: 987654321123,
        paymentLinkId: 'payos-link-abc',
        reference: 'FT261207001',
        transactionDateTime: '2026-12-07 19:30:00',
      };

      prisma.order.findUnique.mockResolvedValue({
        id: 'order-uuid-1',
        orderCode: 'GH-8821',
        totalAmount: new Decimal(1249500),
        status: OrderStatus.NEW_REQUEST,
        paidAt: null,
        adminNote: null,
      });

      prisma.order.update.mockResolvedValue({
        id: 'order-uuid-1',
        orderCode: 'GH-8821',
        status: OrderStatus.CONTACTED,
        customerName: 'Nguyen Van A',
        customerEmail: 'a@example.com',
        customerPhone: '0901234567',
        asset: { title: 'Lumina Portfolio' },
        paidAt: new Date('2026-12-07T19:30:00'),
        transactionId: 'FT261207001',
        adminNote: '[PayOS Auto-Paid] ...',
      });

      const res = await service.handlePayOSWebhook({
        code: '00',
        desc: 'success',
        success: true,
        data: data as any,
        signature: signWebhookData(data),
      });

      expect(res.received).toBe(true);
      expect(res.updated).toBe(true);
      expect(res.status).toBe(OrderStatus.CONTACTED);
      expect(prisma.order.update).toHaveBeenCalledWith({
        where: { id: 'order-uuid-1' },
        data: expect.objectContaining({
          status: OrderStatus.CONTACTED,
          transactionId: 'FT261207001',
          paidAt: expect.any(Date),
          adminNote: expect.stringContaining('[PayOS Auto-Paid]'),
        }),
        include: { asset: { select: { title: true } } },
      });
      expect(notificationsService.sendOrderPaidReceiptEmail).toHaveBeenCalledWith(
        expect.objectContaining({
          orderCode: 'GH-8821',
          customerEmail: 'a@example.com',
          paidAmountVnd: 1249500,
        }),
      );
      expect(notificationsService.sendAdminTelegramOrderPaidAlert).toHaveBeenCalledTimes(1);
    });

    it('cảnh báo và KHÔNG tự động duyệt khi khách chuyển thiếu tiền (underpaid)', async () => {
      const data: Record<string, any> = {
        accountNumber: '1020304050',
        amount: 500000, // Thiếu so với 1.249.500 VNĐ
        code: '00',
        currency: 'VND',
        desc: 'Thanh cong',
        description: 'GiftSpace GH-8821',
        orderCode: 987654321123,
        paymentLinkId: 'payos-link-abc',
        reference: 'FT261207002',
        transactionDateTime: '2026-12-07 19:35:00',
      };

      prisma.order.findUnique.mockResolvedValue({
        id: 'order-uuid-1',
        orderCode: 'GH-8821',
        totalAmount: new Decimal(1249500),
        status: OrderStatus.NEW_REQUEST,
        paidAt: null,
        adminNote: null,
      });
      prisma.order.update.mockResolvedValue({});

      const res: any = await service.handlePayOSWebhook({
        code: '00',
        desc: 'success',
        success: true,
        data: data as any,
        signature: signWebhookData(data),
      });

      expect(res.received).toBe(true);
      expect(res.updated).toBe(false);
      expect(res.underpaid).toBe(true);
      expect(prisma.order.update).toHaveBeenCalledWith({
        where: { id: 'order-uuid-1' },
        data: {
          adminNote: expect.stringContaining('[PayOS Cảnh báo thiếu tiền]'),
        },
      });
    });

    it('đảm bảo Idempotency: bỏ qua an toàn khi Webhook bắn lần 2 cho đơn đã thanh toán', async () => {
      const data: Record<string, any> = {
        accountNumber: '1020304050',
        amount: 1249500,
        code: '00',
        currency: 'VND',
        desc: 'Thanh cong',
        description: 'GiftSpace GH-8821',
        orderCode: 987654321123,
        paymentLinkId: 'payos-link-abc',
        reference: 'FT261207001',
        transactionDateTime: '2026-12-07 19:30:00',
      };

      prisma.order.findUnique.mockResolvedValue({
        id: 'order-uuid-1',
        orderCode: 'GH-8821',
        totalAmount: new Decimal(49),
        status: OrderStatus.CONTACTED,
        paidAt: new Date('2026-12-07T19:30:00'),
      });

      const res: any = await service.handlePayOSWebhook({
        code: '00',
        desc: 'success',
        success: true,
        data: data as any,
        signature: signWebhookData(data),
      });

      expect(res.received).toBe(true);
      expect(res.updated).toBe(false);
      expect(res.idempotent).toBe(true);
      expect(prisma.order.update).not.toHaveBeenCalled();
    });
  });

  describe('checkOrderStatus & approvePayment (Active Sync + Manual Fallback)', () => {
    it('tự động đồng bộ từ PayOS API khi polling phát hiện đơn đã PAID (chạy mượt cả trên Localhost không cần webhook)', async () => {
      prisma.order.findUnique.mockResolvedValue({
        id: 'order-uuid-6331',
        orderCode: 'GH-6331',
        status: OrderStatus.NEW_REQUEST,
        totalAmount: new Decimal(2550),
        payosOrderCode: BigInt(123456789),
        paidAt: null,
        couponId: null,
        createdAt: new Date(),
        transactionId: null,
        adminNote: null,
        updatedAt: new Date(),
      });

      mockPayosGet.mockResolvedValue({
        id: 'link-6331',
        orderCode: 123456789,
        amount: 2550,
        amountPaid: 2550,
        status: 'PAID',
        transactions: [
          {
            reference: 'FT261208999',
            amount: 2550,
            transactionDateTime: '2026-12-08 16:44:00',
          },
        ],
      });

      prisma.order.update.mockResolvedValue({
        id: 'order-uuid-6331',
        orderCode: 'GH-6331',
        status: OrderStatus.CONTACTED,
        totalAmount: new Decimal(2550),
        payosOrderCode: BigInt(123456789),
        customerName: 'Nguyen Van C',
        customerEmail: 'c@example.com',
        customerPhone: '0909998887',
        asset: { title: 'Nexus SaaS' },
        paidAt: new Date('2026-12-08T16:44:00'),
        transactionId: 'FT261208999',
        adminNote: '[PayOS Auto-Paid] ...',
        updatedAt: new Date(),
      });

      const res = await service.checkOrderStatus('GH-6331');

      expect(mockPayosGet).toHaveBeenCalledWith(123456789);
      expect(res.isPaid).toBe(true);
      expect(res.status).toBe(OrderStatus.CONTACTED);
      expect(res.transactionId).toBe('FT261208999');
      expect(notificationsService.sendOrderPaidReceiptEmail).toHaveBeenCalledTimes(1);
    });

    it('tự động hủy đơn NEW_REQUEST quá hạn 30 phút và hoàn lại lượt Coupon khi kiểm tra trạng thái', async () => {
      const oldCreatedAt = new Date(Date.now() - 35 * 60 * 1000);
      prisma.order.findUnique.mockResolvedValue({
        id: 'order-expired-1',
        orderCode: 'GH-EX30',
        status: OrderStatus.NEW_REQUEST,
        totalAmount: new Decimal(500000),
        payosOrderCode: null,
        paidAt: null,
        couponId: 'coupon-used-1',
        createdAt: oldCreatedAt,
        transactionId: null,
        adminNote: null,
        updatedAt: oldCreatedAt,
      });

      const res = await service.checkOrderStatus('GH-EX30');

      expect(res.status).toBe(OrderStatus.CANCELLED);
      expect(res.isExpired).toBe(true);
      expect(prisma.order.update).toHaveBeenCalledWith({
        where: { id: 'order-expired-1' },
        data: {
          status: OrderStatus.CANCELLED,
          adminNote: expect.stringContaining('30 phút'),
        },
      });
      expect(prisma.coupon.updateMany).toHaveBeenCalledWith({
        where: { id: 'coupon-used-1', usedCount: { gt: 0 } },
        data: { usedCount: { decrement: 1 } },
      });
    });

    it('chuyển trạng thái NEW_REQUEST -> CONTACTED khi Admin duyệt thủ công', async () => {
      prisma.order.findUnique.mockResolvedValue({
        orderCode: 'GH-2002',
        status: OrderStatus.NEW_REQUEST,
        paidAt: null,
      });
      prisma.order.update.mockResolvedValue({
        orderCode: 'GH-2002',
        status: OrderStatus.CONTACTED,
        totalAmount: new Decimal(890000),
        customerName: 'Le D',
        customerEmail: 'd@example.com',
        customerPhone: '0907776665',
        asset: { title: 'Aurora Landing' },
        adminNote: 'Đã nhận tiền MB',
      });

      const res = await service.approvePayment('GH-2002', 'Đã nhận tiền MB');
      expect(res.success).toBe(true);
      expect(prisma.order.update).toHaveBeenCalledWith({
        where: { orderCode: 'GH-2002' },
        data: {
          status: OrderStatus.CONTACTED,
          paidAt: expect.any(Date),
          adminNote: 'Đã nhận tiền MB',
        },
        include: { asset: { select: { title: true } } },
      });
      expect(notificationsService.sendAdminTelegramOrderPaidAlert).toHaveBeenCalledTimes(1);
    });
  });
});
