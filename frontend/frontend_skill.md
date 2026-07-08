# Next.js Frontend Development — Multi-Vendor E-Commerce Platform

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15+ (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| UI Components | shadcn/ui (Radix primitives) |
| State (Client) | Zustand |
| State (Server) | TanStack React Query |
| Forms | React Hook Form + Zod |
| HTTP Client | ky (or fetch wrapper) |
| Auth | NextAuth.js v5 (Auth.js) |
| Payments | Razorpay / Stripe Elements |
| File Upload | UploadThing / AWS S3 |
| Search (future) | Algolia / Meilisearch |
| Testing | Vitest + Testing Library + Playwright |
| Package Manager | pnpm |
| Lint / Format | Biome (or ESLint + Prettier) |
| Git Hooks | husky + lint-staged |

---

## 1. Project Structure

```
src/
├── app/                        # App Router pages
│   ├── (auth)/                 # Auth group (login, register, forgot-password)
│   │   ├── login/
│   │   ├── register/
│   │   └── forgot-password/
│   ├── (shop)/                 # Shop group (public routes)
│   │   ├── page.tsx            # Homepage
│   │   ├── products/
│   │   ├── categories/
│   │   ├── product/[slug]/
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── wishlist/
│   │   ├── search/
│   │   ├── compare/
│   │   ├── blog/
│   │   ├── pages/              # CMS pages (about, contact, faq, policies)
│   │   └── gift-cards/
│   ├── (dashboard)/            # Dashboard group (customer account)
│   │   ├── dashboard/
│   │   ├── orders/
│   │   ├── addresses/
│   │   ├── wishlist/
│   │   ├── reviews/
│   │   ├── returns/
│   │   ├── profile/
│   │   └── loyalty/
│   ├── admin/                  # Admin panel (role-gated)
│   │   ├── dashboard/
│   │   ├── products/
│   │   ├── categories/
│   │   ├── brands/
│   │   ├── orders/
│   │   ├── customers/
│   │   ├── inventory/
│   │   ├── coupons/
│   │   ├── offers/
│   │   ├── banners/
│   │   ├── cms/
│   │   ├── reviews/
│   │   ├── blog/
│   │   ├── shipping/
│   │   ├── tax/
│   │   ├── reports/
│   │   ├── roles/
│   │   ├── permissions/
│   │   └── settings/
│   ├── api/                    # Route handlers (BFF / server actions)
│   │   ├── auth/
│   │   ├── products/
│   │   ├── orders/
│   │   └── ...
│   └── layout.tsx
├── components/                 # Shared components
│   ├── ui/                     # shadcn/ui primitives (button, input, dialog, etc.)
│   ├── layout/                 # Header, Footer, Navbar, Sidebar
│   ├── product/                # ProductCard, ProductGrid, ProductGallery
│   ├── cart/                   # CartItem, CartSummary, CouponInput
│   ├── checkout/               # AddressForm, PaymentMethod, OrderReview
│   ├── order/                  # OrderCard, OrderTimeline, InvoiceButton
│   ├── review/                 # ReviewCard, ReviewForm, StarRating
│   ├── search/                 # SearchBar, SearchSuggestions, FilterPanel
│   ├── admin/                  # AdminTable, AdminForm, StatCard
│   └── shared/                 # Loader, EmptyState, ErrorBoundary, Pagination
├── hooks/                      # Custom hooks
│   ├── use-products.ts
│   ├── use-cart.ts
│   ├── use-auth.ts
│   ├── use-debounce.ts
│   └── use-intersection-observer.ts
├── lib/                        # Utilities & config
│   ├── api.ts                  # HTTP client instance (ky)
│   ├── auth.ts                 # NextAuth config
│   ├── db.ts                   # Direct DB access (if needed)
│   ├── utils.ts                # cn(), formatCurrency(), formatDate()
│   └── constants.ts            # Routes, enums, config
├── providers/                  # React context providers
│   ├── auth-provider.tsx
│   ├── cart-provider.tsx
│   ├── query-provider.tsx
│   └── theme-provider.tsx
├── stores/                     # Zustand stores
│   ├── cart-store.ts
│   ├── ui-store.ts
│   └── compare-store.ts
├── types/                      # Shared TypeScript types
│   ├── api.ts                  # API response types
│   ├── product.ts
│   ├── order.ts
│   └── user.ts
├── styles/                     # Global styles
│   └── globals.css
├── middleware.ts               # Next.js middleware (auth redirects)
└── i18n/                       # (Future) multi-language support
```

---

## 2. Routing Architecture

### Route Groups

| Group | Path | Auth | Role |
|---|---|---|---|
| `(auth)` | `/login`, `/register`, `/forgot-password` | Guest only | — |
| `(shop)` | `/`, `/products/*`, `/cart`, `/checkout` | Mixed | Customer / Guest |
| `(dashboard)` | `/dashboard/*`, `/orders/*`, `/profile/*` | Protected | Customer |
| `admin` | `/admin/*` | Protected | Super Admin / Admin |

### Middleware (`middleware.ts`)

```typescript
// src/middleware.ts
import { withAuth } from 'next-auth/middleware';

export default withAuth({
  callbacks: {
    authorized({ req, token }) {
      const path = req.nextUrl.pathname;

      // Admin routes require admin role
      if (path.startsWith('/admin')) {
        return token?.role === 'super_admin' || token?.role === 'admin';
      }

      // Dashboard routes require any authenticated user
      if (path.startsWith('/dashboard')) {
        return !!token;
      }

      return true;
    },
  },
});

export const config = {
  matcher: ['/admin/:path*', '/dashboard/:path*', '/checkout/:path*'],
};
```

---

## 3. Data Fetching Strategy

| Pattern | When to use |
|---|---|
| **Server Component** (`async component`) | Static pages, SEO-critical pages (product detail, category listing) |
| **Server Actions** (`'use server'`) | Mutations (add to cart, place order, create product) |
| **TanStack React Query** | Client-side data with caching, pagination, infinite scroll |
| **Next.js `fetch` with `cache`** | SSR with ISR for product pages |
| **Route Handlers** (`app/api/`) | BFF layer for third-party integrations (payment webhooks) |

### API Client (`lib/api.ts`)

```typescript
import ky from 'ky';
import { getServerSession } from 'next-auth';
import { authOptions } from './auth';

const API_BASE = process.env.NEXT_PUBLIC_API_URL;

// Server-side client (passes cookies for JWT)
export const serverApi = async () => {
  const session = await getServerSession(authOptions);
  return ky.create({
    prefixUrl: API_BASE,
    headers: {
      Authorization: `Bearer ${session?.accessToken}`,
      'Content-Type': 'application/json',
    },
    timeout: 10000,
  });
};

// Client-side client (refresh token handled by NextAuth)
export const clientApi = ky.create({
  prefixUrl: API_BASE,
  credentials: 'include',
  timeout: 10000,
});
```

---

## 4. State Management

### Server State → TanStack React Query

```typescript
// hooks/use-products.ts
export function useProducts(filters: ProductFilters) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: () => clientApi.get('products', { searchParams: filters }).json(),
    staleTime: 60_000,
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ProductInput) => clientApi.post('products', { json: data }).json(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
  });
}
```

### Client State → Zustand

```typescript
// stores/cart-store.ts
interface CartState {
  items: CartItem[];
  isOpen: boolean;
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, qty: number) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
}

export const useCartStore = create<CartState>((set) => ({
  items: [],
  isOpen: false,
  addItem: (item) => set((state) => ({ items: [...state.items, item] })),
  removeItem: (id) => set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
  updateQuantity: (id, qty) => set((state) => ({
    items: state.items.map((i) => (i.id === id ? { ...i, quantity: qty } : i)),
  })),
  openDrawer: () => set({ isOpen: true }),
  closeDrawer: () => set({ isOpen: false }),
}));
```

---

## 5. Component Architecture

### Page Component Pattern

```typescript
// app/(shop)/product/[slug]/page.tsx
interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  return {
    title: product.metaTitle ?? product.name,
    description: product.metaDesc ?? product.shortDesc,
    openGraph: { images: [product.images[0]?.url] },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  return (
    <div className="container mx-auto px-4 py-8">
      <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: product.name }]} />
      <ProductDetail product={product} />
      <Tabs defaultValue="description">
        <TabsList>
          <TabsTrigger value="description">Description</TabsTrigger>
          <TabsTrigger value="reviews">Reviews ({product._count.reviews})</TabsTrigger>
          <TabsTrigger value="qa">Q&A</TabsTrigger>
        </TabsList>
        <TabsContent value="description">{product.description}</TabsContent>
        <TabsContent value="reviews"><ReviewList productId={product.id} /></TabsContent>
        <TabsContent value="qa"><QAList productId={product.id} /></TabsContent>
      </Tabs>
      <RelatedProducts categoryId={product.categoryId} excludeId={product.id} />
    </div>
  );
}
```

### Client Interactivity (Add to Cart)

```typescript
// components/product/AddToCartButton.tsx
'use client';

import { useCartStore } from '@/stores/cart-store';
import { useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export function AddToCartButton({ productId, variantId }: { productId: string; variantId?: string }) {
  const { openDrawer } = useCartStore();

  const mutation = useMutation({
    mutationFn: () => clientApi.post('cart', { json: { productId, variantId } }).json(),
    onSuccess: () => {
      openDrawer();
      toast.success('Added to cart');
    },
  });

  return <Button onClick={() => mutation.mutate()} loading={mutation.isPending}>Add to Cart</Button>;
}
```

---

## 6. Forms & Validation (React Hook Form + Zod)

```typescript
// components/checkout/AddressForm.tsx
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const addressSchema = z.object({
  fullName: z.string().min(2),
  phone: z.string().regex(/^\d{10}$/),
  street: z.string().min(5),
  city: z.string().min(2),
  state: z.string().min(2),
  pincode: z.string().regex(/^\d{6}$/),
  isDefault: z.boolean().optional(),
});

type AddressInput = z.infer<typeof addressSchema>;

export function AddressForm({ onSubmit, defaultValues }: Props) {
  const form = useForm<AddressInput>({
    resolver: zodResolver(addressSchema),
    defaultValues,
  });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Full Name" {...form.register('fullName')} error={form.formState.errors.fullName?.message} />
      <Input label="Phone" {...form.register('phone')} error={form.formState.errors.phone?.message} />
      <Input label="Street" {...form.register('street')} error={form.formState.errors.street?.message} />
      <div className="grid grid-cols-3 gap-4">
        <Input label="City" {...form.register('city')} />
        <Input label="State" {...form.register('state')} />
        <Input label="Pincode" {...form.register('pincode')} />
      </div>
      <Button type="submit">Save Address</Button>
    </form>
  );
}
```

---

## 7. Admin Panel Architecture

### Data Table Pattern (shadcn/ui + TanStack Table)

```typescript
// components/admin/DataTable.tsx
'use client';

import { useReactTable, getCoreRowModel, flexRender } from '@tanstack/react-table';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  pageCount: number;
  pageIndex: number;
  onPageChange: (page: number) => void;
}

export function DataTable<T>({ columns, data, pageCount, pageIndex, onPageChange }: DataTableProps<T>) {
  const table = useReactTable({
    data,
    columns,
    pageCount,
    state: { pagination: { pageIndex, pageSize: 10 } },
    manualPagination: true,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div>
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((hg) => (
            <TableRow key={hg.id}>
              {hg.headers.map((h) => (
                <TableHead key={h.id}>{flexRender(h.column.columnDef.header, h.getContext())}</TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.map((row) => (
            <TableRow key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <div className="flex items-center justify-end gap-2 py-4">
        <Button variant="outline" size="sm" onClick={() => onPageChange(pageIndex - 1)} disabled={pageIndex === 0}>
          <ChevronLeft className="h-4 w-4" /> Previous
        </Button>
        <span className="text-sm text-muted-foreground">Page {pageIndex + 1} of {pageCount}</span>
        <Button variant="outline" size="sm" onClick={() => onPageChange(pageIndex + 1)} disabled={pageIndex >= pageCount - 1}>
          Next <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
```

---

## 8. Authentication (NextAuth.js v5)

```typescript
// lib/auth.ts
import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { clientApi } from './api';

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const res = await clientApi.post('auth/login', {
          json: { email: credentials.email, password: credentials.password },
        }).json<{ data: { user: User; accessToken: string; refreshToken: string } }>();

        if (!res.data) return null;

        return {
          id: res.data.user.id,
          email: res.data.user.email,
          name: res.data.user.name,
          role: res.data.user.role,
          accessToken: res.data.accessToken,
          refreshToken: res.data.refreshToken,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.accessToken = user.accessToken;
      }
      return token;
    },
    session({ session, token }) {
      session.user.role = token.role;
      session.accessToken = token.accessToken;
      return session;
    },
  },
  pages: {
    signIn: '/login',
  },
});
```

---

## 9. Key Pages & Components (BRD Coverage)

### Shop (Public)

| Page | Route | Key Components |
|---|---|---|
| Homepage | `/` | HeroBanner, CategoryGrid, FeaturedProducts, BestSellers, OfferBanner, BlogSection, Newsletter |
| Product Listing | `/products` | ProductGrid, FilterSidebar (category, brand, price, rating), SortDropdown, Pagination |
| Product Detail | `/product/[slug]` | ImageGallery (zoom), ProductInfo, VariantSelector, AddToCart, TabbedContent (desc, reviews, QA), RelatedProducts, RecentlyViewed |
| Cart | `/cart` | CartItemList, QuantityInput, CouponInput, CartSummary (subtotal, discount, tax, shipping, total), SaveForLater |
| Checkout | `/checkout` | Stepper, AddressForm, ShippingMethod, PaymentMethod (COD, card, UPI, wallet, net_banking), OrderReview, PlaceOrder |
| Wishlist | `/wishlist` | WishlistItems, MoveToCart, ShareWishlist |
| Compare | `/compare` | CompareTable (price, features, ratings across products) |
| Search | `/search` | SearchInput (autosuggest), FilterPanel, ProductGrid, RecentSearches |
| Blog | `/blog`, `/blog/[slug]` | BlogCard, BlogDetail, Sidebar (categories, tags, recent) |
| CMS Pages | `/pages/[slug]` | Dynamic content from CMS (about, contact, faq, privacy, terms, shipping, return policies) |
| Gift Cards | `/gift-cards` | GiftCardGrid, PurchaseForm, RedeemForm, BalanceCheck |
| Category | `/categories/[slug]` | SubcategoryGrid, ProductGrid, BrandFilters |

### Customer Dashboard (Protected)

| Page | Route | Key Components |
|---|---|---|
| Dashboard | `/dashboard` | OverviewCards (orders, wishlist, addresses, loyalty points), RecentOrders |
| Orders | `/dashboard/orders` | OrderList, OrderFilter (status), OrderDetail modal |
| Order Detail | `/dashboard/orders/[id]` | OrderTimeline (Pending→Packed→Shipped→Delivered), OrderItems, TrackingInfo, InvoiceButton, ReturnButton (if eligible) |
| Profile | `/dashboard/profile` | ProfileForm, ChangePassword, AvatarUpload |
| Addresses | `/dashboard/addresses` | AddressCard, AddressForm (multi-address book), SetDefault |
| Wishlist | `/dashboard/wishlist` | WishlistGrid, AddToCart |
| Reviews | `/dashboard/reviews` | ReviewCard (product, rating, text, images, status), EditReview |
| Returns | `/dashboard/returns` | ReturnRequestForm, ReturnStatus, RefundTimeline |
| Loyalty | `/dashboard/loyalty` | PointsBalance, PointsHistory, RedeemOptions, ReferralLink |
| Notifications | `/dashboard/notifications` | NotificationList, MarkAsRead, Preferences |

### Admin Panel (Protected: Admin / Super Admin)

| Page | Route | Key Components |
|---|---|---|
| Dashboard | `/admin/dashboard` | StatCards (total sales, orders, customers, revenue), LineCharts (sales trend), TopProducts, RecentOrders, LowStockAlerts |
| Products | `/admin/products` | DataTable (name, SKU, price, stock, status), BulkActions, AddProduct form (all fields: name, SKU, slug, brand, category, description, images, gallery, price, discount, stock, tax, weight, dimensions, featured, status), Duplicate, Activate/Deactivate, Import/Export CSV |
| Product Edit | `/admin/products/[id]` | TabbedForm (General, Images, Variants, Inventory, SEO), ImageReorder, VariantManager |
| Categories | `/admin/categories` | CategoryTree (nested), DataTable, Add/Edit form (name, slug, parent, image, sortOrder, status, SEO fields) |
| Brands | `/admin/brands` | DataTable, Add/Edit form (name, slug, logo, status) |
| Orders | `/admin/orders` | DataTable (order number, customer, total, status, date), Filters (status, date range), BulkStatusUpdate, InvoiceGeneration |
| Order Detail | `/admin/orders/[id]` | OrderInfo, CustomerInfo, Timeline with UpdateStatus dropdown, Items table, PaymentInfo, RefundButton, GenerateShippingLabel |
| Customers | `/admin/customers` | DataTable (name, email, orders count, total spent, status), View/Edit modal, DisableCustomer, Addresses |
| Inventory | `/admin/inventory` | DataTable (product, variant, stock, low-stock badge), StockAdjustForm, HistoryModal |
| Coupons | `/admin/coupons` | DataTable (code, type, value, min purchase, usage, expires), Add/Edit form (code, type[percentage/fixed], value, minPurchase, maxDiscount, usageLimit, perUserLimit, appliesTo[all/category/product/brand], appliesValue, startDate, endDate, status) |
| Offers | `/admin/offers` | DataTable, Add/Edit form (flash sale, festival sale, BOGO, combo), Schedule |
| Banners | `/admin/banners` | DataTable, Add/Edit form (title, image, link, type[homepage/category/offer/popup], sortOrder, status) |
| CMS | `/admin/cms` | DataTable (page title, slug, status), RichTextEditor (Tiptap/Quill) for content |
| Reviews | `/admin/reviews` | DataTable (product, customer, rating, text, images, status), Approve/Reject/Delete actions |
| Blog | `/admin/blog` | DataTable, RichTextEditor, SEO fields, categories, tags, featured image |
| Shipping | `/admin/shipping` | DataTable (partners, charges, zones), Add/Edit form |
| Tax | `/admin/tax` | DataTable (name, rate[GST/VAT/country], status), Add/Edit form |
| Reports | `/admin/reports` | DateRangePicker, ReportType selector (Sales, Orders, Customers, Inventory, Revenue, Tax, Coupon, BestSellers, TopCustomers), Chart views, Export CSV/PDF |
| Roles | `/admin/roles` | DataTable (name, slug, isSystem), Add/Edit form with PermissionCheckboxTree |
| Permissions | `/admin/permissions` | DataTable (name, slug, group), Add/Edit form |
| Settings | `/admin/settings` | TabbedForm (General, Payment, Email, SEO) |
| Audit Log | `/admin/audit-log` | DataTable (admin, action, entity, timestamp), Filters (action, date range) |

---

## 10. Styling & Theme

### Design Reference

Frontend is styled to match the **limupa** HTML template located in `/html/` directory:
- **Primary color**: `#fed700` (yellow/gold) — buttons, links, accents, header background
- **Dark color**: `#242424` / `#1a1a1a` — text, footer, header bottom navigation
- **Gray**: `#a4a4a4` — secondary text, borders
- **Fonts**: Poppins (headings), Rubik (body) via Google Fonts

### Key HTML Template Classes Mapped to Tailwind

| HTML Class | Tailwind Equivalent | Component |
|---|---|---|
| `.header-top` | `bg-gray-800 text-gray-300 text-xs` | Top bar with phone, settings, currency, language |
| `.header-middle` | `bg-yellow-400` | Logo, search bar, wishlist/cart icons |
| `.header-bottom` | `bg-gray-900` | Navigation menu with dropdowns/megamenus |
| `.single-product-wrap` | `group bg-white border border-gray-200 hover:shadow-lg` | Product card |
| `.product-image` | `relative overflow-hidden bg-gray-100` | Product image container |
| `.sticker` | `absolute top-3 left-3 bg-red-500 text-white text-xs font-semibold px-2 py-1` | Discount/New badge |
| `.add-actions` | `absolute bottom-0 ... bg-white/90 translate-y-full group-hover:translate-y-0` | Hover action buttons |
| `.product_desc` | `p-4` | Product description area |
| `.price-box` | `text-base font-bold text-gray-900` | Price display |
| `.new-price` / `.old-price` | `text-base font-bold` / `text-sm text-gray-400 line-through` | Price styling |
| `.li-product-tab` | `border-b border-gray-200` | Product tab navigation |
| `.single-slide` | `bg-gradient-to-r from-yellow-400 to-yellow-300 min-h-[400px]` | Hero slider |
| `.li-banner` | `relative h-48 bg-cover bg-center` | Side banners |
| `.li-static-banner` | `grid grid-cols-1 md:grid-cols-3 gap-6` | Static banner row |
| `.footer-static-top` | `bg-gray-800 border-b border-gray-700` | Footer features bar |
| `.footer-static-middle` | `container mx-auto px-4 py-12` | Footer links |
| `.footer-static-bottom` | `border-t border-gray-800` | Footer copyright |

### Image Handling

```typescript
// lib/utils.ts - Image URL resolution
export function getImageUrl(url?: string | null): string {
  if (!url) return '/placeholder.svg';
  if (url.startsWith('http')) return url;
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || 'http://localhost:4000';
  return `${baseUrl}/${url}`;
}
```

Images are stored on backend in `public/YYYY/` directory and served via Express static middleware.

### Conventions
- All spacing uses Tailwind tokens (`p-4`, `gap-6`, `space-y-2`)
- Yellow accent (`#fed700`) used for primary interactive elements
- Dark backgrounds (`bg-gray-800`, `bg-gray-900`) for header/footer
- Responsive breakpoints: `sm` (640), `md` (768), `lg` (1024), `xl` (1280), `2xl` (1536)
- Icons: lucide-react
- Images: plain `<img>` tags with `getImageUrl()` helper (no `next/image`)
- All product images come from backend API, not from `/public/` directory

---

## 11. SEO & Metadata

```typescript
// lib/seo.ts
export function generateProductSchema(product: Product) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.shortDesc,
    image: product.images[0]?.url,
    sku: product.sku,
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'INR',
      availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
    aggregateRating: product.reviews?.length > 0 ? {
      '@type': 'AggregateRating',
      ratingValue: product.reviews.reduce((a, r) => a + r.rating, 0) / product.reviews.length,
      reviewCount: product.reviews.length,
    } : undefined,
  };
}
```

- Every page exports `generateMetadata` for dynamic title/description/OG
- BreadcrumbList structured data on all content pages
- ProductPage, CategoryPage, BlogArticlePage get full Schema.org markup
- XML sitemap via `app/sitemap.ts`
- `robots.txt` via `app/robots.ts`

---

## 12. Performance & Optimization

| Technique | Implementation |
|---|---|
| Image Optimization | `next/image` with remote patterns, WebP, lazy loading, blur placeholder |
| Font Loading | `next/font` with `display: swap` |
| Code Splitting | Dynamic imports (`next/dynamic`) for heavy components (checkout, rich text editor) |
| Streaming | `loading.tsx` at route level, `<Suspense>` boundaries |
| ISR | `revalidate` option on fetch for product listing pages |
| Caching | TanStack Query `staleTime` / `gcTime` for client cache |
| Bundle Analysis | `@next/bundle-analyzer` in CI |
| Prefetch | `<Link prefetch={true}>` for likely navigation paths |
| Debounced Search | `useDebounce` hook before API call |
| Infinite Scroll | Intersection Observer for product listing |

---

## 13. Error Handling

```
src/
├── components/shared/
│   ├── ErrorBoundary.tsx       # React error boundary (class component)
│   ├── NotFound.tsx            # 404 illustration
│   ├── ServerError.tsx         # 500 illustration
│   └── EmptyState.tsx          # "No results" / "Cart is empty" / "No orders"
├── app/
│   ├── not-found.tsx           # Global 404
│   ├── error.tsx               # Global error boundary (client component)
│   └── global-error.tsx        # Root layout error boundary
```

### API Error Handling Pattern

```typescript
// lib/api-error.ts
export class ApiError extends Error {
  constructor(public status: number, message: string, public errors?: Record<string, string[]>) {
    super(message);
  }
}

export async function handleApiResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new ApiError(response.status, body.message || 'Something went wrong', body.errors);
  }
  return response.json();
}
```

---

## 14. Testing Strategy

| Type | Tool | Scope |
|---|---|---|
| Unit | Vitest | Hooks, utilities, stores, validation schemas |
| Component | Testing Library | UI components, forms, dialogs |
| Integration | Testing Library + MSW | Page flows, data fetching, mutations |
| E2E | Playwright | Critical paths: login, browse, add to cart, checkout, order tracking |

### Test Structure

```
src/
├── components/__tests__/
│   ├── ProductCard.test.tsx
│   └── AddToCartButton.test.tsx
├── hooks/__tests__/
│   └── use-debounce.test.ts
├── stores/__tests__/
│   └── cart-store.test.ts
├── app/__tests__/
│   └── (shop)/products/page.test.tsx
└── e2e/
    ├── auth.spec.ts
    ├── checkout.spec.ts
    └── admin-products.spec.ts
```

---

## 15. Environment Variables

```
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key
NEXT_PUBLIC_RAZORPAY_KEY=rzp_live_xxx
UPLOADTHING_SECRET=sk_xxx
UPLOADTHING_APP_ID=xxx
```

---

## 16. Deployment

```dockerfile
# Dockerfile (production)
FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@latest --activate

FROM base AS deps
WORKDIR /app
COPY pnpm-lock.yaml ./
RUN pnpm fetch --frozen-lockfile

FROM base AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm run build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./
EXPOSE 3000
CMD ["pnpm", "start"]
```

### CI/CD Pipeline (GitHub Actions)

```yaml
# .github/workflows/deploy.yml
name: Deploy Frontend
on:
  push:
    branches: [main]
jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: pnpm install --frozen-lockfile
      - run: pnpm run lint
      - run: pnpm run typecheck
      - run: pnpm run test
      - run: pnpm run build
      - uses: docker/build-push-action@v5
        with:
          context: .
          push: true
          tags: ${{ secrets.REGISTRY }}/ecommerce-frontend:latest
```

---

## 17. Development Workflow

```bash
# Start development
# First ensure backend is running on :4000 with seeded data
npm run dev           # Next.js dev server on :3000

# Code quality
npm run lint          # Biome / ESLint
npm run format        # Prettier / Biome format
npm run typecheck     # tsc --noEmit

# Testing
npm run test          # Vitest (unit + integration)
npm run test:e2e      # Playwright (E2E)

# Build
npm run build         # Production build
npm start             # Production server on :3000
```

### Image Resolution
- Images are stored in `backend/public/{year}/` and served via Express static
- `getImageUrl()` in `lib/utils.ts` resolves relative URLs using `NEXT_PUBLIC_API_URL`
- Plain `<img>` tags used (not `next/image`) for simplicity
- After re-seeding backend, restart the dev server to pick up new image paths

### Commit Conventions (Conventional Commits)

```
feat: add product image zoom component
fix: cart quantity update not reflecting on mobile
style: align checkout stepper on tablet
refactor: extract product filter logic into custom hook
perf: add pagination to admin orders table
```

---

## 18. Key Design Decisions

| Decision | Rationale |
|---|---|
| App Router over Pages Router | Latest Next.js paradigm, layouts, streaming, server components |
| shadcn/ui over Material UI | Unstyled primitives, full Tailwind control, smaller bundle, copy-paste model |
| Zustand over Redux/Context | Minimal boilerplate, no providers needed, works with server components |
| TanStack React Query over SWR | Better mutation handling, optimistic updates, infinite queries |
| NextAuth over custom JWT | Built-in refresh token rotation, session management, social login support |
| Server Actions for mutations | No need for separate API routes for CRUD, works with progressive enhancement |
| ky over axios/fetch | Smaller bundle, built-in retry, TypeScript-first, better error handling |
| Zod on frontend + backend | Shared validation schemas, single source of truth for types |
| Tailwind CSS v4 over v3 | CSS-first config, no tailwind.config needed, better performance |

---

## 19. Route Handlers (BFF Layer)

```typescript
// app/api/webhooks/razorpay/route.ts
export async function POST(request: Request) {
  const body = await request.json();
  const signature = request.headers.get('x-razorpay-signature');

  const isValid = crypto
    .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET!)
    .update(JSON.stringify(body))
    .digest('hex') === signature;

  if (!isValid) return Response.json({ error: 'Invalid signature' }, { status: 401 });

  // Update order status in DB
  await prisma.payment.update({
    where: { razorpayOrderId: body.payload.payment.entity.order_id },
    data: { status: 'paid', gatewayResponse: JSON.stringify(body) },
  });

  return Response.json({ received: true });
}
```

---

## 20. Accessibility & UX

- All interactive elements use `<button>` / `<a>` — never `div` with onClick
- Forms have proper `<label>` elements linked via `htmlFor`
- Images always have alt text (required by `next/image`)
- Focus indicators visible (shadcn/ui default ring)
- Loading states: skeleton components (shadcn/ui `Skeleton`)
- Empty states: illustration + message + CTA
- Error states: inline field errors, toast notifications, retry buttons
- Responsive: mobile-first, tested across 4 breakpoints
- Keyboard navigation: all modals/dialogs trap focus, Escape to close
- Screen reader: role attributes, aria-labels, live regions for dynamic content
