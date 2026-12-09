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

  // 2. Tạo Mã giảm giá mẫu (Giảm 10%)
  await prisma.coupon.upsert({
    where: { code: 'CREATOR10' },
    update: {
      description: 'Ưu đãi đối tác sáng tạo (-10%)',
      discountType: DiscountType.PERCENTAGE,
      discountValue: 10.0,
    },
    create: {
      code: 'CREATOR10',
      description: 'Ưu đãi đối tác sáng tạo (-10%)',
      discountType: DiscountType.PERCENTAGE,
      discountValue: 10.0,
      maxUses: 500,
      isActive: true,
    },
  });

  // 3. Tạo 5 Sản phẩm mẫu đa dạng danh mục
  const templates = [
    {
      slug: 'veloce-mobile-design-system-ui-kit',
      title: 'Veloce — Mobile Design System & UI Kit',
      description: 'Hệ thống thiết kế Mobile UI Kit hiện đại với hơn 120 màn hình chuẩn iOS/Android, tối ưu cử chỉ vuốt mượt mà.',
      category: 'MOBILE_APPS',
      techStack: ['Figma', 'React Native', 'Tailwind'],
      thumbnailUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
      originalPrice: 990000,
      price: 590000,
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
      description: 'Bộ giao diện quản trị SaaS Dashboard & CRM chuyên sâu, tích hợp sẵn Dark Mode, biểu đồ thời gian thực và bảng phân quyền.',
      category: 'SAAS',
      techStack: ['Figma', 'Next.js 16', 'Tailwind'],
      thumbnailUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=80',
      originalPrice: 1490000,
      price: 990000,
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
      description: 'Template thương mại điện tử tối giản dành cho thời trang, mỹ phẩm và cửa hàng boutique, tích hợp giỏ hàng & checkout.',
      category: 'E_COMMERCE',
      techStack: ['Figma', 'Next.js 16', 'Tailwind'],
      thumbnailUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&auto=format&fit=crop&q=80',
      originalPrice: 1190000,
      price: 790000,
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
      description: 'Portfolio tối ưu Mobile-First cho Studio và Freelancer với hiệu ứng chuyển trang mượt mà và bố cục editorial hiện đại.',
      category: 'PORTFOLIO',
      techStack: ['Figma', 'Next.js 16', 'Tailwind'],
      thumbnailUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&auto=format&fit=crop&q=80',
      originalPrice: 1290000,
      price: 890000,
      webDemoUrl: 'https://nextjs.org',
      mobileDemoUrl: 'https://nextjs.org',
      mobilePerfScore: 99,
      interactiveSpeed: '< 0.6s',
      ordersCount: 41,
      viewsCount: 680,
      isPublished: true,
    },
    {
      slug: 'aurora-creative-landing-web-kit',
      title: 'Aurora — Creative Landing & Brand Web Kit',
      description: 'Landing page giới thiệu sản phẩm số và thương hiệu cá nhân chuẩn SEO, hỗ trợ đa thiết bị và dễ dàng tùy biến nội dung.',
      category: 'WEB_DESIGN',
      techStack: ['Next.js 16', 'TypeScript', 'Tailwind'],
      thumbnailUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80',
      originalPrice: 950000,
      price: 490000,
      webDemoUrl: 'https://nextjs.org',
      mobileDemoUrl: 'https://nextjs.org',
      mobilePerfScore: 99,
      interactiveSpeed: '< 0.5s',
      ordersCount: 15,
      viewsCount: 195,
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