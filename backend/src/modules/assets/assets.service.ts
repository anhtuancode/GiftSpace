// backend/src/modules/assets/assets.service.ts
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';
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

  // 6. Kiểm tra an toàn URL demo có cho phép nhúng iframe hay không (Chống SSRF)
  async checkDemoEmbeddable(rawUrl: string) {
    if (!rawUrl || !rawUrl.trim()) {
      throw new BadRequestException('Thiếu tham số url để kiểm tra Live Demo');
    }

    let currentUrl = await this.assertPublicHttpUrl(rawUrl.trim());
    const maxRedirects = 3;

    try {
      for (let hop = 0; hop <= maxRedirects; hop++) {
        const res = await this.fetchHeadersWithTimeout(currentUrl);

        if (res.status >= 300 && res.status < 400) {
          const location = res.headers.get('location');
          await res.body?.cancel();
          if (!location || hop === maxRedirects) {
            return {
              url: currentUrl.toString(),
              embeddable: true,
              checked: false,
              reason: null,
            };
          }
          const nextCandidate = new URL(location, currentUrl).toString();
          currentUrl = await this.assertPublicHttpUrl(nextCandidate);
          continue;
        }

        const policyResult = this.evaluateFramePolicy(res.headers);
        await res.body?.cancel();

        return {
          url: currentUrl.toString(),
          embeddable: policyResult.embeddable,
          checked: true,
          reason: policyResult.reason,
        };
      }
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      return {
        url: currentUrl.toString(),
        embeddable: true,
        checked: false,
        reason: null,
      };
    }

    return {
      url: currentUrl.toString(),
      embeddable: true,
      checked: false,
      reason: null,
    };
  }

  private async fetchHeadersWithTimeout(targetUrl: URL): Promise<Response> {
    const headers = {
      'User-Agent':
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    };

    const runFetch = async (method: 'HEAD' | 'GET') => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      try {
        return await fetch(targetUrl.toString(), {
          method,
          headers,
          redirect: 'manual',
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timeout);
      }
    };

    const headRes = await runFetch('HEAD');
    if (headRes.status === 405 || headRes.status === 501) {
      await headRes.body?.cancel();
      return runFetch('GET');
    }
    return headRes;
  }

  private evaluateFramePolicy(headers: Headers): {
    embeddable: boolean;
    reason: string | null;
  } {
    const xFrameOptions = (headers.get('x-frame-options') || '').trim().toLowerCase();
    if (xFrameOptions === 'deny' || xFrameOptions === 'sameorigin') {
      return {
        embeddable: false,
        reason: `Trang web chặn nhúng trong khung giả lập (X-Frame-Options: ${xFrameOptions.toUpperCase()}).`,
      };
    }

    const csp = headers.get('content-security-policy') || '';
    const directives = csp
      .split(';')
      .map((part) => part.trim())
      .filter(Boolean);

    const frameAncestors = directives.find((d) =>
      d.toLowerCase().startsWith('frame-ancestors'),
    );

    if (frameAncestors) {
      const sources = frameAncestors
        .split(/\s+/)
        .slice(1)
        .map((s) => s.toLowerCase());

      const allowsAnyExternal = sources.some(
        (s) => s === '*' || s === 'https:' || s === 'http:',
      );

      if (!allowsAnyExternal) {
        return {
          embeddable: false,
          reason:
            'Trang web áp dụng chính sách Content-Security-Policy (frame-ancestors) không cho phép nhúng từ tên miền ngoài.',
        };
      }
    }

    return { embeddable: true, reason: null };
  }

  private async assertPublicHttpUrl(rawUrl: string): Promise<URL> {
    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      throw new BadRequestException('URL demo không hợp lệ');
    }

    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new BadRequestException('Chỉ hỗ trợ URL HTTP hoặc HTTPS');
    }
    if (parsed.username || parsed.password) {
      throw new BadRequestException('URL không được chứa thông tin đăng nhập');
    }

    const host = parsed.hostname.replace(/^\[|\]$/g, '').toLowerCase();
    if (
      !host ||
      host === 'localhost' ||
      host.endsWith('.localhost') ||
      host.endsWith('.local') ||
      host.endsWith('.internal')
    ) {
      throw new BadRequestException('Không được phép truy cập địa chỉ nội bộ');
    }

    if (isIP(host) !== 0) {
      if (this.isPrivateOrReservedIp(host)) {
        throw new BadRequestException('Không được phép truy cập IP nội bộ');
      }
      return parsed;
    }

    let records: { address: string }[];
    try {
      records = await lookup(host, { all: true });
    } catch {
      throw new BadRequestException('Không thể phân giải tên miền của URL demo');
    }

    if (!records.length || records.some((r) => this.isPrivateOrReservedIp(r.address))) {
      throw new BadRequestException('Tên miền trỏ tới dải IP không hợp lệ');
    }

    return parsed;
  }

  private isPrivateOrReservedIp(ip: string): boolean {
    const normalized = ip.replace(/^\[|\]$/g, '').toLowerCase();
    const version = isIP(normalized);

    if (version === 4) {
      const octets = normalized.split('.').map((n) => Number(n));
      if (octets.length !== 4 || octets.some((n) => Number.isNaN(n))) return true;
      const [a, b, c] = octets;

      if (a === 0 || a === 10 || a === 127) return true;
      if (a === 100 && b >= 64 && b <= 127) return true;
      if (a === 169 && b === 254) return true;
      if (a === 172 && b >= 16 && b <= 31) return true;
      if (a === 192 && b === 0 && (c === 0 || c === 2)) return true;
      if (a === 192 && b === 168) return true;
      if (a === 198 && (b === 18 || b === 19)) return true;
      if (a === 198 && b === 51 && c === 100) return true;
      if (a === 203 && b === 0 && c === 113) return true;
      if (a >= 224) return true;
      return false;
    }

    if (version === 6) {
      if (normalized === '::' || normalized === '::1') return true;
      if (normalized.startsWith('::ffff:')) {
        const mapped = normalized.slice(7);
        if (isIP(mapped) === 4) {
          return this.isPrivateOrReservedIp(mapped);
        }
        const hexParts = mapped.split(':');
        if (hexParts.length === 2) {
          const high = parseInt(hexParts[0], 16);
          const low = parseInt(hexParts[1], 16);
          if (!Number.isNaN(high) && !Number.isNaN(low)) {
            const ipv4 = `${(high >> 8) & 0xff}.${high & 0xff}.${(low >> 8) & 0xff}.${low & 0xff}`;
            return this.isPrivateOrReservedIp(ipv4);
          }
        }
        return true;
      }

      const firstHex = normalized.split(':')[0] || '';
      if (/^fe[89ab][0-9a-f]?$/i.test(firstHex)) return true; // fe80::/10 link-local
      if (/^f[cd][0-9a-f]{0,2}$/i.test(firstHex)) return true; // fc00::/7 ULA
      if (/^ff[0-9a-f]{0,2}$/i.test(firstHex)) return true; // ff00::/8 multicast
      if (/^fec[0-9a-f]?$/i.test(firstHex)) return true; // site-local
      return false;
    }

    return true;
  }
}