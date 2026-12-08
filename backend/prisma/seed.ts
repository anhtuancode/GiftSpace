import { PrismaClient, Role, DiscountType, AuthProvider } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Đang đồng bộ dữ liệu mẫu GiftSpace (7 bảng tinh gọn)...');

  // 1. Tạo tài khoản Admin
  const hashedPassword = await bcrypt.hash('password123', 10);
  await prisma.user.upsert({
    where: { email: 'lead1122@giftspace.vn' },
    update: { role: Role.ADMIN },
    create: {
      email: 'lead1122@giftspace.vn',
      name: 'Studio Aurora (Admin)',
      phone: '0789496755',
      password: hashedPassword,
      role: Role.ADMIN,
      provider: AuthProvider.EMAIL,
    },
  });

  // 2. Tạo Mã giảm giá mẫu
  await prisma.coupon.upsert({
    where: { code: 'CREATOR10' },
    update: {},
    create: {
      code: 'CREATOR10',
      description: 'Ưu đãi đối tác sáng tạo (-$10)',
      discountType: DiscountType.FIXED,
      discountValue: 10.0,
      maxUses: 500,
      isActive: true,
    },
  });

  // 3. Tạo 4 Sản phẩm mẫu
  const templates = [
    {
      slug: 'veloce-mobile-design-system-ui-kit',
      title: 'Veloce — Mobile Design System & UI Kit',
      description: 'Hệ thống thiết kế Mobile UI Kit hiện đại với hơn 120 màn hình chuẩn iOS/Android.',
      category: 'MOBILE_APPS',
      techStack: ['Figma', 'React Native', 'Tailwind'],
      thumbnailUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
      originalPrice: 59.0,
      price: 39.0,
      webDemoUrl: 'https://nextjs.org',
      mobileDemoUrl: 'https://nextjs.org',
      mobilePerfScore: 99,
      interactiveSpeed: '< 0.5s',
      ordersCount: 18,
      viewsCount: 240,
      isPublished: true,
    },
    {
      slug: 'nexus-saas-analytics-crm-suite',
      title: 'Nexus — SaaS Analytics & CRM Suite',
      description: 'Bộ giao diện quản trị SaaS Dashboard & CRM chuyên sâu, tích hợp sẵn Dark Mode.',
      category: 'SAAS',
      techStack: ['Figma', 'Next.js 15', 'Tailwind'],
      thumbnailUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop&q=80',
      originalPrice: 89.0,
      price: 59.0,
      webDemoUrl: 'https://nextjs.org',
      mobileDemoUrl: 'https://nextjs.org',
      mobilePerfScore: 98,
      interactiveSpeed: '< 0.6s',
      ordersCount: 32,
      viewsCount: 512,
      isPublished: true,
    },
    {
      slug: 'atelier-minimalist-ecommerce-ui-kit',
      title: 'Atelier — Minimalist E-commerce UI Kit',
      description: 'Template thương mại điện tử tối giản dành cho thời trang, mỹ phẩm và cửa hàng.',
      category: 'E_COMMERCE',
      techStack: ['Figma', 'Next.js 15', 'Tailwind'],
      thumbnailUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&auto=format&fit=crop&q=80',
      originalPrice: 69.0,
      price: 45.0,
      webDemoUrl: 'https://nextjs.org',
      mobileDemoUrl: 'https://nextjs.org',
      mobilePerfScore: 99,
      interactiveSpeed: '< 0.4s',
      ordersCount: 24,
      viewsCount: 310,
      isPublished: true,
    },
    {
      slug: 'lumina-agency-portfolio-template',
      title: 'Lumina — Agency Portfolio Template',
      description: 'Experience a seamless mobile-first portfolio engineered with butter-smooth 120Hz gesture navigation.',
      category: 'PORTFOLIO',
      techStack: ['Figma', 'Next.js 15', 'Tailwind'],
      thumbnailUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&auto=format&fit=crop&q=80',
      originalPrice: 79.0,
      price: 49.0,
      webDemoUrl: 'https://nextjs.org',
      mobileDemoUrl: 'https://nextjs.org',
      mobilePerfScore: 99,
      interactiveSpeed: '< 0.6s',
      ordersCount: 41,
      viewsCount: 680,
      isPublished: true,
    },
  ];

  for (const tpl of templates) {
    await prisma.asset.upsert({
      where: { slug: tpl.slug },
      update: tpl,
      create: tpl,
    });
  }

  console.log('✅ Đồng bộ MySQL & Seed dữ liệu hoàn tất!');
}

main()
  .catch((e) => {
    console.error('❌ Lỗi seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });