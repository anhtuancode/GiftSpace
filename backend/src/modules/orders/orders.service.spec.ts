import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { OrderStatus } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { OrderService } from './orders.service';
import { PrismaService } from '../../core/prisma/prisma.service';

describe('OrderService', () => {
  let service: OrderService;
  let prisma: {
    asset: { findUnique: jest.Mock<any>; update: jest.Mock<any> };
    coupon: { findUnique: jest.Mock<any>; update: jest.Mock<any>; updateMany: jest.Mock<any> };
    order: {
      findUnique: jest.Mock<any>;
      findMany: jest.Mock<any>;
      create: jest.Mock<any>;
      update: jest.Mock<any>;
      delete: jest.Mock<any>;
    };
    $transaction: jest.Mock<any>;
  };

  beforeEach(async () => {
    prisma = {
      asset: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      coupon: {
        findUnique: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
      },
      order: {
        findUnique: jest.fn().mockResolvedValue(null),
        findMany: jest.fn().mockResolvedValue([]),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      $transaction: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<OrderService>(OrderService);
  });

  it('ném NotFoundException khi sản phẩm không tồn tại hoặc đã bị ẩn', async () => {
    prisma.asset.findUnique.mockResolvedValue(null);

    await expect(
      service.create('user-1', {
        assetId: 'asset-missing',
        customerName: 'Nguyen Van A',
        customerPhone: '0901234567',
        customerEmail: 'a@example.com',
      }),
    ).rejects.toThrow(NotFoundException);
  });

  it('ném BadRequestException nếu mã giảm giá không tồn tại hoặc đã hết lượt dùng', async () => {
    prisma.asset.findUnique.mockResolvedValue({
      id: 'asset-1',
      title: 'Lumina Portfolio',
      price: new Decimal(49),
      isPublished: true,
    });

    prisma.coupon.findUnique.mockResolvedValueOnce(null);
    await expect(
      service.create('user-1', {
        assetId: 'asset-1',
        couponCode: 'INVALID99',
        customerName: 'Nguyen Van A',
        customerPhone: '0901234567',
        customerEmail: 'a@example.com',
      }),
    ).rejects.toThrow(BadRequestException);

    prisma.coupon.findUnique.mockResolvedValueOnce({
      id: 'coupon-full',
      code: 'MAXED',
      discountType: 'FIXED',
      discountValue: new Decimal(10),
      maxUses: 5,
      usedCount: 5,
      expiresAt: null,
      isActive: true,
    });
    await expect(
      service.create('user-1', {
        assetId: 'asset-1',
        couponCode: 'MAXED',
        customerName: 'Nguyen Van A',
        customerPhone: '0901234567',
        customerEmail: 'a@example.com',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('áp dụng mã giảm giá FIXED và chạy nguyên tử order.create + coupon.update trong $transaction (không tăng ordersCount ở NEW_REQUEST)', async () => {
    prisma.asset.findUnique.mockResolvedValue({
      id: 'asset-1',
      title: 'Lumina Portfolio',
      price: new Decimal(49),
      isPublished: true,
    });

    prisma.coupon.findUnique.mockResolvedValue({
      id: 'coupon-1',
      code: 'CREATOR10',
      discountType: 'FIXED',
      discountValue: new Decimal(10),
      maxUses: 100,
      usedCount: 5,
      expiresAt: null,
      isActive: true,
    });

    const mockCreatedOrder = {
      id: 'order-1',
      orderCode: 'GH-1234',
      originalAmount: new Decimal(49),
      discountAmount: new Decimal(10),
      totalAmount: new Decimal(39),
    };

    prisma.order.create.mockReturnValue('create-order-op');
    prisma.coupon.update.mockReturnValue('increment-coupon-op');
    prisma.$transaction.mockResolvedValue([mockCreatedOrder, {}]);

    const result = await service.create('user-1', {
      assetId: 'asset-1',
      couponCode: 'creator10',
      customerName: 'Nguyen Van A',
      customerPhone: '0901234567',
      customerEmail: 'a@example.com',
    });

    expect(result).toEqual(mockCreatedOrder);
    expect(prisma.asset.update).not.toHaveBeenCalled();
    expect(prisma.$transaction).toHaveBeenCalledWith([
      'create-order-op',
      'increment-coupon-op',
    ]);
  });

  it('tăng asset.ordersCount khi đơn đã thanh toán chuyển sang COMPLETED và giảm khi hoàn tác', async () => {
    prisma.order.findUnique.mockResolvedValueOnce({
      id: 'order-1',
      assetId: 'asset-1',
      status: OrderStatus.IN_PROGRESS,
      paidAt: new Date(),
    });
    prisma.order.update.mockReturnValue('update-order-completed');
    prisma.asset.update.mockReturnValue('increment-asset-orders');
    prisma.$transaction.mockResolvedValueOnce([{ id: 'order-1', status: OrderStatus.COMPLETED }, {}]);

    await service.update('order-1', { status: OrderStatus.COMPLETED });

    expect(prisma.asset.update).toHaveBeenCalledWith({
      where: { id: 'asset-1' },
      data: { ordersCount: { increment: 1 } },
    });

    prisma.order.findUnique.mockResolvedValueOnce({
      id: 'order-1',
      assetId: 'asset-1',
      status: OrderStatus.COMPLETED,
      paidAt: new Date(),
    });
    prisma.$transaction.mockResolvedValueOnce([{ id: 'order-1', status: OrderStatus.CANCELLED }, {}]);

    await service.update('order-1', { status: OrderStatus.CANCELLED });

    expect(prisma.asset.update).toHaveBeenCalledWith({
      where: { id: 'asset-1' },
      data: { ordersCount: { decrement: 1 } },
    });
  });

  it('chặn cập nhật thủ công đối với đơn chưa thanh toán PayOS hoặc kéo ngược về NEW_REQUEST', async () => {
    prisma.order.findUnique.mockResolvedValueOnce({
      id: 'order-unpaid',
      assetId: 'asset-1',
      status: OrderStatus.NEW_REQUEST,
      paidAt: null,
    });

    await expect(
      service.update('order-unpaid', { status: OrderStatus.CONTACTED }),
    ).rejects.toThrow(BadRequestException);

    prisma.order.findUnique.mockResolvedValueOnce({
      id: 'order-paid',
      assetId: 'asset-1',
      status: OrderStatus.CONTACTED,
      paidAt: new Date(),
    });

    await expect(
      service.update('order-paid', { status: OrderStatus.NEW_REQUEST }),
    ).rejects.toThrow(BadRequestException);
  });

  it('chỉ lấy đơn đã chuyển tiền thành công (paidAt != null) trong findAll cho Admin', async () => {
    prisma.order.findMany.mockResolvedValue([]);

    await service.findAll('admin-1', 'ADMIN' as any);

    expect(prisma.order.findMany).toHaveBeenLastCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          paidAt: { not: null },
        }),
      }),
    );

    const newReqRes = await service.findAll('admin-1', 'ADMIN' as any, OrderStatus.NEW_REQUEST);
    expect(newReqRes).toEqual([]);
  });

  it('tự động hủy các đơn NEW_REQUEST quá hạn 15 phút và hoàn lại lượt Coupon trong cancelExpiredPendingOrders()', async () => {
    prisma.order.findMany.mockResolvedValue([
      {
        id: 'order-stale-1',
        orderCode: 'GH-30M1',
        couponId: 'coupon-1',
        adminNote: null,
      },
      {
        id: 'order-stale-2',
        orderCode: 'GH-30M2',
        couponId: null,
        adminNote: 'Ghi chú sẵn',
      },
    ]);
    prisma.order.update.mockResolvedValue({});
    prisma.coupon.updateMany.mockResolvedValue({ count: 1 });
    prisma.$transaction.mockImplementation(async (ops: any[]) => Promise.all(ops));

    const res = await service.cancelExpiredPendingOrders();

    expect(res.cancelledCount).toBe(2);
    expect(prisma.order.update).toHaveBeenCalledTimes(2);
    expect(prisma.coupon.updateMany).toHaveBeenCalledWith({
      where: { id: 'coupon-1', usedCount: { gt: 0 } },
      data: { usedCount: { decrement: 1 } },
    });
  });
});
