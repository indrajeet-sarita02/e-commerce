export const ROUTES = {
  HOME: '/',
  PRODUCTS: '/products',
  CART: '/cart',
  CHECKOUT: '/checkout',
  SEARCH: '/search',
  WISHLIST: '/wishlist',
  LOGIN: '/login',
  REGISTER: '/register',
  BLOG: '/blog',
  DASHBOARD: '/dashboard',
  ORDERS: '/dashboard/orders',
  ADDRESSES: '/dashboard/addresses',
  PROFILE: '/dashboard/profile',
  DASHBOARD_ORDERS: '/dashboard/orders',
  DASHBOARD_ADDRESSES: '/dashboard/addresses',
  DASHBOARD_WISHLIST: '/dashboard/wishlist',
  DASHBOARD_REVIEWS: '/dashboard/reviews',
  DASHBOARD_PROFILE: '/dashboard/profile',
  DASHBOARD_LOYALTY: '/dashboard/loyalty',
  COMPARE: '/compare',
  ABOUT: '/about',
  CONTACT: '/contact',
  FAQ: '/faq',
  ADMIN: '/admin/dashboard',
  ADMIN_PRODUCTS: '/admin/products',
  ADMIN_CATEGORIES: '/admin/categories',
  ADMIN_BRANDS: '/admin/brands',
  ADMIN_ORDERS: '/admin/orders',
  ADMIN_CUSTOMERS: '/admin/customers',
  ADMIN_COUPONS: '/admin/coupons',
  ADMIN_BANNERS: '/admin/banners',
  ADMIN_BLOG: '/admin/blog',
  ADMIN_CMS: '/admin/cms',
  ADMIN_REVIEWS: '/admin/reviews',
  ADMIN_ROLES: '/admin/roles',
  ADMIN_PERMISSIONS: '/admin/permissions',
  ADMIN_SETTINGS: '/admin/settings',
  ADMIN_REPORTS: '/admin/reports',
  ADMIN_INVENTORY: '/admin/inventory',
} as const;

export const ORDER_STATUS: Record<string, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  packed: 'Packed',
  shipped: 'Shipped',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  returned: 'Returned',
  refunded: 'Refunded',
};

export const ORDER_STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  packed: 'bg-indigo-100 text-indigo-800',
  shipped: 'bg-purple-100 text-purple-800',
  out_for_delivery: 'bg-orange-100 text-orange-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  returned: 'bg-gray-100 text-gray-800',
  refunded: 'bg-pink-100 text-pink-800',
};

export const NAV_LINKS = [
  { label: 'Home', href: ROUTES.HOME },
  { label: 'Shop', href: ROUTES.PRODUCTS },
  { label: 'Blog', href: ROUTES.BLOG },
  { label: 'Pages', href: '#' },
  { label: 'About Us', href: '/about' },
  { label: 'Contact', href: '/contact' },
] as const;

export const SORT_OPTIONS = [
  { label: 'Newest', value: 'created_at_desc' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Name: A-Z', value: 'name_asc' },
  { label: 'Name: Z-A', value: 'name_desc' },
] as const;

export const ITEMS_PER_PAGE = 12;
