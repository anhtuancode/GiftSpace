// backend/src/modules/assets/assets.service.ts
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';
import { QueryAssetDto } from './dto/query-asset.dto';
import { CreateAssetDto } from './dto/create-asset.dto';
import { generateUniqueSlug } from '../../common/utils/slug.util';
import { Prisma } from '@prisma/client';

@Injectable()
export class AssetsService {
  constructor(private readonly prisma: PrismaService) { }

  // 1. Lấy danh sách sản phẩm (Dùng chung cho cả Public và Admin)
  async findAll(query: QueryAssetDto) {
    const { category, search, includeHidden, page = 1, limit = 9 } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.AssetWhereInput = {
      // Nếu không bật includeHidden thì mặc định chỉ lấy sản phẩm đang bán (isPublished: true)
      ...(includeHidden ? {} : { isPublished: true }),
      ...(category && category !== 'ALL' ? { category } : {}),
      ...(search
        ? {
          OR: [
            { title: { contains: search } },
            { description: { contains: search } },
          ],
        }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.asset.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.asset.count({ where }),
    ]);

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // 2. Chi tiết 1 sản phẩm theo ID hoặc Slug
  async findOne(idOrSlug: string) {
    const asset = await this.prisma.asset.findFirst({
      where: {
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
    });

    if (!asset) {
      throw new NotFoundException('Không tìm thấy mẫu sản phẩm này.');
    }

    await this.prisma.asset.update({
      where: { id: asset.id },
      data: { viewsCount: { increment: 1 } },
    });

    return asset;
  }

  // 3. Tạo sản phẩm mới (Chỉ ADMIN)
  async create(dto: CreateAssetDto) {
    const slug = dto.slug?.trim() || generateUniqueSlug(dto.title);

    const existing = await this.prisma.asset.findUnique({ where: { slug } });
    if (existing) {
      throw new ConflictException('Đường dẫn slug sản phẩm đã tồn tại.');
    }

    return this.prisma.asset.create({
      data: {
        title: dto.title,
        slug,
        description: dto.description,
        category: dto.category,
        techStack: dto.techStack ?? ['Figma', 'Next.js 15', 'Tailwind'],
        thumbnailUrl: dto.thumbnailUrl,
        originalPrice: dto.originalPrice,
        price: dto.price,
        webDemoUrl: dto.webDemoUrl,
        mobileDemoUrl: dto.mobileDemoUrl,
        mobilePerfScore: dto.mobilePerfScore ?? 99,
        interactiveSpeed: dto.interactiveSpeed ?? '< 0.6s',
        isPublished: dto.isPublished ?? true,
      },
    });
  }

  // 4. Cập nhật sản phẩm (Chỉ ADMIN)
  async update(id: string, dto: Partial<CreateAssetDto>) {
    await this.findOne(id);

    return this.prisma.asset.update({
      where: { id },
      data: dto,
    });
  }

  // 5. Xóa sản phẩm (Chỉ ADMIN)
  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.asset.delete({ where: { id } });
    return { deleted: true };
  }


  // 1. Ghi nhận lượt xem sản phẩm (Upsert)
  async recordView(userId: string, assetId: string) {
    return this.prisma.$transaction([
      this.prisma.assetView.upsert({
        where: { userId_assetId: { userId, assetId } },
        update: { viewedAt: new Date() },
        create: { userId, assetId },
      }),
      this.prisma.asset.update({
        where: { id: assetId },
        data: { viewsCount: { increment: 1 } },
      }),
    ]);
  }

  // 2. Lấy danh sách sản phẩm xem gần đây trong 30 ngày
  async getRecentViews(userId: string) {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const views = await this.prisma.assetView.findMany({
      where: {
        userId,
        viewedAt: { gte: thirtyDaysAgo },
      },
      take: 20,
      orderBy: { viewedAt: 'desc' },
      include: {
        asset: {
          select: {
            id: true,
            slug: true,
            title: true,
            description: true,
            price: true,
            thumbnailUrl: true,
            webDemoUrl: true,
            category: true,
          },
        },
      },
    });

    return views.map((v) => ({
      assetId: v.assetId,
      viewedAt: v.viewedAt,
      ...v.asset,
      price: Number(v.asset.price),
    }));
  }

  // 3. Xóa lịch sử xem
  async clearRecentViews(userId: string) {
    await this.prisma.assetView.deleteMany({
      where: { userId },
    });
    return { message: 'Đã xóa toàn bộ lịch sử xem' };
  }

  // 4. Toggle lưu sản phẩm vào Bộ sưu tập
  async toggleSaveAsset(userId: string, assetId: string) {
    const existing = await this.prisma.savedAsset.findUnique({
      where: { userId_assetId: { userId, assetId } },
    });

    if (existing) {
      await this.prisma.savedAsset.delete({
        where: { userId_assetId: { userId, assetId } },
      });
      return { isSaved: false, message: 'Đã bỏ lưu sản phẩm' };
    }

    await this.prisma.savedAsset.create({
      data: { userId, assetId },
    });
    return { isSaved: true, message: 'Đã lưu vào bộ sưu tập' };
  }

  // 5. Lấy danh sách Bộ sưu tập đã lưu
  async getSavedAssets(userId: string) {
    const saved = await this.prisma.savedAsset.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        asset: true,
      },
    });

    return saved.map((s) => ({
      savedAt: s.createdAt,
      ...s.asset,
      price: Number(s.asset.price),
      originalPrice: Number(s.asset.originalPrice),
    }));
  }
}