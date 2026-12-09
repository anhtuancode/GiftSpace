// backend/src/modules/analytics/analytics.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';
import { OrderStatus, Role } from '@prisma/client';

export type TimeRange = 'today' | '7d' | '30d';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  private getTimeBoundaries(range: TimeRange = '7d') {
    const now = new Date();
    const currentStart = new Date(now);
    const prevStart = new Date(now);
    const prevEnd = new Date(now);

    if (range === 'today') {
      currentStart.setHours(0, 0, 0, 0);

      prevStart.setDate(now.getDate() - 1);
      prevStart.setHours(0, 0, 0, 0);
      prevEnd.setDate(now.getDate() - 1);
    } else {
      const days = range === '30d' ? 30 : 7;
      currentStart.setDate(now.getDate() - days);
      currentStart.setHours(0, 0, 0, 0);

      prevStart.setDate(now.getDate() - days * 2);
      prevStart.setHours(0, 0, 0, 0);

      prevEnd.setDate(now.getDate() - days);
      prevEnd.setHours(0, 0, 0, 0);
    }

    return { now, currentStart, prevStart, prevEnd };
  }

  private calculateGrowth(current: number, prev: number): number | null {
    if (prev === 0) return current > 0 ? 100 : null;
    const growth = ((current - prev) / prev) * 100;
    return Math.round(growth * 10) / 10;
  }

  private getOrderStatusLabel(status: OrderStatus): string {
    const labels: Record<OrderStatus, string> = {
      [OrderStatus.NEW_REQUEST]: 'Chờ thanh toán',
      [OrderStatus.CONTACTED]: 'Đã thanh toán',
      [OrderStatus.IN_PROGRESS]: 'Đang thiết lập',
      [OrderStatus.COMPLETED]: 'Hoàn tất',
      [OrderStatus.CANCELLED]: 'Đã hủy',
    };
    return labels[status] ?? 'Đang xử lý';
  }

  async getDashboardOverview(range: TimeRange = '7d') {
    const { now, currentStart, prevStart, prevEnd } = this.getTimeBoundaries(range);

    const [
      revenueCurrent,
      revenuePrev,
      ordersCurrent,
      ordersPrev,
      activeAssetsCount,
      distinctCategories,
      newCustomersCurrent,
      newCustomersPrev,
      recentOrders,
      topAssets,
    ] = await Promise.all([
      // Doanh thu chỉ tính đơn hoàn tất
      this.prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: {
          createdAt: { gte: currentStart, lte: now },
          status: OrderStatus.COMPLETED,
        },
      }),
      this.prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: {
          createdAt: { gte: prevStart, lte: prevEnd },
          status: OrderStatus.COMPLETED,
        },
      }),

      // Thống kê đơn hàng đã thanh toán thành công trong kỳ
      this.prisma.order.groupBy({
        by: ['status'],
        where: {
          createdAt: { gte: currentStart, lte: now },
          paidAt: { not: null },
          status: { not: OrderStatus.NEW_REQUEST },
        },
        _count: { _all: true },
      }),
      // Đơn hàng đã thanh toán kỳ trước
      this.prisma.order.count({
        where: {
          createdAt: { gte: prevStart, lte: prevEnd },
          paidAt: { not: null },
          status: { not: OrderStatus.NEW_REQUEST },
        },
      }),

      // Sản phẩm & danh mục đang hoạt động
      this.prisma.asset.count({
        where: { isPublished: true },
      }),
      this.prisma.asset.findMany({
        where: { isPublished: true },
        select: { category: true },
        distinct: ['category'],
      }),

      // Khách hàng mới
      this.prisma.user.count({
        where: {
          role: Role.USER,
          createdAt: { gte: currentStart, lte: now },
        },
      }),
      this.prisma.user.count({
        where: {
          role: Role.USER,
          createdAt: { gte: prevStart, lte: prevEnd },
        },
      }),

      // 5 đơn hàng đã thanh toán gần nhất
      this.prisma.order.findMany({
        where: {
          paidAt: { not: null },
          status: { not: OrderStatus.NEW_REQUEST },
        },
        take: 5,
        orderBy: { paidAt: 'desc' },
        include: {
          asset: { select: { title: true } },
        },
      }),

      // 4 sản phẩm có doanh thu thực tế (đơn COMPLETED, đã trừ giảm giá) cao nhất trong kỳ
      this.prisma.order.groupBy({
        by: ['assetId'],
        where: {
          status: OrderStatus.COMPLETED,
          createdAt: { gte: currentStart, lte: now },
        },
        _sum: { totalAmount: true },
        _count: { _all: true },
        orderBy: {
          _sum: { totalAmount: 'desc' },
        },
        take: 4,
      }),
    ]);

    // Lấy thông tin Asset & doanh thu kỳ trước cho các sản phẩm bán chạy
    const topAssetIds = topAssets.map((t) => t.assetId);
    const [assetMetaList, prevTopStats] =
      topAssetIds.length > 0
        ? await Promise.all([
            this.prisma.asset.findMany({
              where: { id: { in: topAssetIds } },
              select: { id: true, title: true },
            }),
            this.prisma.order.groupBy({
              by: ['assetId'],
              where: {
                assetId: { in: topAssetIds },
                status: OrderStatus.COMPLETED,
                createdAt: { gte: prevStart, lte: prevEnd },
              },
              _sum: { totalAmount: true },
            }),
          ])
        : [[], []];

    const assetTitleMap = new Map(assetMetaList.map((a) => [a.id, a.title]));
    const prevRevenueMap = new Map(
      prevTopStats.map((p) => [p.assetId, Number(p._sum.totalAmount || 0)]),
    );

    // Xử lý thống kê đơn hàng
    const ordersCurrentCount = ordersCurrent.reduce((acc, curr) => acc + curr._count._all, 0);
    const completedOrdersCount =
      ordersCurrent.find((o) => o.status === OrderStatus.COMPLETED)?._count._all || 0;

    const currentRev = Number(revenueCurrent._sum.totalAmount || 0);
    const prevRev = Number(revenuePrev._sum.totalAmount || 0);

    const completionRate =
      ordersCurrentCount > 0
        ? Math.round((completedOrdersCount / ordersCurrentCount) * 1000) / 10
        : 0;

    // Chuẩn hoá top bán chạy theo doanh thu thực tế (Order.totalAmount của đơn COMPLETED)
    const maxRevenue =
      topAssets.length > 0
        ? Math.max(...topAssets.map((a) => Number(a._sum.totalAmount || 0)), 1)
        : 1;

    const formattedTopTemplates = topAssets.map((row, index) => {
      const sales = row._count._all;
      const totalRev = Number(row._sum.totalAmount || 0);
      const prevAssetRev = prevRevenueMap.get(row.assetId) ?? 0;
      const growthRate = this.calculateGrowth(totalRev, prevAssetRev);
      const growthLabel =
        growthRate === null
          ? 'Mới'
          : `${growthRate >= 0 ? '+' : ''}${growthRate}%`;

      return {
        rank: index + 1,
        id: row.assetId,
        name: assetTitleMap.get(row.assetId) || 'Sản phẩm đã xóa',
        revenue: `${Math.round(totalRev).toLocaleString('vi-VN')}đ`,
        sales: `${sales} lượt hoàn tất`,
        growthRate,
        growth: growthLabel,
        progress: Math.round((totalRev / maxRevenue) * 100),
      };
    });

    // Chuẩn hoá giao dịch gần đây khớp đúng DashboardData của Frontend
    const formattedRecentOrders = recentOrders.map((ord) => {
      const rawName = ord.customerName?.trim() || 'Khách hàng';
      const nameParts = rawName.split(/\s+/);
      const initials =
        nameParts.length >= 2
          ? (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase()
          : rawName.slice(0, 2).toUpperCase();

      return {
        id: ord.id,
        code: ord.orderCode || `ORD-${ord.id.slice(-6).toUpperCase()}`,
        name: rawName, // Khớp với trường name của component
        product: ord.asset?.title || 'Template tùy chỉnh', // Khớp với trường product
        amount: `${Math.round(Number(ord.totalAmount || 0)).toLocaleString('vi-VN')}đ`,
        status: ord.status,
        statusLabel: this.getOrderStatusLabel(ord.status),
        initials,
      };
    });

    return {
      kpis: {
        revenue: {
          current: currentRev,
          growthRate: this.calculateGrowth(currentRev, prevRev),
        },
        newOrders: {
          current: ordersCurrentCount,
          completionRate,
          growthRate: this.calculateGrowth(ordersCurrentCount, ordersPrev),
        },
        activeAssets: {
          total: activeAssetsCount,
          activeCategories: distinctCategories.length,
        },
        newCustomers: {
          current: newCustomersCurrent,
          growthRate: this.calculateGrowth(newCustomersCurrent, newCustomersPrev),
        },
      },
      recentTransactions: formattedRecentOrders,
      topSellingTemplates: formattedTopTemplates,
    };
  }
}