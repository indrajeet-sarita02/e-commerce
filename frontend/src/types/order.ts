export interface Order {
  id: number;
  orderNumber: string;
  userId: number;
  status: OrderStatus;
  subtotal: number;
  discount: number;
  couponId?: number;
  tax: number;
  shippingCharge: number;
  total: number;
  paidAmount: number;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  shippingAddressId: number;
  billingAddressId: number;
  trackingNumber?: string;
  invoiceUrl?: string;
  placedAt?: string;
  createdAt: string;
  items: OrderItem[];
  shippingAddress?: import('./user').Address;
  billingAddress?: import('./user').Address;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'returned'
  | 'refunded';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type PaymentMethod = 'cod' | 'card' | 'upi' | 'wallet' | 'net_banking';

export interface OrderItem {
  id: number;
  orderId: number;
  productId: number;
  variantId?: number;
  productName: string;
  productSku: string;
  variantLabel?: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  tax: number;
  total: number;
  imageUrl?: string;
}

export interface CartItem {
  id: number;
  userId: number;
  productId: number;
  variantId?: number;
  quantity: number;
  savedForLater: boolean;
  product: import('./product').Product;
  variant?: import('./product').ProductVariant;
}
