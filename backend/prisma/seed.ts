import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();
const YEAR = new Date().getFullYear().toString();
const PUBLIC_DIR = path.join(__dirname, '../public');
const HTML_IMG_DIR = path.join(__dirname, '../../html/images');

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function naturalSort(files: string[]) {
  return files.sort((a, b) => {
    const numA = parseInt(a.match(/(\d+)/)?.[1] || '0', 10);
    const numB = parseInt(b.match(/(\d+)/)?.[1] || '0', 10);
    return numA - numB;
  });
}

function copyImages(sourceDir: string, targetDir: string, prefix = 'img'): Record<string, string> {
  const absoluteSourceDir = path.isAbsolute(sourceDir) ? sourceDir : path.join(HTML_IMG_DIR, sourceDir);
  if (!fs.existsSync(absoluteSourceDir)) {
    console.warn(`  Source directory not found: ${absoluteSourceDir}`);
    return {};
  }
  ensureDir(targetDir);
  const files = naturalSort(fs.readdirSync(absoluteSourceDir).filter(f => /\.(jpg|jpeg|png|webp|avif)$/i.test(f)));
  const map: Record<string, string> = {};
  files.forEach((file, i) => {
    const ext = path.extname(file);
    const newName = `${prefix}-${i + 1}${ext}`;
    fs.copyFileSync(path.join(absoluteSourceDir, file), path.join(targetDir, newName));
    map[file] = `${YEAR}/${newName}`;
  });
  return map;
}

async function main() {
  console.log('Seeding database with comprehensive sample data...');

  const yearDir = path.join(PUBLIC_DIR, YEAR);
  console.log(`Copying images to ${yearDir}...`);

  const productLargeMap = copyImages('product/large-size', yearDir, 'product');
  const productSmallMap = copyImages('product/small-size', yearDir, 'small');
  const productDetailsMap = copyImages('product-details', yearDir, 'detail');
  const featuredProductMap = copyImages('featured-product', yearDir, 'featured');
  const bannerMap = copyImages('banner', yearDir, 'banner');
  const sliderMap = copyImages('slider', yearDir, 'slider');
  const blogMap = copyImages('blog-banner', yearDir, 'blog');
  const bgBannerMap = copyImages('bg-banner', yearDir, 'bg-banner');
  const shippingIconMap = copyImages('shipping-icon', yearDir, 'shipping');
  const paymentMap = copyImages('payment', yearDir, 'payment');
  const logoMap = copyImages('menu/logo', yearDir, 'logo');
  const teamMap = copyImages('team', yearDir, 'team');
  const wishlistMap = copyImages('wishlist-thumb', yearDir, 'wishlist');
  const staticTopMap = copyImages('static-top', yearDir, 'static-top');
  const aboutUsIconMap = copyImages('about-us/icon', yearDir, 'about-icon');

  const img = (map: Record<string, string>, file: string) => map[file] || `${YEAR}/placeholder.jpg`;

  // Clean existing data
  console.log('Cleaning existing data...');
  await prisma.rolePermission.deleteMany();
  await prisma.roleAssignment.deleteMany();
  await prisma.role.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.loyaltyPoint.deleteMany();
  await prisma.productQa.deleteMany();
  await prisma.review.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.inventoryHistory.deleteMany();
  await prisma.inventory.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.return.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.orderStatusHistory.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.giftCard.deleteMany();
  await prisma.banner.deleteMany();
  await prisma.cmsPage.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.product.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.category.deleteMany();
  await prisma.address.deleteMany();
  await prisma.user.deleteMany();

  // ─── Permissions ─────────────────────────────────────────
  console.log('Creating permissions...');
  const permissionData = [
    { name: 'View Products', slug: 'products.view', group: 'products', description: 'View product listings and details' },
    { name: 'Create Products', slug: 'products.create', group: 'products', description: 'Create new products' },
    { name: 'Edit Products', slug: 'products.edit', group: 'products', description: 'Update existing products' },
    { name: 'Delete Products', slug: 'products.delete', group: 'products', description: 'Delete products' },
    { name: 'View Orders', slug: 'orders.view', group: 'orders', description: 'View all orders' },
    { name: 'Create Orders', slug: 'orders.create', group: 'orders', description: 'Place new orders' },
    { name: 'Edit Orders', slug: 'orders.edit', group: 'orders', description: 'Update order status/details' },
    { name: 'Cancel Orders', slug: 'orders.cancel', group: 'orders', description: 'Cancel orders' },
    { name: 'View Users', slug: 'users.view', group: 'users', description: 'View user profiles and lists' },
    { name: 'Create Users', slug: 'users.create', group: 'users', description: 'Create new users' },
    { name: 'Edit Users', slug: 'users.edit', group: 'users', description: 'Update user profiles' },
    { name: 'Delete Users', slug: 'users.delete', group: 'users', description: 'Delete or suspend users' },
    { name: 'Manage Roles', slug: 'roles.manage', group: 'roles', description: 'Create, edit, and delete roles' },
    { name: 'Assign Roles', slug: 'roles.assign', group: 'roles', description: 'Assign roles to users' },
    { name: 'Manage Permissions', slug: 'permissions.manage', group: 'roles', description: 'Manage permission definitions' },
    { name: 'View Categories', slug: 'categories.view', group: 'categories', description: 'View categories' },
    { name: 'Manage Categories', slug: 'categories.manage', group: 'categories', description: 'Create, edit, delete categories' },
    { name: 'View Brands', slug: 'brands.view', group: 'brands', description: 'View brands' },
    { name: 'Manage Brands', slug: 'brands.manage', group: 'brands', description: 'Create, edit, delete brands' },
    { name: 'View Inventory', slug: 'inventory.view', group: 'inventory', description: 'View stock levels' },
    { name: 'Manage Inventory', slug: 'inventory.manage', group: 'inventory', description: 'Adjust stock and thresholds' },
    { name: 'Manage Coupons', slug: 'coupons.manage', group: 'promotions', description: 'Create, edit, delete coupons' },
    { name: 'Manage Offers', slug: 'offers.manage', group: 'promotions', description: 'Create, edit, delete offers' },
    { name: 'Manage Banners', slug: 'banners.manage', group: 'cms', description: 'Manage banner advertisements' },
    { name: 'Manage CMS', slug: 'cms.manage', group: 'cms', description: 'Manage CMS pages' },
    { name: 'Manage Blog', slug: 'blog.manage', group: 'cms', description: 'Manage blog posts' },
    { name: 'View Reports', slug: 'reports.view', group: 'reports', description: 'View sales and analytics reports' },
    { name: 'Manage Reviews', slug: 'reviews.manage', group: 'reviews', description: 'Moderate product reviews' },
    { name: 'Manage Returns', slug: 'returns.manage', group: 'returns', description: 'Process return requests' },
    { name: 'Manage Payments', slug: 'payments.manage', group: 'payments', description: 'Manage payments and refunds' },
    { name: 'View Dashboard', slug: 'dashboard.view', group: 'dashboard', description: 'View admin dashboard' },
    { name: 'Manage Shipping', slug: 'shipping.manage', group: 'shipping', description: 'Manage shipping methods and rates' },
    { name: 'Manage Tax', slug: 'tax.manage', group: 'tax', description: 'Manage tax rates' },
    { name: 'Manage Notifications', slug: 'notifications.manage', group: 'notifications', description: 'Send broadcast notifications' },
    { name: 'View Audit Logs', slug: 'audit-logs.view', group: 'audit', description: 'View audit trail' },
    { name: 'Manage Gift Cards', slug: 'gift-cards.manage', group: 'promotions', description: 'Create, edit, delete gift cards' },
    { name: 'Manage Loyalty', slug: 'loyalty.manage', group: 'loyalty', description: 'Manage loyalty points program' },
  ];
  await prisma.permission.createMany({ data: permissionData });
  const permissions = await prisma.permission.findMany();

  // ─── Roles ────────────────────────────────────────────────
  console.log('Creating roles...');
  const superAdminRole = await prisma.role.create({
    data: { name: 'Super Admin', slug: 'super-admin', description: 'Full system access with all permissions', userType: 'admin_user', isSystem: true },
  });
  const adminRole = await prisma.role.create({
    data: { name: 'Admin', slug: 'admin', description: 'Administrative access with core management permissions', userType: 'admin_user', isSystem: true },
  });
  const managerRole = await prisma.role.create({
    data: { name: 'Manager', slug: 'manager', description: 'Limited admin access for day-to-day operations', userType: 'admin_user', isSystem: false },
  });
  const customerRole = await prisma.role.create({
    data: { name: 'Customer', slug: 'customer', description: 'Standard customer account', userType: 'customer', isSystem: true },
  });
  const vendorRole = await prisma.role.create({
    data: { name: 'Vendor', slug: 'vendor', description: 'Vendor/seller account', userType: 'vendor', isSystem: true },
  });
  const deliveryRole = await prisma.role.create({
    data: { name: 'Delivery', slug: 'delivery', description: 'Delivery personnel account', userType: 'delivery', isSystem: true },
  });

  // ─── Role-Permission Assignments ─────────────────────────
  await prisma.rolePermission.createMany({
    data: permissions.map((p) => ({ roleId: superAdminRole.id, permissionId: p.id })),
  });

  const adminPermSlugs = [
    'products.view', 'products.create', 'products.edit', 'products.delete',
    'orders.view', 'orders.edit', 'orders.cancel',
    'users.view', 'users.create', 'users.edit',
    'categories.view', 'categories.manage',
    'brands.view', 'brands.manage',
    'inventory.view', 'inventory.manage',
    'coupons.manage', 'offers.manage',
    'banners.manage', 'cms.manage', 'blog.manage',
    'reports.view', 'reviews.manage', 'returns.manage', 'payments.manage',
    'dashboard.view', 'shipping.manage', 'tax.manage',
    'notifications.manage', 'gift-cards.manage', 'loyalty.manage',
  ];
  const adminPerms = permissions.filter((p) => adminPermSlugs.includes(p.slug));
  await prisma.rolePermission.createMany({
    data: adminPerms.map((p) => ({ roleId: adminRole.id, permissionId: p.id })),
  });

  const managerPermSlugs = [
    'products.view', 'products.create', 'products.edit',
    'orders.view', 'orders.edit',
    'users.view',
    'categories.view', 'categories.manage',
    'brands.view', 'brands.manage',
    'inventory.view', 'inventory.manage',
    'banners.manage',
    'reports.view', 'reviews.manage', 'returns.manage',
    'dashboard.view',
  ];
  const managerPerms = permissions.filter((p) => managerPermSlugs.includes(p.slug));
  await prisma.rolePermission.createMany({
    data: managerPerms.map((p) => ({ roleId: managerRole.id, permissionId: p.id })),
  });

  const customerPermSlugs = ['products.view', 'orders.create', 'orders.view'];
  const customerPerms = permissions.filter((p) => customerPermSlugs.includes(p.slug));
  await prisma.rolePermission.createMany({
    data: customerPerms.map((p) => ({ roleId: customerRole.id, permissionId: p.id })),
  });

  const vendorPermSlugs = [
    'products.view', 'products.create', 'products.edit',
    'orders.view', 'orders.edit',
    'inventory.view', 'inventory.manage',
  ];
  const vendorPerms = permissions.filter((p) => vendorPermSlugs.includes(p.slug));
  await prisma.rolePermission.createMany({
    data: vendorPerms.map((p) => ({ roleId: vendorRole.id, permissionId: p.id })),
  });

  const deliveryPermSlugs = ['orders.view', 'orders.edit'];
  const deliveryPerms = permissions.filter((p) => deliveryPermSlugs.includes(p.slug));
  await prisma.rolePermission.createMany({
    data: deliveryPerms.map((p) => ({ roleId: deliveryRole.id, permissionId: p.id })),
  });

  const password = await bcrypt.hash('password123', 12);

  // ─── Users ────────────────────────────────────────────────
  console.log('Creating users...');
  const admin = await prisma.user.create({
    data: {
      name: 'Admin',
      email: 'admin@ecommerce.test',
      password,
      role: 'super_admin',
      userType: 'admin_user',
      emailVerified: true,
    },
  });

  const customer = await prisma.user.create({
    data: {
      name: 'John Doe',
      email: 'john@ecommerce.test',
      phone: '+1234567890',
      password,
      role: 'customer',
      userType: 'customer',
      emailVerified: true,
      avatar: img(wishlistMap, '1.jpg'),
    },
  });

  const customer2 = await prisma.user.create({
    data: {
      name: 'Jane Smith',
      email: 'jane@ecommerce.test',
      phone: '+1987654321',
      password,
      role: 'customer',
      userType: 'customer',
      emailVerified: true,
      avatar: img(wishlistMap, '2.jpg'),
    },
  });

  const customer3 = await prisma.user.create({
    data: {
      name: 'Alice Johnson',
      email: 'alice@ecommerce.test',
      phone: '+1122334455',
      password,
      role: 'customer',
      userType: 'customer',
      emailVerified: true,
    },
  });

  const vendor = await prisma.user.create({
    data: {
      name: 'Tech Vendor',
      email: 'vendor@ecommerce.test',
      phone: '+1555666777',
      password,
      role: 'vendor',
      userType: 'vendor',
      emailVerified: true,
    },
  });

  await prisma.roleAssignment.createMany({
    data: [
      { userId: admin.id, roleId: superAdminRole.id },
      { userId: customer.id, roleId: customerRole.id },
      { userId: customer2.id, roleId: customerRole.id },
      { userId: customer3.id, roleId: customerRole.id },
      { userId: vendor.id, roleId: vendorRole.id },
    ],
  });

  // ─── Addresses ────────────────────────────────────────────
  console.log('Creating addresses...');
  const addr1 = await prisma.address.create({
    data: {
      userId: customer.id,
      label: 'Home',
      fullName: 'John Doe',
      phone: '+1234567890',
      line1: '6688 Princess Road',
      line2: 'Greater London',
      city: 'London',
      state: 'London',
      pincode: 'BAS 23JK',
      country: 'UK',
      isDefault: true,
    },
  });

  const addr2 = await prisma.address.create({
    data: {
      userId: customer.id,
      label: 'Work',
      fullName: 'John Doe',
      phone: '+1234567890',
      line1: '123 Business Ave',
      line2: 'Tech Park',
      city: 'London',
      state: 'London',
      pincode: 'EC1 4AB',
      country: 'UK',
    },
  });

  await prisma.address.create({
    data: {
      userId: customer2.id,
      label: 'Home',
      fullName: 'Jane Smith',
      phone: '+1987654321',
      line1: '456 Oak Street',
      line2: 'Apartment 7B',
      city: 'Manchester',
      state: 'Greater Manchester',
      pincode: 'M1 1AA',
      country: 'UK',
      isDefault: true,
    },
  });

  await prisma.address.create({
    data: {
      userId: customer3.id,
      label: 'Home',
      fullName: 'Alice Johnson',
      phone: '+1122334455',
      line1: '789 Pine Avenue',
      city: 'Birmingham',
      state: 'West Midlands',
      pincode: 'B1 1AA',
      country: 'UK',
      isDefault: true,
    },
  });

  // ─── Categories ───────────────────────────────────────────
  console.log('Creating categories...');
  const electronics = await prisma.category.create({
    data: { name: 'Electronics', slug: 'electronics', description: 'Electronic devices and accessories', image: img(bannerMap, '1_1.jpg'), sortOrder: 1 },
  });

  const laptops = await prisma.category.create({
    data: { name: 'Laptops', slug: 'laptops', parentId: electronics.id, description: 'Laptops and notebooks for work and play', image: img(productLargeMap, '3.jpg'), sortOrder: 1 },
  });

  const smartphones = await prisma.category.create({
    data: { name: 'Smartphones', slug: 'smartphones', parentId: electronics.id, description: 'Smartphones and accessories from top brands', image: img(productLargeMap, '1.jpg'), sortOrder: 2 },
  });

  const cameras = await prisma.category.create({
    data: { name: 'Cameras', slug: 'cameras', parentId: electronics.id, description: 'Cameras and photography equipment', image: img(productLargeMap, '4.jpg'), sortOrder: 3 },
  });

  const tvAudio = await prisma.category.create({
    data: { name: 'TV & Audio', slug: 'tv-audio', parentId: electronics.id, description: 'Televisions and audio systems', image: img(productLargeMap, '7.jpg'), sortOrder: 4 },
  });

  const headphone = await prisma.category.create({
    data: { name: 'Headphones', slug: 'headphones', parentId: electronics.id, description: 'Headphones, earphones and audio accessories', image: img(productLargeMap, '9.jpg'), sortOrder: 5 },
  });

  const smartwatch = await prisma.category.create({
    data: { name: 'Smartwatches', slug: 'smartwatches', parentId: electronics.id, description: 'Smartwatches and wearable technology', image: img(productLargeMap, '8.jpg'), sortOrder: 6 },
  });

  const accessories = await prisma.category.create({
    data: { name: 'Accessories', slug: 'accessories', parentId: electronics.id, description: 'Electronic accessories and peripherals', image: img(productSmallMap, '5.jpg'), sortOrder: 7 },
  });

  const clothing = await prisma.category.create({
    data: { name: 'Clothing', slug: 'clothing', description: 'Apparel and fashion items', image: img(productLargeMap, '10.jpg'), sortOrder: 2 },
  });

  const gaming = await prisma.category.create({
    data: { name: 'Gaming', slug: 'gaming', description: 'Gaming consoles, accessories and games', image: img(productLargeMap, '6.jpg'), sortOrder: 3 },
  });

  // ─── Brands ───────────────────────────────────────────────
  console.log('Creating brands...');
  const samsung = await prisma.brand.create({
    data: { name: 'Samsung', slug: 'samsung', description: 'Samsung Electronics - Innovation that matters', logo: img(logoMap, '1.jpg') },
  });
  const sony = await prisma.brand.create({
    data: { name: 'Sony', slug: 'sony', description: 'Sony Corporation - Leading in electronics and entertainment', logo: img(logoMap, '1.jpg') },
  });
  const apple = await prisma.brand.create({
    data: { name: 'Apple', slug: 'apple', description: 'Apple Inc. - Think different', logo: img(logoMap, '2.jpg') },
  });
  const graphicCorner = await prisma.brand.create({
    data: { name: 'Graphic Corner', slug: 'graphic-corner', description: 'Graphic Corner Design Studio - Creative designs for modern spaces', logo: img(logoMap, '1.jpg') },
  });
  const studioDesign = await prisma.brand.create({
    data: { name: 'Studio Design', slug: 'studio-design', description: 'Studio Design Creative - Where art meets functionality', logo: img(logoMap, '2.jpg') },
  });
  const toshiba = await prisma.brand.create({
    data: { name: 'Toshiba', slug: 'toshiba', description: 'Toshiba Corporation - Powering the future', logo: img(logoMap, '1.jpg') },
  });
  const chamcham = await prisma.brand.create({
    data: { name: 'Chamcham', slug: 'chamcham', description: 'Chamcham Mobile - Innovation in your pocket', logo: img(logoMap, '2.jpg') },
  });
  const lg = await prisma.brand.create({
    data: { name: 'LG', slug: 'lg', description: 'LG Electronics - Life\'s Good', logo: img(logoMap, '1.jpg') },
  });
  const google = await prisma.brand.create({
    data: { name: 'Google', slug: 'google', description: 'Google - Made by Google', logo: img(logoMap, '2.jpg') },
  });

  // ─── Products ─────────────────────────────────────────────
  console.log('Creating products...');

  const productsData = [
    {
      name: 'Chamcham Galaxy S9', slug: 'chamcham-galaxy-s9', sku: 'CGS-001',
      description: 'Experience the next generation of smartphone technology with the Chamcham Galaxy S9. Featuring a stunning 6.2-inch Super AMOLED display, powerful octa-core processor, and exceptional camera capabilities with dual 12MP rear cameras. The IP68 water-resistant design ensures durability.',
      shortDesc: 'Sale Offer -20% Off This Week on Chamcham Galaxy S9/S9+',
      categoryId: smartphones.id, brandId: chamcham.id, createdBy: admin.id,
      price: 1209.00, discount: 20, taxRate: 18, isFeatured: true, status: 'active',
      stock: 50, lowStock: 5,
      imgFiles: ['1.jpg', '2.jpg'],
    },
    {
      name: 'Work Desk Surface Studio 2018', slug: 'work-desk-surface-studio-2018', sku: 'WDS-001',
      description: 'Microsoft Surface Studio 2018 - The ultimate creative powerhouse for professionals. Features a 28-inch PixelSense touchscreen display, Intel Core i7 processor, 16GB RAM, and NVIDIA GeForce GTX graphics. Perfect for designers, architects, and content creators.',
      shortDesc: 'Black Friday Deal - Premium workstation at an unbeatable price',
      categoryId: laptops.id, brandId: toshiba.id, createdBy: admin.id,
      price: 824.00, discount: 15, taxRate: 18, isFeatured: true, status: 'active',
      stock: 25, lowStock: 3,
      imgFiles: ['3.jpg'],
    },
    {
      name: 'Phantom 4 Pro+ Obsidian', slug: 'phantom-4-pro-obsidian', sku: 'DRN-001',
      description: 'DJI Phantom 4 Pro+ Obsidian - Professional-grade drone with 4K camera. Features 1-inch 20MP CMOS sensor, 5-direction obstacle sensing, and up to 30 minutes flight time. The integrated display remote controller provides bright and clear live view.',
      shortDesc: '-10% Off This Week on Phantom 4 Pro+ Obsidian Drone',
      categoryId: cameras.id, brandId: samsung.id, createdBy: admin.id,
      price: 1849.00, discount: 10, taxRate: 18, isFeatured: true, status: 'active',
      stock: 15, lowStock: 3,
      imgFiles: ['4.jpg'],
    },
    {
      name: 'Accusantium Dolorem1 Poster', slug: 'accusantium-dolorem1-poster', sku: 'ADP-001',
      description: 'Beautiful framed poster from Graphic Corner design studio. Printed on premium quality matte paper with a sleek black frame. Available in multiple sizes to fit any space. The perfect addition to your home or office decor.',
      shortDesc: 'New arrival - Premium quality framed poster',
      categoryId: accessories.id, brandId: graphicCorner.id, createdBy: admin.id,
      price: 46.80, discount: 0, taxRate: 12, isFeatured: true, status: 'active',
      stock: 100, lowStock: 10,
      imgFiles: ['5.jpg', '6.jpg'],
      smallImg: true,
    },
    {
      name: 'Today is a Good Day Framed Mug', slug: 'today-is-a-good-day-mug', sku: 'MUG-001',
      description: 'High-quality ceramic mug with inspirational design by Studio Design. Microwave and dishwasher safe. 350ml capacity. The perfect gift for friends, family, or colleagues.',
      shortDesc: 'Premium ceramic mug - perfect gift idea',
      categoryId: accessories.id, brandId: studioDesign.id, createdBy: admin.id,
      price: 71.80, discount: 7, taxRate: 12, isFeatured: true, status: 'active',
      stock: 200, lowStock: 20,
      imgFiles: ['6.jpg'],
      smallImg: true,
    },
    {
      name: 'Today is a Good Day Framed Poster', slug: 'today-is-a-good-day-framed-poster', sku: 'FPS-001',
      description: '100% cotton double printed framed poster. Available in multiple sizes. Features vibrant colors that last. The perfect motivational piece for your workspace.',
      shortDesc: 'Beautiful framed poster - 100% cotton double printed',
      categoryId: accessories.id, brandId: studioDesign.id, createdBy: admin.id,
      price: 57.98, discount: 0, taxRate: 12, status: 'active',
      stock: 75, lowStock: 8,
      imgFiles: ['1.jpg'],
    },
    {
      name: 'Sony Bravia 4K OLED TV', slug: 'sony-bravia-4k-oled-tv', sku: 'SBV-001',
      description: 'Sony Bravia 4K OLED Television with stunning picture quality and smart features. X1 Ultimate processor, Dolby Vision, Dolby Atmos, and Android TV. 65-inch screen with perfect black technology.',
      shortDesc: 'Experience cinema at home with Sony Bravia OLED',
      categoryId: tvAudio.id, brandId: sony.id, createdBy: admin.id,
      price: 2499.00, discount: 12, taxRate: 18, isFeatured: true, status: 'active',
      stock: 10, lowStock: 2,
      imgFiles: ['7.jpg'],
    },
    {
      name: 'Samsung Galaxy Watch 6', slug: 'samsung-galaxy-watch-6', sku: 'SGW-001',
      description: 'Samsung Galaxy Watch 6 with health monitoring, GPS, and long battery life. Features BioActive sensor, sleep tracking, ECG monitoring, and Wear OS. 44mm size with sapphire crystal display.',
      shortDesc: 'Smartwatch with advanced health features',
      categoryId: smartwatch.id, brandId: samsung.id, createdBy: admin.id,
      price: 349.00, discount: 5, taxRate: 18, status: 'active',
      stock: 40, lowStock: 5,
      imgFiles: ['8.jpg'],
    },
    {
      name: 'Sony WH-1000XM5 Headphones', slug: 'sony-wh-1000xm5-headphones', sku: 'SNH-001',
      description: 'Industry-leading noise cancellation with premium sound quality. Dual processor, 30-hour battery life, touch controls, and multipoint connection. Ultra-comfortable lightweight design.',
      shortDesc: 'Wireless noise-cancelling headphones',
      categoryId: headphone.id, brandId: sony.id, createdBy: admin.id,
      price: 399.00, discount: 8, taxRate: 18, isFeatured: true, status: 'active',
      stock: 60, lowStock: 10,
      imgFiles: ['9.jpg'],
    },
    {
      name: 'Apple MacBook Pro 16"', slug: 'apple-macbook-pro-16', sku: 'AMP-001',
      description: 'Apple MacBook Pro 16-inch with M3 Pro chip, 18GB RAM, 512GB SSD. Liquid Retina XDR display, up to 22 hours battery life, Thunderbolt 4 ports. The ultimate pro laptop for creatives and developers.',
      shortDesc: 'The ultimate pro laptop from Apple',
      categoryId: laptops.id, brandId: apple.id, createdBy: admin.id,
      price: 2499.00, discount: 0, taxRate: 18, isFeatured: true, status: 'active',
      stock: 20, lowStock: 3,
      imgFiles: ['10.jpg'],
    },
    {
      name: 'LG UltraGear Gaming Monitor', slug: 'lg-ultragear-gaming-monitor', sku: 'LGM-001',
      description: 'LG UltraGear 27-inch QHD Nano IPS gaming monitor with 165Hz refresh rate and 1ms response time. NVIDIA G-Sync compatible, HDR10 support, and customizable RGB lighting.',
      shortDesc: 'QHD Nano IPS 165Hz gaming monitor',
      categoryId: tvAudio.id, brandId: lg.id, createdBy: admin.id,
      price: 549.99, discount: 10, taxRate: 18, isFeatured: true, status: 'active',
      stock: 30, lowStock: 5,
      imgFiles: ['11.jpg'],
    },
    {
      name: 'Google Pixel 8 Pro', slug: 'google-pixel-8-pro', sku: 'GPP-001',
      description: 'Google Pixel 8 Pro with Tensor G3 chip, 50MP main camera, 48MP ultra-wide, and 48MP telephoto. 6.7-inch LTPO OLED display, 5050mAh battery, and 7 years of OS updates.',
      shortDesc: 'Google\'s most advanced Pixel phone with AI features',
      categoryId: smartphones.id, brandId: google.id, createdBy: admin.id,
      price: 999.00, discount: 8, taxRate: 18, status: 'active',
      stock: 35, lowStock: 5,
      imgFiles: ['12.jpg'],
    },
    {
      name: 'Samsung 990 Pro NVMe SSD', slug: 'samsung-990-pro-nvme-ssd', sku: 'SSD-001',
      description: 'Samsung 990 Pro 2TB NVMe M.2 SSD with blazing-fast read/write speeds up to 7,450 MB/s. PCIe 4.0 interface, hardware encryption, and advanced thermal control.',
      shortDesc: 'Ultra-fast 2TB NVMe SSD for gamers and creators',
      categoryId: accessories.id, brandId: samsung.id, createdBy: admin.id,
      price: 249.99, discount: 5, taxRate: 18, status: 'active',
      stock: 80, lowStock: 10,
      imgFiles: ['13.jpg'],
    },
  ];

  const products: any[] = [];
  for (const p of productsData) {
    const product = await prisma.product.create({
      data: {
        name: p.name, slug: p.slug, sku: p.sku,
        description: p.description, shortDesc: p.shortDesc,
        categoryId: p.categoryId, brandId: p.brandId,
        price: p.price, discount: p.discount, taxRate: p.taxRate,
        isFeatured: p.isFeatured ?? false, status: p.status,
        createdBy: p.createdBy,
        inventory: { create: { stock: p.stock, lowStockThreshold: p.lowStock } },
      },
    });
    products.push(product);
  }

  // ─── Product Images ───────────────────────────────────────
  console.log('Creating product images...');
  for (let i = 0; i < productsData.length; i++) {
    const p = productsData[i];
    const product = products[i];
    const map = p.smallImg ? productSmallMap : productLargeMap;
    for (let j = 0; j < p.imgFiles.length; j++) {
      await prisma.productImage.create({
        data: {
          productId: product.id,
          url: img(map, p.imgFiles[j]),
          altText: p.name,
          sortOrder: j,
          isPrimary: j === 0,
        },
      });
    }
  }

  // Also add detail images to first few products
  const detailImagesFiles = ['1.jpg', 'admin.png', 'user.png'];
  for (const file of detailImagesFiles) {
    if (productDetailsMap[file]) {
      for (const product of products.slice(0, 3)) {
        await prisma.productImage.create({
          data: {
            productId: product.id,
            url: img(productDetailsMap, file),
            altText: `${product.name} - detail view`,
            sortOrder: 10,
          },
        });
      }
    }
  }

  // ─── Product Variants ─────────────────────────────────────
  console.log('Creating product variants...');
  await prisma.productVariant.createMany({
    data: [
      { productId: products[5].id, sku: 'FPS-001-S', attributes: JSON.stringify({ size: '40x60cm' }), price: 49.99, stock: 30 },
      { productId: products[5].id, sku: 'FPS-001-M', attributes: JSON.stringify({ size: '60x90cm' }), price: 57.98, stock: 25 },
      { productId: products[5].id, sku: 'FPS-001-L', attributes: JSON.stringify({ size: '80x120cm' }), price: 69.99, stock: 20 },
      { productId: products[8].id, sku: 'SNH-001-BLK', attributes: JSON.stringify({ color: 'Black' }), price: 399.00, stock: 30 },
      { productId: products[8].id, sku: 'SNH-001-SIL', attributes: JSON.stringify({ color: 'Silver' }), price: 399.00, stock: 30 },
      { productId: products[7].id, sku: 'SGW-001-44', attributes: JSON.stringify({ size: '44mm', color: 'Silver' }), price: 349.00, stock: 20 },
      { productId: products[7].id, sku: 'SGW-001-40', attributes: JSON.stringify({ size: '40mm', color: 'Graphite' }), price: 329.00, stock: 20 },
      { productId: products[0].id, sku: 'CGS-001-BLK', attributes: JSON.stringify({ color: 'Midnight Black', storage: '128GB' }), price: 1209.00, stock: 25 },
      { productId: products[0].id, sku: 'CGS-001-SIL', attributes: JSON.stringify({ color: 'Titanium Silver', storage: '256GB' }), price: 1329.00, stock: 15 },
      { productId: products[10].id, sku: 'LGM-001-27', attributes: JSON.stringify({ size: '27-inch' }), price: 549.99, stock: 20 },
      { productId: products[10].id, sku: 'LGM-001-32', attributes: JSON.stringify({ size: '32-inch' }), price: 699.99, stock: 10 },
    ],
  });

  // ─── Coupons ──────────────────────────────────────────────
  console.log('Creating coupons...');
  await prisma.coupon.createMany({
    data: [
      {
        code: 'WELCOME10', description: '10% off for new customers',
        type: 'percentage', value: 10, maxDiscount: 500,
        usageLimit: 100, perUserLimit: 1, appliesTo: 'all',
        startsAt: new Date(), expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        status: true, createdBy: admin.id,
      },
      {
        code: 'LIMUPASALEOFF', description: 'Special gift sale offer',
        type: 'fixed', value: 200, minPurchase: 1000, maxDiscount: 200,
        usageLimit: 50, perUserLimit: 1, appliesTo: 'all',
        startsAt: new Date(), expiresAt: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
        status: true, createdBy: admin.id,
      },
      {
        code: 'FREESHIP', description: 'Free shipping on orders above $50',
        type: 'fixed', value: 49, minPurchase: 500, maxDiscount: 49,
        usageLimit: 200, perUserLimit: 1, appliesTo: 'all',
        startsAt: new Date(), expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
        status: true, createdBy: admin.id,
      },
      {
        code: 'SUMMER20', description: '20% off summer sale',
        type: 'percentage', value: 20, maxDiscount: 1000,
        usageLimit: 100, perUserLimit: 2, appliesTo: 'all',
        startsAt: new Date(), expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
        status: true, createdBy: admin.id,
      },
      {
        code: 'ELECTRONICS15', description: '15% off on all electronics',
        type: 'percentage', value: 15, maxDiscount: 750, minPurchase: 500,
        usageLimit: 75, perUserLimit: 1, appliesTo: 'category', appliesValue: electronics.id,
        startsAt: new Date(), expiresAt: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
        status: true, createdBy: admin.id,
      },
      {
        code: 'VIP200', description: 'VIP customer reward',
        type: 'fixed', value: 200, minPurchase: 2000, maxDiscount: 200,
        usageLimit: 10, perUserLimit: 1, appliesTo: 'all',
        startsAt: new Date(), expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        status: true, createdBy: admin.id,
      },
    ],
  });

  // ─── Gift Cards ───────────────────────────────────────────
  console.log('Creating gift cards...');
  await prisma.giftCard.createMany({
    data: [
      { code: 'GIFT-001-ABCD', balance: 50, initialBalance: 50, status: 'active', expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) },
      { code: 'GIFT-002-EFGH', balance: 100, initialBalance: 100, status: 'active', expiresAt: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000) },
      { code: 'GIFT-003-IJKL', balance: 25, initialBalance: 25, senderEmail: 'alice@ecommerce.test', recipientEmail: 'friend@example.com', message: 'Happy Birthday!', status: 'active', expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) },
      { code: 'GIFT-004-MNOP', balance: 200, initialBalance: 200, status: 'active', expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) },
      { code: 'GIFT-005-QRST', balance: 0, initialBalance: 75, status: 'redeemed', expiresAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) },
    ],
  });

  // ─── Banners ──────────────────────────────────────────────
  console.log('Creating banners...');
  await prisma.banner.createMany({
    data: [
      {
        title: 'Sale Offer -20% Off This Week', subtitle: 'Chamcham Galaxy S9/S9+',
        imageUrl: img(sliderMap, '1.jpg'), linkUrl: '/products/chamcham-galaxy-s9',
        type: 'homepage', sortOrder: 1,
        startsAt: new Date(), expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), status: true,
      },
      {
        title: 'Black Friday Deal', subtitle: 'Work Desk Surface Studio 2018',
        imageUrl: img(sliderMap, '2.jpg'), linkUrl: '/products/work-desk-surface-studio-2018',
        type: 'homepage', sortOrder: 2,
        startsAt: new Date(), expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), status: true,
      },
      {
        title: '-10% Off This Week', subtitle: 'Phantom 4 Pro+ Obsidian',
        imageUrl: img(sliderMap, '3.jpg'), linkUrl: '/products/phantom-4-pro-obsidian',
        type: 'homepage', sortOrder: 3,
        startsAt: new Date(), expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), status: true,
      },
      {
        title: 'Premium Audio Sale', subtitle: 'Sony WH-1000XM5 - Best noise cancelling headphones',
        imageUrl: img(sliderMap, '4.jpg'), linkUrl: '/products/sony-wh-1000xm5-headphones',
        type: 'homepage', sortOrder: 4,
        startsAt: new Date(), expiresAt: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), status: true,
      },
      {
        title: 'Apple MacBook Pro', subtitle: 'The ultimate pro laptop',
        imageUrl: img(sliderMap, '5.jpg'), linkUrl: '/products/apple-macbook-pro-16',
        type: 'homepage', sortOrder: 5,
        startsAt: new Date(), expiresAt: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), status: true,
      },
      {
        title: 'Smartwatch Collection', subtitle: 'Samsung Galaxy Watch 6',
        imageUrl: img(sliderMap, '6.jpg'), linkUrl: '/products/samsung-galaxy-watch-6',
        type: 'homepage', sortOrder: 6,
        startsAt: new Date(), expiresAt: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), status: true,
      },
      {
        title: 'Camera Drone Special', subtitle: 'Phantom 4 Pro+ Obsidian',
        imageUrl: img(sliderMap, '7.jpg'), linkUrl: '/products/phantom-4-pro-obsidian',
        type: 'homepage', sortOrder: 7,
        startsAt: new Date(), expiresAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), status: true,
      },
      {
        title: 'TV & Audio Sale', subtitle: 'Sony Bravia 4K OLED',
        imageUrl: img(sliderMap, '8.jpg'), linkUrl: '/products/sony-bravia-4k-oled-tv',
        type: 'homepage', sortOrder: 8,
        startsAt: new Date(), expiresAt: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000), status: true,
      },
      {
        title: 'Gaming Monitor Deal', subtitle: 'LG UltraGear 27-inch QHD',
        imageUrl: img(sliderMap, '9.jpg'), linkUrl: '/products/lg-ultragear-gaming-monitor',
        type: 'homepage', sortOrder: 9,
        startsAt: new Date(), expiresAt: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000), status: true,
      },
      {
        title: 'Special Offer', subtitle: 'Limited time deals on electronics',
        imageUrl: img(bannerMap, '1_1.jpg'), type: 'offer', sortOrder: 1,
        startsAt: new Date(), expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), status: true,
      },
      {
        title: 'New Arrivals', subtitle: 'Check out our latest products',
        imageUrl: img(bannerMap, '1_2.jpg'), type: 'homepage', sortOrder: 10,
        startsAt: new Date(), expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), status: true,
      },
      {
        title: 'Summer Clearance', subtitle: 'Up to 40% off selected items',
        imageUrl: img(bannerMap, '2_1.jpg'), type: 'offer', sortOrder: 2,
        startsAt: new Date(), expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), status: true,
      },
      {
        title: 'Weekend Flash Sale', subtitle: 'Extra 10% off on all orders',
        imageUrl: img(bannerMap, '2_2.jpg'), type: 'popup', sortOrder: 1,
        startsAt: new Date(), expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), status: true,
      },
      {
        title: 'Accessories Deals', subtitle: 'Complete your setup',
        imageUrl: img(bannerMap, 'featured-banner.jpg'), type: 'category', categoryId: accessories.id, sortOrder: 1,
        startsAt: new Date(), expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), status: true,
      },
    ],
  });

  // ─── CMS Pages ────────────────────────────────────────────
  console.log('Creating CMS pages...');
  await prisma.cmsPage.createMany({
    data: [
      {
        slug: 'about-us',
        title: 'About Us',
        content: '<h2>Provide Best Product For You</h2><p>We are a premium e-commerce store dedicated to providing the best products at the most competitive prices. Our curated collection features top brands and high-quality items across electronics, accessories, and more.</p><p>With over 2169 happy customers and counting, we pride ourselves on exceptional service and fast delivery. Our team of 50+ professionals works around the clock to ensure you get the best shopping experience.</p><h3>Our Mission</h3><p>To make quality technology accessible to everyone at fair prices.</p><h3>Our Vision</h3><p>To become the most trusted online electronics store worldwide.</p>',
        metaTitle: 'About Us - Ecommerce Store',
        metaDesc: 'Learn more about our ecommerce store', status: true,
      },
      {
        slug: 'faq',
        title: 'Frequently Asked Questions',
        content: '<h3>Shipping Information</h3><p>We offer free shipping on orders above $50. Standard delivery takes 5-7 business days. Express delivery is available for an additional charge.</p><h3>Returns Policy</h3><p>You can return any item within 30 days of delivery for a full refund. Items must be unused and in original packaging.</p><h3>Payment Methods</h3><p>We accept Visa, Mastercard, PayPal, and Bank Transfer. All payments are processed securely.</p><h3>Warranty</h3><p>All products come with a minimum 1-year manufacturer warranty. Extended warranty options are available at checkout.</p><h3>Order Tracking</h3><p>Once your order ships, you will receive a tracking number via email. You can also track orders from your account dashboard.</p>',
        metaTitle: 'FAQ - Frequently Asked Questions',
        metaDesc: 'Find answers to common questions', status: true,
      },
      {
        slug: 'contact',
        title: 'Contact Us',
        content: '<h2>Get In Touch</h2><p><strong>Address:</strong> 6688 Princess Road, Greater London, BAS 23JK, UK</p><p><strong>Phone:</strong> (+123) 123 321 345</p><p><strong>Email:</strong> info@yourdomain.com</p><p><strong>Working Hours:</strong> Monday - Saturday, 9:00 AM - 8:00 PM</p>',
        metaTitle: 'Contact Us',
        metaDesc: 'Get in touch with our support team', status: true,
      },
      {
        slug: 'privacy-policy',
        title: 'Privacy Policy',
        content: '<h2>Privacy Policy</h2><p>Your privacy is important to us. We collect and use your personal information solely for processing orders and improving your shopping experience. We do not share your information with third parties except as necessary to fulfill your orders.</p><h3>Data We Collect</h3><p>We collect name, email, phone number, shipping address, and payment information when you place an order.</p><h3>How We Use Your Data</h3><p>Your data is used for order processing, customer support, and to send promotional offers (with your consent).</p>',
        metaTitle: 'Privacy Policy',
        metaDesc: 'Our privacy policy', status: true,
      },
      {
        slug: 'terms-conditions',
        title: 'Terms & Conditions',
        content: '<h2>Terms & Conditions</h2><p>By using our website, you agree to these terms and conditions. Please read them carefully before making a purchase.</p><h3>Pricing</h3><p>All prices are in USD and inclusive of applicable taxes. Prices are subject to change without notice.</p><h3>Orders</h3><p>We reserve the right to cancel any order due to pricing errors, stock unavailability, or suspected fraud.</p><h3>Shipping</h3><p>Delivery times are estimates and not guaranteed. We are not responsible for delays caused by customs or carriers.</p>',
        metaTitle: 'Terms & Conditions',
        metaDesc: 'Our terms and conditions', status: true,
      },
      {
        slug: 'shipping-policy',
        title: 'Shipping Policy',
        content: '<h2>Shipping Policy</h2><p>We offer worldwide shipping with tracking on all orders.</p><h3>Delivery Timeframes</h3><ul><li>Standard Shipping: 5-7 business days</li><li>Express Shipping: 2-3 business days</li><li>International: 7-14 business days</li></ul><h3>Shipping Costs</h3><p>Free standard shipping on orders over $50. Express shipping starts at $12.99.</p>',
        metaTitle: 'Shipping Policy',
        metaDesc: 'Our shipping policy', status: true,
      },
    ],
  });

  // ─── Blog Posts ───────────────────────────────────────────
  console.log('Creating blog posts...');
  const blogPostsData = [
    {
      title: 'Top 10 Gadgets of 2026', slug: 'top-10-gadgets-2026',
      content: '<p>Discover the most innovative gadgets that are shaping the future of technology. From AI-powered devices to sustainable tech, here are our top picks for 2026.</p><p>The tech world is moving faster than ever, and this year has brought us some truly remarkable innovations. We\'ve tested hundreds of products to bring you this curated list of the absolute best gadgets you can buy right now.</p><h3>1. AI-Powered Smart Assistants</h3><p>The new generation of AI assistants can now predict your needs before you even ask. With improved natural language processing and contextual awareness, they have become indispensable tools for productivity.</p><h3>2. Foldable Smartphones</h3><p>Foldable technology has matured significantly. The latest models offer near-invisible creases, improved durability, and seamless multitasking capabilities.</p><h3>3. Wireless Earbuds with Health Monitoring</h3><p>The latest earbuds do more than just play music. They now track heart rate, blood oxygen levels, and even body temperature, making them your personal health companion.</p>',
      excerpt: 'Discover the most innovative gadgets of the year that are changing how we live and work.',
      featuredImage: img(blogMap, '1.jpg'), authorId: admin.id,
      tags: JSON.stringify(['gadgets', 'technology', 'trending']), status: 'published', publishedAt: new Date(),
    },
    {
      title: 'How to Choose the Perfect Smartphone', slug: 'how-to-choose-perfect-smartphone',
      content: '<p>Choosing the right smartphone can be overwhelming with so many options available. Our comprehensive guide helps you compare features, prices, and find the perfect device for your needs.</p><h3>Consider Your Budget</h3><p>Smartphones range from under $200 to over $2000. Determine your budget first to narrow down your options.</p><h3>Camera Quality</h3><p>If photography is important, look for phones with larger sensors, optical image stabilization, and good low-light performance.</p><h3>Battery Life</h3><p>For heavy users, a battery capacity of 4500mAh or more is recommended. Fast charging support is also a key feature to consider.</p><h3>Software Updates</h3><p>Choose brands that offer regular security updates and OS upgrades. Some manufacturers now guarantee up to 7 years of updates.</p>',
      excerpt: 'A comprehensive guide to finding your ideal smartphone with expert tips and recommendations.',
      featuredImage: img(blogMap, '2.jpg'), authorId: admin.id,
      tags: JSON.stringify(['smartphone', 'buying-guide', 'tech']), status: 'published',
      publishedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Wireless Headphones Buying Guide', slug: 'wireless-headphones-buying-guide',
      content: '<p>From noise cancellation to battery life, learn everything you need to know before buying wireless headphones.</p><h3>Noise Cancellation</h3><p>Active Noise Cancellation (ANC) uses microphones to block external noise. Great for commuting and focus. Sony and Bose lead in this category.</p><h3>Sound Quality</h3><p>Look for headphones with support for high-resolution audio codecs like LDAC, aptX HD, or AAC. Driver size also impacts sound quality.</p><h3>Battery Life</h3><p>Most premium wireless headphones offer 20-40 hours of battery life. Quick charging features are also important for heavy users.</p><h3>Comfort</h3><p>For extended listening sessions, look for lightweight designs with plush ear cushions and adjustable headbands.</p>',
      excerpt: 'Everything you need to know before buying wireless headphones - from ANC to battery life.',
      featuredImage: img(blogMap, '3.jpg'), authorId: admin.id,
      tags: JSON.stringify(['headphones', 'audio', 'buying-guide']), status: 'published',
      publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Smart Home Setup Guide for Beginners', slug: 'smart-home-setup-guide-beginners',
      content: '<p>Transform your living space with smart home technology. This beginner-friendly guide walks you through everything you need to get started with home automation.</p><h3>Start with a Smart Speaker</h3><p>Your smart speaker becomes the central hub for controlling lights, temperature, and other devices. Google Nest or Amazon Echo are great starting points.</p><h3>Smart Lighting</h3><p>Smart bulbs and switches let you control ambiance, set schedules, and even sync with music. Start with one room and expand from there.</p><h3>Smart Security</h3><p>Video doorbells, smart locks, and security cameras provide peace of mind. Many systems offer easy DIY installation.</p><h3>Energy Management</h3><p>Smart thermostats and plugs help reduce energy consumption and save on utility bills.</p>',
      excerpt: 'A complete beginner\'s guide to setting up your first smart home system.',
      featuredImage: img(blogMap, '4.jpg'), authorId: admin.id,
      tags: JSON.stringify(['smart-home', 'guide', 'technology']), status: 'published',
      publishedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'The Future of AI in Consumer Electronics', slug: 'future-of-ai-consumer-electronics',
      content: '<p>Artificial Intelligence is revolutionizing the consumer electronics industry. From smarter phones to intelligent home assistants, AI is becoming an integral part of our daily lives.</p><h3>AI in Smartphones</h3><p>Modern smartphones use AI for computational photography, voice recognition, battery optimization, and personalized user experiences.</p><h3>AI in Home Appliances</h3><p>Refrigerators that track inventory, washing machines that optimize cycles, and ovens that recognize food — AI is making home appliances smarter.</p><h3>AI in Wearables</h3><p>Smartwatches and fitness trackers use AI to detect health anomalies, predict activity patterns, and provide personalized wellness recommendations.</p>',
      excerpt: 'Explore how artificial intelligence is shaping the next generation of consumer electronics.',
      featuredImage: img(blogMap, '5.jpg'), authorId: admin.id,
      tags: JSON.stringify(['AI', 'technology', 'future', 'electronics']), status: 'published',
      publishedAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Essential Tech Accessories for Students', slug: 'essential-tech-accessories-students',
      content: '<p>Whether you\'re heading to college or studying from home, these essential tech accessories will boost your productivity and make student life easier.</p><h3>Noise-Cancelling Headphones</h3><p>Essential for focused study sessions in noisy environments. Look for comfortable over-ear designs with long battery life.</p><h3>Portable Charger</h3><p>A high-capacity power bank ensures your devices stay charged during long days on campus. 20000mAh or higher is recommended.</p><h3>External Storage</h3><p>Back up your important assignments and projects with a portable SSD. Fast transfer speeds and rugged designs are key features.</p><h3>Ergonomic Accessories</h3><p>A good laptop stand, wireless mouse, and ergonomic keyboard can prevent strain during long study sessions.</p>',
      excerpt: 'Top tech accessories every student needs for a productive academic year.',
      featuredImage: img(blogMap, '6.jpg'), authorId: admin.id,
      tags: JSON.stringify(['students', 'accessories', 'productivity', 'guide']), status: 'published',
      publishedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    },
  ];

  for (const blog of blogPostsData) {
    await prisma.blogPost.create({ data: blog });
  }

  // ─── Reviews ──────────────────────────────────────────────
  console.log('Creating product reviews...');
  const reviewTexts = [
    { pid: 0, uid: customer.id, rating: 5, title: 'Amazing phone!', comment: 'Best smartphone I have ever used. The camera is incredible and battery life is outstanding.' },
    { pid: 0, uid: customer2.id, rating: 4, title: 'Great value', comment: 'Solid phone for the price. Display is beautiful and performance is snappy.' },
    { pid: 1, uid: customer.id, rating: 4, title: 'Great workstation', comment: 'Perfect for design work. The screen is stunning and the performance is top-notch.' },
    { pid: 1, uid: customer2.id, rating: 5, title: 'Incredible machine', comment: 'This Surface Studio transformed my workflow. Highly recommended for creatives.' },
    { pid: 2, uid: customer.id, rating: 5, title: 'Best drone ever', comment: 'The camera quality is phenomenal. Easy to fly and the obstacle avoidance is a lifesaver.' },
    { pid: 3, uid: customer2.id, rating: 5, title: 'Beautiful poster', comment: 'High quality print and frame. Looks great on my wall. Would buy again.' },
    { pid: 4, uid: customer2.id, rating: 4, title: 'Nice mug', comment: 'Good quality ceramic. The design is lovely and the mug feels premium.' },
    { pid: 5, uid: customer.id, rating: 4, title: 'Nice poster', comment: 'Great quality print. The colors are vibrant and the frame is sturdy.' },
    { pid: 6, uid: customer.id, rating: 5, title: 'Best TV ever', comment: 'Picture quality is outstanding. The OLED blacks are incredible. Best purchase I made this year.' },
    { pid: 6, uid: customer2.id, rating: 5, title: 'Cinema at home', comment: 'The sound and picture quality together create an amazing viewing experience.' },
    { pid: 7, uid: customer2.id, rating: 5, title: 'Great smartwatch', comment: 'Health tracking is very accurate. Battery lasts a full week. Love the sleep tracking feature.' },
    { pid: 8, uid: customer2.id, rating: 5, title: 'Incredible sound', comment: 'Noise cancellation is world-class. Very comfortable for long listening sessions. Battery lasts forever.' },
    { pid: 8, uid: customer.id, rating: 4, title: 'Almost perfect', comment: 'Sound quality is amazing but the touch controls can be a bit finicky.' },
    { pid: 9, uid: customer.id, rating: 5, title: 'Ultimate laptop', comment: 'The M3 Pro chip is blazing fast. Battery life is incredible. The display is the best I have seen.' },
    { pid: 10, uid: customer.id, rating: 5, title: 'Amazing monitor', comment: '165Hz is buttery smooth. Colors are vibrant and accurate right out of the box.' },
    { pid: 11, uid: customer2.id, rating: 4, title: 'Great Pixel phone', comment: 'The camera takes stunning photos. The AI features are really useful. Battery could be better.' },
    { pid: 12, uid: customer.id, rating: 5, title: 'Blazing fast SSD', comment: 'Install Windows or games in minutes. The speed difference from SATA SSD is night and day.' },
  ];

  for (const r of reviewTexts) {
    await prisma.review.create({
      data: {
        productId: products[r.pid].id, userId: r.uid, rating: r.rating,
        title: r.title, comment: r.comment, isApproved: true,
      },
    });
  }

  // ─── Wishlist Items ───────────────────────────────────────
  console.log('Creating wishlist items...');
  await prisma.wishlistItem.createMany({
    data: [
      { userId: customer.id, productId: products[0].id },
      { userId: customer.id, productId: products[6].id },
      { userId: customer.id, productId: products[9].id },
      { userId: customer2.id, productId: products[1].id },
      { userId: customer2.id, productId: products[8].id },
      { userId: customer2.id, productId: products[10].id },
      { userId: customer2.id, productId: products[11].id },
      { userId: customer3.id, productId: products[2].id },
      { userId: customer3.id, productId: products[7].id },
    ],
  });

  // ─── Product Q&A ──────────────────────────────────────────
  console.log('Creating product Q&A...');
  await prisma.productQa.createMany({
    data: [
      { productId: products[0].id, userId: customer.id, question: 'Does this phone support wireless charging?', answer: 'Yes, it supports fast wireless charging up to 15W.', answeredBy: admin.id, status: 'answered' },
      { productId: products[0].id, userId: customer2.id, question: 'Is it waterproof?', answer: 'Yes, it has IP68 water resistance rating.', answeredBy: admin.id, status: 'answered' },
      { productId: products[6].id, userId: customer.id, question: 'Does it support Dolby Atmos?', answer: 'Yes, it features Dolby Atmos for immersive sound.', answeredBy: admin.id, status: 'answered' },
      { productId: products[8].id, userId: customer2.id, question: 'Are the ear cushions replaceable?', answer: 'Yes, replacement ear cushions are available separately.', answeredBy: admin.id, status: 'answered' },
      { productId: products[9].id, userId: customer.id, question: 'Can it handle video editing?', answer: 'Absolutely, the M3 Pro chip handles 4K video editing with ease.', answeredBy: admin.id, status: 'answered' },
      { productId: products[2].id, userId: customer3.id, question: 'What is the maximum flight time?', status: 'pending' },
      { productId: products[10].id, userId: customer3.id, question: 'Is this monitor compatible with PS5?', status: 'pending' },
    ],
  });

  // ─── Loyalty Points ───────────────────────────────────────
  console.log('Creating loyalty points...');
  await prisma.loyaltyPoint.createMany({
    data: [
      { userId: customer.id, points: 250, type: 'earned', referenceType: 'order', referenceId: 1 },
      { userId: customer.id, points: 100, type: 'earned', referenceType: 'signup' },
      { userId: customer.id, points: 50, type: 'earned', referenceType: 'review' },
      { userId: customer2.id, points: 180, type: 'earned', referenceType: 'order' },
      { userId: customer2.id, points: 100, type: 'earned', referenceType: 'signup' },
      { userId: customer3.id, points: 100, type: 'earned', referenceType: 'signup' },
      { userId: customer.id, points: -50, type: 'redeemed', referenceType: 'discount' },
    ],
  });

  // ─── Notifications ────────────────────────────────────────
  console.log('Creating notifications...');
  await prisma.notification.createMany({
    data: [
      { userId: customer.id, type: 'order', channel: 'email', title: 'Order Confirmed', body: 'Your order ORD-20260705-000001 has been confirmed.', isRead: true, sentAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) },
      { userId: customer.id, type: 'order', channel: 'email', title: 'Order Shipped', body: 'Your order ORD-20260705-000001 has been shipped.', isRead: true, sentAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      { userId: customer.id, type: 'order', channel: 'email', title: 'Order Delivered', body: 'Your order ORD-20260705-000001 has been delivered.', isRead: false, sentAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
      { userId: customer.id, type: 'promotion', channel: 'email', title: 'Summer Sale', body: 'Get 20% off on all electronics this weekend! Use code SUMMER20.', isRead: false, sentAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) },
      { userId: customer2.id, type: 'order', channel: 'email', title: 'Order Placed', body: 'Your order has been placed successfully.', isRead: false, sentAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
      { userId: customer2.id, type: 'promotion', channel: 'email', title: 'New Arrivals', body: 'Check out our latest products - Pixel 8 Pro and LG UltraGear monitor now available!', isRead: false, sentAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
      { userId: customer3.id, type: 'promotion', channel: 'email', title: 'Welcome', body: 'Welcome to our store! Use code WELCOME10 for 10% off your first order.', isRead: true, sentAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000) },
    ],
  });

  // ─── Sample Orders ────────────────────────────────────────
  console.log('Creating orders...');

  // Order 1 - John's delivered order
  const order1 = await prisma.order.create({
    data: {
      orderNumber: 'ORD-20260705-000001',
      userId: customer.id,
      status: 'delivered',
      subtotal: 118.60,
      discount: 0,
      tax: 14.23,
      shippingCharge: 0,
      total: 132.83,
      paidAmount: 132.83,
      paymentStatus: 'paid',
      paymentMethod: 'card',
      shippingAddressId: addr1.id,
      billingAddressId: addr1.id,
      placedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      confirmedAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000),
      shippedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      deliveredAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      items: {
        create: [
          {
            productId: products[3].id,
            productName: products[3].name,
            productSku: products[3].sku,
            quantity: 1,
            unitPrice: 46.80,
            discount: 0,
            tax: 5.62,
            total: 52.42,
            imageUrl: img(productLargeMap, '1.jpg'),
          },
          {
            productId: products[4].id,
            productName: products[4].name,
            productSku: products[4].sku,
            quantity: 1,
            unitPrice: 71.80,
            discount: 5.03,
            tax: 8.02,
            total: 74.79,
            imageUrl: img(productLargeMap, '2.jpg'),
          },
        ],
      },
      statusHistory: {
        create: [
          { fromStatus: 'pending', toStatus: 'pending', note: 'Order placed' },
          { fromStatus: 'pending', toStatus: 'confirmed', note: 'Payment confirmed' },
          { fromStatus: 'confirmed', toStatus: 'shipped', note: 'Shipped via Standard Delivery' },
          { fromStatus: 'shipped', toStatus: 'delivered', note: 'Delivered successfully' },
        ],
      },
    },
  });

  await prisma.payment.create({
    data: {
      orderId: order1.id, userId: customer.id,
      gateway: 'razorpay', gatewayPaymentId: 'pay_sample123', gatewayOrderId: 'order_sample123',
      amount: 132.83, currency: 'USD', status: 'captured', method: 'card',
    },
  });

  // Order 2 - John's pending order
  const order2 = await prisma.order.create({
    data: {
      orderNumber: 'ORD-20260707-000002',
      userId: customer.id,
      status: 'processing',
      subtotal: 2899.00,
      discount: 347.88,
      tax: 306.14,
      shippingCharge: 0,
      total: 2857.26,
      paidAmount: 2857.26,
      paymentStatus: 'paid',
      paymentMethod: 'card',
      shippingAddressId: addr2.id,
      billingAddressId: addr1.id,
      placedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      confirmedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      items: {
        create: [
          {
            productId: products[0].id,
            productName: products[0].name,
            productSku: products[0].sku,
            quantity: 1,
            unitPrice: 1209.00,
            discount: 241.80,
            tax: 174.10,
            total: 1141.30,
            imageUrl: img(productLargeMap, '1.jpg'),
          },
          {
            productId: products[6].id,
            productName: products[6].name,
            productSku: products[6].sku,
            quantity: 1,
            unitPrice: 2499.00,
            discount: 299.88,
            tax: 395.82,
            total: 2594.94,
            imageUrl: img(productLargeMap, '7.jpg'),
          },
        ],
      },
      statusHistory: {
        create: [
          { fromStatus: 'pending', toStatus: 'pending', note: 'Order placed' },
          { fromStatus: 'pending', toStatus: 'confirmed', note: 'Payment confirmed' },
        ],
      },
    },
  });

  await prisma.payment.create({
    data: {
      orderId: order2.id, userId: customer.id,
      gateway: 'razorpay', gatewayPaymentId: 'pay_sample456', gatewayOrderId: 'order_sample456',
      amount: 2857.26, currency: 'USD', status: 'captured', method: 'card',
    },
  });

  // Order 3 - Jane's delivered order
  const addrJane = await prisma.address.findFirst({ where: { userId: customer2.id } });
  const order3 = await prisma.order.create({
    data: {
      orderNumber: 'ORD-20260701-000003',
      userId: customer2.id,
      status: 'delivered',
      subtotal: 2798.00,
      discount: 223.84,
      tax: 308.90,
      shippingCharge: 12.99,
      total: 2896.05,
      paidAmount: 2896.05,
      paymentStatus: 'paid',
      paymentMethod: 'card',
      shippingAddressId: addrJane!.id,
      billingAddressId: addrJane!.id,
      placedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
      confirmedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
      shippedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
      deliveredAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
      items: {
        create: [
          {
            productId: products[9].id,
            productName: products[9].name,
            productSku: products[9].sku,
            quantity: 1,
            unitPrice: 2499.00,
            discount: 0,
            tax: 449.82,
            total: 2948.82,
            imageUrl: img(productLargeMap, '10.jpg'),
          },
          {
            productId: products[8].id,
            productName: products[8].name,
            productSku: products[8].sku,
            quantity: 1,
            unitPrice: 399.00,
            discount: 31.92,
            tax: 66.06,
            total: 433.14,
            imageUrl: img(productLargeMap, '9.jpg'),
          },
        ],
      },
      statusHistory: {
        create: [
          { fromStatus: 'pending', toStatus: 'pending', note: 'Order placed' },
          { fromStatus: 'pending', toStatus: 'confirmed', note: 'Payment confirmed' },
          { fromStatus: 'confirmed', toStatus: 'shipped', note: 'Shipped via Express Delivery' },
          { fromStatus: 'shipped', toStatus: 'delivered', note: 'Delivered successfully' },
        ],
      },
    },
  });

  await prisma.payment.create({
    data: {
      orderId: order3.id, userId: customer2.id,
      gateway: 'razorpay', gatewayPaymentId: 'pay_sample789', gatewayOrderId: 'order_sample789',
      amount: 2896.05, currency: 'USD', status: 'captured', method: 'card',
    },
  });

  // Order 4 - Jane's cancelled order
  const order4 = await prisma.order.create({
    data: {
      orderNumber: 'ORD-20260628-000004',
      userId: customer2.id,
      status: 'cancelled',
      subtotal: 549.99,
      discount: 54.99,
      tax: 89.10,
      shippingCharge: 0,
      total: 584.10,
      paidAmount: 0,
      paymentStatus: 'refunded',
      paymentMethod: 'card',
      shippingAddressId: addrJane!.id,
      billingAddressId: addrJane!.id,
      placedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
      cancelledAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000),
      cancelledReason: 'Changed mind - ordered wrong model',
      items: {
        create: [
          {
            productId: products[10].id,
            productName: products[10].name,
            productSku: products[10].sku,
            quantity: 1,
            unitPrice: 549.99,
            discount: 54.99,
            tax: 89.10,
            total: 584.10,
            imageUrl: img(productLargeMap, '11.jpg'),
          },
        ],
      },
      statusHistory: {
        create: [
          { fromStatus: 'pending', toStatus: 'pending', note: 'Order placed' },
          { fromStatus: 'pending', toStatus: 'cancelled', note: 'Cancelled by customer: Changed mind - ordered wrong model' },
        ],
      },
    },
  });

  await prisma.payment.create({
    data: {
      orderId: order4.id, userId: customer2.id,
      gateway: 'razorpay', gatewayPaymentId: 'pay_sample012', gatewayOrderId: 'order_sample012',
      amount: 584.10, currency: 'USD', status: 'refunded', method: 'card', refundAmount: 584.10,
      refundReason: 'Order cancelled by customer',
    },
  });

  // ─── Inventory History ────────────────────────────────────
  console.log('Creating inventory history...');
  await prisma.inventoryHistory.createMany({
    data: [
      { productId: products[0].id, change: 50, type: 'initial', note: 'Initial stock setup', createdBy: admin.id },
      { productId: products[1].id, change: 25, type: 'initial', note: 'Initial stock setup', createdBy: admin.id },
      { productId: products[2].id, change: 15, type: 'initial', note: 'Initial stock setup', createdBy: admin.id },
      { productId: products[3].id, change: 100, type: 'initial', note: 'Initial stock setup', createdBy: admin.id },
      { productId: products[4].id, change: 200, type: 'initial', note: 'Initial stock setup', createdBy: admin.id },
      { productId: products[6].id, change: -1, type: 'order', referenceId: order2.id, note: 'Order ORD-20260707-000002', createdBy: admin.id },
      { productId: products[9].id, change: -2, type: 'order', referenceId: order3.id, note: 'Orders for MacBook Pro', createdBy: admin.id },
      { productId: products[8].id, change: -1, type: 'order', referenceId: order3.id, note: 'Order ORD-20260701-000003', createdBy: admin.id },
      { productId: products[0].id, change: -1, type: 'order', referenceId: order2.id, note: 'Order ORD-20260707-000002', createdBy: admin.id },
      { productId: products[0].id, change: 10, type: 'restock', note: 'Restocked from supplier', createdBy: admin.id },
    ],
  });

  // ─── Audit Logs ───────────────────────────────────────────
  console.log('Creating audit logs...');
  await prisma.auditLog.createMany({
    data: [
      { userId: admin.id, action: 'create', entityType: 'product', entityId: products[0].id.toString(), newValues: JSON.stringify({ name: products[0].name }), createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000) },
      { userId: admin.id, action: 'create', entityType: 'product', entityId: products[1].id.toString(), newValues: JSON.stringify({ name: products[1].name }), createdAt: new Date(Date.now() - 58 * 24 * 60 * 60 * 1000) },
      { userId: admin.id, action: 'update', entityType: 'order', entityId: order2.id.toString(), newValues: JSON.stringify({ status: 'processing' }), createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) },
      { userId: admin.id, action: 'update', entityType: 'order', entityId: order1.id.toString(), newValues: JSON.stringify({ status: 'delivered' }), createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
      { userId: admin.id, action: 'login', entityType: 'auth', createdAt: new Date() },
    ],
  });

  console.log('\n✓ Database seeded successfully!');
  console.log('\nLogin Credentials:');
  console.log('  Admin:    admin@ecommerce.test / password123');
  console.log('  Customer: john@ecommerce.test / password123');
  console.log('  Customer: jane@ecommerce.test / password123');
  console.log('  Customer: alice@ecommerce.test / password123');
  console.log('  Vendor:   vendor@ecommerce.test / password123');
  console.log(`\nProducts seeded: ${productsData.length}`);
  console.log(`Categories seeded: 10 (Electronics > 7 subcategories + Clothing + Gaming)`);
  console.log(`Brands seeded: 9`);
  console.log(`Blog posts seeded: ${blogPostsData.length}`);
  console.log(`Banners seeded: 14`);
  console.log(`Coupons seeded: 6`);
  console.log(`Orders seeded: 4`);
  console.log(`Reviews seeded: ${reviewTexts.length}`);
  console.log(`Wishlist items seeded: 9`);
  console.log(`Product Q&A seeded: 7`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
