export interface Product {
  id: number;
  name: string;
  slug: string;
  sku: string;
  description?: string;
  shortDesc?: string;
  categoryId: number;
  brandId?: number;
  price: number;
  discount: number;
  taxRate: number;
  weight?: number;
  isFeatured: boolean;
  status: 'active' | 'inactive' | 'draft';
  metaTitle?: string;
  metaDesc?: string;
  createdAt: string;
  images: ProductImage[];
  variants: ProductVariant[];
  category?: Category;
  brand?: Brand;
  inventory?: Inventory;
  _count?: { reviews: number };
}

export interface ProductImage {
  id: number;
  productId: number;
  url: string;
  altText?: string;
  sortOrder: number;
  isPrimary: boolean;
}

export interface ProductVariant {
  id: number;
  productId: number;
  sku: string;
  attributes: Record<string, string>;
  price: number;
  stock: number;
  status: boolean;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  parentId?: number;
  description?: string;
  image?: string;
  metaTitle?: string;
  metaDesc?: string;
  sortOrder: number;
  status: boolean;
  children?: Category[];
}

export interface Brand {
  id: number;
  name: string;
  slug: string;
  logo?: string;
  description?: string;
  status: boolean;
}

export interface Inventory {
  id: number;
  productId: number;
  variantId?: number;
  stock: number;
  reservedStock: number;
  lowStockThreshold: number;
}

export interface Review {
  id: number;
  productId: number;
  userId: number;
  rating: number;
  title?: string;
  comment?: string;
  images?: string[];
  isApproved: boolean;
  createdAt: string;
  user?: { name: string; avatar?: string };
}
