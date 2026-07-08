# Backend REST API Development — Multi-Vendor E-Commerce Platform

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 20+ |
| Framework | Express.js |
| Language | TypeScript |
| Database | Mysql 8 |
| ORM | Prisma / Drizzle ORM |
| Auth | JWT (access + refresh tokens) |
| Validation | Zod | Joi |
| Payments | Razorpay / Stripe |
| File Storage | Local (public/YYYY/ directory, year-wise organized) |
| Search (future) | Elasticsearch |
| Message Queue | BullMQ (Redis) |
| Testing | Vitest + Supertest |
| API Docs | OpenAPI 3.1 (Swagger) |
| Container | Docker + docker-compose |

---

## 1. Project Structure

```
src/
├── config/               # DB, Redis, env, app config
├── modules/
│   ├── auth/             # Login, register, refresh, logout
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── auth.routes.ts
│   │   ├── auth.validation.ts
│   │   └── __tests__/
│   ├── role/             # RBAC: role CRUD, permission assignment, user-role mapping
│   ├── permission/       # RBAC: permission definitions, grouped listing
│   ├── user/             # Profile, addresses, wishlist
│   ├── product/          # CRUD, listing, search, import/export
│   ├── category/
│   ├── brand/
│   ├── inventory/        # Stock, history, alerts
│   ├── cart/
│   ├── order/            # Orders, tracking, returns, refunds
│   ├── payment/          # Gateways, webhooks, refunds
│   ├── coupon/
│   ├── offer/
│   ├── banner/
│   ├── review/
│   ├── cms/              # Pages: about, contact, faq, policies
│   ├── notification/     # Email, SMS, push
│   ├── report/           # Sales, inventory, revenue, top-products
│   ├── blog/
│   ├── shipping/
│   ├── tax/
│   ├── audit-log/
│   └── dashboard/        # Admin KPI aggregation
├── common/
│   ├── middleware/        # auth, rbac (authorize, authorizeByUserType, requirePermission), validate, rate-limit, upload
│   ├── utils/            # pagination, slug, file helper, etc.
│   ├── errors/           # AppError, error-handler
│   ├── types/            # shared interfaces & enums
│   └── constants/        # enums, status-codes, messages
├── lib/
│   ├── prisma.ts         # Prisma client singleton
│   ├── redis.ts          # Redis client
│   └── queue.ts          # BullMQ job queues
├── routes/               # Route aggregator
├── app.ts                # Express app setup
└── server.ts             # Entry point
```

---

## 2. Database Schema (ERD)

### Core Tables

```
users
  id              BIGINT PK
  name            VARCHAR(255)
  email           VARCHAR(255) UNIQUE
  phone           VARCHAR(20)
  password        VARCHAR(255)  -- bcrypt hash
  role            ENUM('super_admin','admin','customer','delivery')
  user_type       ENUM('admin_user','customer','vendor','delivery')
  status          ENUM('active','inactive','suspended')
  email_verified  BOOLEAN DEFAULT false
  phone_verified  BOOLEAN DEFAULT false
  avatar          TEXT
  refresh_token   TEXT
  last_login      TIMESTAMPTZ
  created_at      TIMESTAMPTZ
  updated_at      TIMESTAMPTZ
  deleted_at      TIMESTAMPTZ   -- soft delete

roles
  id              BIGINT PK
  name            VARCHAR(100)
  slug            VARCHAR(100) UNIQUE
  description     TEXT
  user_type       ENUM('admin_user','customer','vendor','delivery')
  is_system       BOOLEAN DEFAULT false  -- protected system role
  created_at      TIMESTAMPTZ
  updated_at      TIMESTAMPTZ

permissions
  id              BIGINT PK
  name            VARCHAR(100)
  slug            VARCHAR(100) UNIQUE   -- e.g. 'products.create', 'orders.view'
  group           VARCHAR(50)           -- groups permissions by module
  description     TEXT
  created_at      TIMESTAMPTZ

role_permissions
  role_id         BIGINT PK FK -> roles
  permission_id   BIGINT PK FK -> permissions

user_roles
  user_id         BIGINT PK FK -> users
  role_id         BIGINT PK FK -> roles

addresses
  id              BIGINT PK
  user_id         BIGINT FK -> users
  label           VARCHAR(50)    -- Home, Work, Other
  full_name       VARCHAR(255)
  phone           VARCHAR(20)
  line1           VARCHAR(255)
  line2           VARCHAR(255)
  city            VARCHAR(100)
  state           VARCHAR(100)
  pincode         VARCHAR(20)
  country         VARCHAR(100) DEFAULT 'India'
  is_default      BOOLEAN DEFAULT false
  lat             DECIMAL(10,7)
  lng             DECIMAL(10,7)
  created_at      TIMESTAMPTZ

categories
  id              BIGINT PK
  name            VARCHAR(255)
  slug            VARCHAR(255) UNIQUE
  parent_id       BIGINT FK -> categories (self)
  description     TEXT
  image           TEXT
  meta_title      VARCHAR(255)
  meta_desc       TEXT
  sort_order      INT DEFAULT 0
  status          BOOLEAN DEFAULT true
  created_at      TIMESTAMPTZ

brands
  id              BIGINT PK
  name            VARCHAR(255)
  slug            VARCHAR(255) UNIQUE
  logo            TEXT
  description     TEXT
  status          BOOLEAN DEFAULT true
  created_at      TIMESTAMPTZ

products
  id              BIGINT PK
  name            VARCHAR(255)
  slug            VARCHAR(255) UNIQUE
  sku             VARCHAR(100) UNIQUE
  description     TEXT
  short_desc      VARCHAR(500)
  category_id     BIGINT FK -> categories
  brand_id        BIGINT FK -> brands
  price           DECIMAL(10,2)
  discount        DECIMAL(5,2) DEFAULT 0  -- percentage
  tax_rate        DECIMAL(5,2) DEFAULT 0
  weight          DECIMAL(8,2)
  dimensions      JSONB         -- {length,width,height,unit}
  is_featured     BOOLEAN DEFAULT false
  status          ENUM('active','inactive','draft')
  meta_title      VARCHAR(255)
  meta_desc       TEXT
  created_by      BIGINT FK -> users
  created_at      TIMESTAMPTZ
  updated_at      TIMESTAMPTZ
  deleted_at      TIMESTAMPTZ

product_images
  id              BIGINT PK
  product_id      BIGINT FK -> products
  url             TEXT
  alt_text        VARCHAR(255)
  sort_order      INT DEFAULT 0
  is_primary      BOOLEAN DEFAULT false

product_variants        -- optional: size/color
  id              BIGINT PK
  product_id      BIGINT FK -> products
  sku             VARCHAR(100) UNIQUE
  attributes      JSONB         -- {color:'Red',size:'M'}
  price           DECIMAL(10,2)
  stock           INT DEFAULT 0
  status          BOOLEAN DEFAULT true

inventory
  id              BIGINT PK
  product_id      BIGINT FK -> products
  variant_id      BIGINT FK -> product_variants (nullable)
  stock           INT DEFAULT 0
  reserved_stock  INT DEFAULT 0
  low_stock_threshold INT DEFAULT 5
  created_at      TIMESTAMPTZ
  updated_at      TIMESTAMPTZ

inventory_history
  id              BIGINT PK
  product_id      BIGINT FK -> products
  variant_id      BIGINT FK -> product_variants
  change          INT           -- +/-
  type            ENUM('purchase','sale','adjustment','return','reservation','release')
  reference_id    BIGINT          -- order_id, purchase_order_id
  note            TEXT
  created_by      BIGINT FK -> users
  created_at      TIMESTAMPTZ

cart_items
  id              BIGINT PK
  user_id         BIGINT FK -> users
  product_id      BIGINT FK -> products
  variant_id      BIGINT FK -> product_variants
  quantity        INT DEFAULT 1
  saved_for_later BOOLEAN DEFAULT false
  created_at      TIMESTAMPTZ
  updated_at      TIMESTAMPTZ

  UNIQUE(user_id, product_id, variant_id)

coupons
  id              BIGINT PK
  code            VARCHAR(50) UNIQUE
  description     TEXT
  type            ENUM('percentage','fixed')
  value           DECIMAL(10,2)
  min_purchase    DECIMAL(10,2) DEFAULT 0
  max_discount    DECIMAL(10,2)
  usage_limit     INT
  used_count      INT DEFAULT 0
  per_user_limit  INT DEFAULT 1
  applies_to      ENUM('all','category','product','brand')
  applies_value   BIGINT           -- FK if applies_to is specific
  starts_at       TIMESTAMPTZ
  expires_at      TIMESTAMPTZ
  status          BOOLEAN DEFAULT true
  created_by      BIGINT FK -> users
  created_at      TIMESTAMPTZ

orders
  id              BIGINT PK
  order_number    VARCHAR(50) UNIQUE  -- e.g. ORD-20260705-XXXX
  user_id         BIGINT FK -> users
  status          ENUM('pending','confirmed','packed','shipped','out_for_delivery','delivered','cancelled','returned','refunded')
  subtotal        DECIMAL(10,2)
  discount        DECIMAL(10,2) DEFAULT 0
  coupon_id       BIGINT FK -> coupons
  tax             DECIMAL(10,2) DEFAULT 0
  shipping_charge DECIMAL(10,2) DEFAULT 0
  total           DECIMAL(10,2)
  paid_amount     DECIMAL(10,2)
  payment_status  ENUM('pending','paid','failed','refunded')
  payment_method  ENUM('cod','card','upi','wallet','net_banking')
  shipping_address_id BIGINT FK -> addresses
  billing_address_id  BIGINT FK -> addresses
  shipping_method VARCHAR(100)
  tracking_number VARCHAR(100)
  delivery_notes  TEXT
  invoice_url     TEXT
  notes           TEXT            -- admin notes
  placed_at       TIMESTAMPTZ
  confirmed_at    TIMESTAMPTZ
  packed_at       TIMESTAMPTZ
  shipped_at      TIMESTAMPTZ
  delivered_at    TIMESTAMPTZ
  cancelled_at    TIMESTAMPTZ
  cancelled_reason TEXT
  created_at      TIMESTAMPTZ
  updated_at      TIMESTAMPTZ

order_items
  id              BIGINT PK
  order_id        BIGINT FK -> orders
  product_id      BIGINT FK -> products
  variant_id      BIGINT FK -> product_variants
  product_name    VARCHAR(255)
  product_sku     VARCHAR(100)
  variant_label   VARCHAR(100)
  quantity        INT
  unit_price      DECIMAL(10,2)
  discount        DECIMAL(10,2) DEFAULT 0
  tax             DECIMAL(10,2) DEFAULT 0
  total           DECIMAL(10,2)
  image_url       TEXT

order_status_history
  id              BIGINT PK
  order_id        BIGINT FK -> orders
  from_status     ENUM(...)
  to_status       ENUM(...)
  changed_by      BIGINT FK -> users
  note            TEXT
  created_at      TIMESTAMPTZ

returns
  id              BIGINT PK
  order_id        BIGINT FK -> orders
  order_item_id   BIGINT FK -> order_items
  user_id         BIGINT FK -> users
  reason          TEXT
  status          ENUM('requested','approved','picked_up','refunded','rejected')
  pickup_address  TEXT
  pickup_scheduled TIMESTAMPTZ
  refund_amount   DECIMAL(10,2)
  refund_status   ENUM('pending','processed','failed')
  admin_note      TEXT
  created_at      TIMESTAMPTZ
  updated_at      TIMESTAMPTZ

payments
  id              BIGINT PK
  order_id        BIGINT FK -> orders
  user_id         BIGINT FK -> users
  gateway         VARCHAR(50)   -- razorpay, stripe
  gateway_payment_id  VARCHAR(255)
  gateway_order_id    VARCHAR(255)
  amount          DECIMAL(10,2)
  currency        VARCHAR(3) DEFAULT 'INR'
  status          ENUM('created','authorized','captured','failed','refunded')
  method          VARCHAR(50)
  refund_amount   DECIMAL(10,2) DEFAULT 0
  refund_reason   TEXT
  gateway_response JSONB
  created_at      TIMESTAMPTZ

reviews
  id              BIGINT PK
  product_id      BIGINT FK -> products
  user_id         BIGINT FK -> users
  rating          INT CHECK(1-5)
  title           VARCHAR(255)
  comment         TEXT
  images          JSONB
  is_approved     BOOLEAN DEFAULT false
  created_at      TIMESTAMPTZ

wishlist_items
  id              BIGINT PK
  user_id         BIGINT FK -> users
  product_id      BIGINT FK -> products
  variant_id      BIGINT FK -> product_variants
  created_at      TIMESTAMPTZ

  UNIQUE(user_id, product_id, variant_id)

banners
  id              BIGINT PK
  title           VARCHAR(255)
  subtitle        VARCHAR(255)
  image_url       TEXT
  link_url        TEXT
  type            ENUM('homepage','category','offer','popup')
  category_id     BIGINT FK -> categories (nullable)
  sort_order      INT DEFAULT 0
  starts_at       TIMESTAMPTZ
  expires_at      TIMESTAMPTZ
  status          BOOLEAN DEFAULT true
  created_at      TIMESTAMPTZ

cms_pages
  id              BIGINT PK
  slug            VARCHAR(255) UNIQUE
  title           VARCHAR(255)
  content         TEXT          -- HTML / Markdown
  meta_title      VARCHAR(255)
  meta_desc       TEXT
  status          BOOLEAN DEFAULT true
  created_at      TIMESTAMPTZ
  updated_at      TIMESTAMPTZ

notifications
  id              BIGINT PK
  user_id         BIGINT FK -> users (nullable = broadcast)
  type            ENUM('order_confirmation','shipping','promotion','otp','reset_password')
  channel         ENUM('email','sms','push')
  title           VARCHAR(255)
  body            TEXT
  metadata        JSONB
  is_read         BOOLEAN DEFAULT false
  sent_at         TIMESTAMPTZ
  read_at         TIMESTAMPTZ

audit_logs
  id              BIGINT PK
  user_id         BIGINT FK -> users
  action          VARCHAR(100)    -- 'product.create', 'order.update_status'
  entity_type     VARCHAR(50)     -- 'product','order','user'
  entity_id       String   -- ID of the affected entity (stored as string)
  old_values      JSONB
  new_values      JSONB
  ip_address      INET
  user_agent      TEXT
  created_at      TIMESTAMPTZ

product_qa
  id              BIGINT PK
  product_id      BIGINT FK -> products
  user_id         BIGINT FK -> users
  question        TEXT
  answer          TEXT
  answered_by     BIGINT FK -> users
  status          ENUM('pending','published','rejected')
  created_at      TIMESTAMPTZ

loyalty_points
  id              BIGINT PK
  user_id         BIGINT FK -> users
  points          INT
  type            ENUM('earned','redeemed','expired')
  reference_type  VARCHAR(50)     -- 'order','review','referral'
  reference_id    BIGINT
  expires_at      TIMESTAMPTZ
  created_at      TIMESTAMPTZ

gift_cards
  id              BIGINT PK
  code            VARCHAR(50) UNIQUE
  balance         DECIMAL(10,2)
  initial_balance DECIMAL(10,2)
  sender_email    VARCHAR(255)
  recipient_email VARCHAR(255)
  message         TEXT
  expires_at      TIMESTAMPTZ
  status          ENUM('active','used','expired')
  created_at      TIMESTAMPTZ

blog_posts
  id              BIGINT PK
  title           VARCHAR(255)
  slug            VARCHAR(255) UNIQUE
  content         TEXT
  excerpt         TEXT
  featured_image  TEXT
  author_id       BIGINT FK -> users
  tags            JSONB
  status          ENUM('draft','published','archived')
  published_at    TIMESTAMPTZ
  created_at      TIMESTAMPTZ
  updated_at      TIMESTAMPTZ
```

### Indexing Strategy

```sql
-- Performance indexes (create via Prisma migrations)
CREATE INDEX idx_products_category ON products(category_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_products_price    ON products(price)      WHERE deleted_at IS NULL;
CREATE INDEX idx_products_status   ON products(status)     WHERE deleted_at IS NULL;
CREATE INDEX idx_orders_user       ON orders(user_id);
CREATE INDEX idx_orders_status     ON orders(status);
CREATE INDEX idx_orders_date       ON orders(placed_at);
CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_inventory_product ON inventory(product_id);
CREATE INDEX idx_reviews_product   ON reviews(product_id) WHERE is_approved = true;
CREATE INDEX idx_cart_user         ON cart_items(user_id);
CREATE INDEX idx_notifications_user ON notifications(user_id) WHERE is_read = false;
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_user   ON audit_logs(user_id, created_at DESC);
CREATE INDEX idx_coupons_code      ON coupons(code) WHERE status = true;

-- Full-text search (until Elasticsearch is added)
CREATE INDEX idx_products_fts ON products USING GIN(
  to_tsvector('english', name || ' ' || COALESCE(description, ''))
);
```

---

## 3. API Design Conventions

### Base URL
```
/api/v1
```

### Response Envelope

```typescript
// Success
{
  "success": true,
  "message": "Products fetched successfully",
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  }
}

// Error
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Invalid email format" }
  ]
}
```

### Pagination

All list endpoints accept:
- `?page=1&limit=20` (defaults: page=1, limit=20, max=100)
- `?cursor=<id>` (cursor-based for large datasets)

### Sorting

```
?sort=created_at&order=desc   (default: created_at desc)
?sort=price&order=asc
```

### Filtering

```
?category_id=<id>&brand_id=<id>&min_price=100&max_price=5000
?rating=4&in_stock=true&search=keyword
```

---

## 4. Authentication & Authorization

### JWT Strategy

| Claim | Access Token | Refresh Token |
|---|---|---|
| TTL | 15 minutes | 7 days |
| Payload | `{ userId, role, userType, permissions[] }` | `{ userId, role, userType, permissions[] }` |
| Storage | HTTP-only cookie + Authorization header | HTTP-only cookie |
| Rotation | — | Rotated on every refresh |

### Middleware Pipeline

```
authenticate  →  loadUserPermissions  →  authorize(roles[]) | authorizeByUserType(types[]) | requirePermission(...perms)  →  validate(schema)  →  controller
```

- `authenticate`: verifies JWT, attaches `req.user` with basic claims (userId, role, userType)
- `loadUserPermissions`: loads the user's permission slugs from DB into `req.user.permissions` (used for permission-based checks)
- `authorize(...roles)`: checks `req.user.role` against allowed roles
- `authorizeByUserType(...types)`: checks `req.user.userType` against allowed user types
- `requirePermission(...permissions)`: checks `req.user.permissions` array contains all required permission slugs
- `validate`: Zod schema validation for `body` / `query` / `params`

### User Types

| Type | Description | Examples |
|---|---|---|
| `admin_user` | Backend staff managing the platform | Super Admin, Admin, Manager |
| `customer` | Regular store shoppers | Standard customer accounts |
| `vendor` | Third-party sellers/vendors | Vendor partner accounts |
| `delivery` | Delivery/fulfillment personnel | Delivery agents |

### RBAC Model (Dynamic Roles & Permissions)

Roles and permissions are stored in the database, not hardcoded:

- **Roles** — Named collections of permissions (e.g. "Super Admin", "Manager", "Customer")
- **Permissions** — Granular action slugs (e.g. `products.create`, `orders.view`, `users.manage`)
- **Role ↔ Permission** — Many-to-many via `role_permissions` table
- **User ↔ Role** — Many-to-many via `user_roles` table (users can have multiple roles)
- **System roles** — Protected roles marked `is_system = true` that cannot be deleted

Default roles seeded:
| Role | User Type | Permissions |
|---|---|---|
| Super Admin | admin_user | All permissions |
| Admin | admin_user | Core CRUD across modules |
| Manager | admin_user | Read + limited write |
| Customer | customer | Basic self-service |
| Vendor | vendor | Product & order management |
| Delivery | delivery | Order viewing & status updates |

### Rate Limiting

| Endpoint | Limit |
|---|---|
| `/auth/login` | 5 per minute per IP |
| `/auth/register` | 3 per minute per IP |
| `/auth/forgot-password` | 3 per 15 min per email |
| `/auth/verify-otp` | 5 per minute per IP |
| General API | 100 per minute per user |
| Admin API | 200 per minute per admin |

---

## 5. API Endpoints

### 5.1 Auth Module

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | No | Register new customer |
| POST | `/auth/verify-email` | No | Verify email with token |
| POST | `/auth/login` | No | Login, returns tokens |
| POST | `/auth/logout` | Yes | Invalidate refresh token |
| POST | `/auth/refresh` | No | Refresh access token |
| POST | `/auth/forgot-password` | No | Send reset email/OTP |
| POST | `/auth/reset-password` | No | Reset with token/OTP |
| POST | `/auth/change-password` | Yes | Change password (old + new) |
| POST | `/auth/send-otp` | No | Send OTP to phone/email |
| POST | `/auth/verify-otp` | No | Verify OTP |
| GET  | `/auth/me` | Yes | Get current user profile |
| PATCH| `/auth/me` | Yes | Update profile |

### 5.2 User Module (Customer)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET  | `/users/addresses` | Yes | List addresses |
| POST | `/users/addresses` | Yes | Add address |
| PATCH| `/users/addresses/:id` | Yes | Update address |
| DELETE | `/users/addresses/:id` | Yes | Delete address |
| PATCH| `/users/addresses/:id/default` | Yes | Set as default |
| GET  | `/users/wishlist` | Yes | List wishlist |
| POST | `/users/wishlist` | Yes | Add to wishlist |
| DELETE | `/users/wishlist/:productId` | Yes | Remove from wishlist |
| GET  | `/users/orders` | Yes | My orders |
| GET  | `/users/orders/:id` | Yes | Order detail |
| GET  | `/users/reviews` | Yes | My reviews |
| GET  | `/users/loyalty-points` | Yes | Points balance & history |
| GET  | `/users/gift-cards` | Yes | My gift cards |
| POST | `/users/gift-cards/redeem` | Yes | Redeem gift card |
| GET  | `/users/recently-viewed` | Yes | Recently viewed products |

### 5.3 Product Module

| Method | Path | Auth | Role |
|---|---|---|---|
| GET    | `/products` | No | — | List (paginated, filterable) |
| GET    | `/products/:slug` | No | — | Product detail |
| GET    | `/products/:slug/related` | No | — | Related products |
| GET    | `/products/:slug/similar` | No | — | Similar products |
| POST   | `/products` | Yes | Admin | Create |
| PUT    | `/products/:id` | Yes | Admin | Update |
| DELETE | `/products/:id` | Yes | Admin | Soft delete |
| PATCH  | `/products/:id/status` | Yes | Admin | Activate/deactivate |
| POST   | `/products/:id/duplicate` | Yes | Admin | Duplicate product |
| POST   | `/products/import` | Yes | Admin | CSV/Excel import |
| GET    | `/products/export` | Yes | Admin | CSV/Excel export |
| POST   | `/products/:id/images` | Yes | Admin | Upload images |
| DELETE | `/products/:id/images/:imageId` | Yes | Admin | Delete image |
| PATCH  | `/products/:id/images/order` | Yes | Admin | Reorder images |

### 5.4 Category Module

| Method | Path | Auth | Role |
|---|---|---|---|
| GET    | `/categories` | No | — | List tree |
| GET    | `/categories/:slug` | No | — | Category detail |
| POST   | `/categories` | Yes | Admin | Create |
| PUT    | `/categories/:id` | Yes | Admin | Update |
| DELETE | `/categories/:id` | Yes | Admin | Delete |
| PATCH  | `/categories/:id/status` | Yes | Admin | Toggle status |

### 5.5 Brand Module

| Method | Path | Auth | Role |
|---|---|---|---|
| GET    | `/brands` | No | — | List |
| GET    | `/brands/:slug` | No | — | Detail |
| POST   | `/brands` | Yes | Admin | Create |
| PUT    | `/brands/:id` | Yes | Admin | Update |
| DELETE | `/brands/:id` | Yes | Admin | Delete |

### 5.6 Inventory Module

| Method | Path | Auth | Role |
|---|---|---|---|
| GET    | `/inventory` | Yes | Admin | List all stock |
| GET    | `/inventory/:productId` | Yes | Admin | Product stock |
| PATCH  | `/inventory/:productId` | Yes | Admin | Adjust stock |
| GET    | `/inventory/low-stock` | Yes | Admin | Low stock alerts |
| GET    | `/inventory/:productId/history` | Yes | Admin | Stock movement log |

### 5.7 Cart Module

| Method | Path | Auth | Description |
|---|---|---|---|
| GET    | `/cart` | Yes | Get cart items |
| POST   | `/cart/items` | Yes | Add item |
| PATCH  | `/cart/items/:id` | Yes | Update quantity |
| DELETE | `/cart/items/:id` | Yes | Remove item |
| POST   | `/cart/items/:id/save-for-later` | Yes | Move to saved |
| POST   | `/cart/saved/:id/move-to-cart` | Yes | Move to cart |
| GET    | `/cart/saved` | Yes | Saved for later |
| DELETE | `/cart` | Yes | Clear cart |
| POST   | `/cart/apply-coupon` | Yes | Apply coupon |
| DELETE | `/cart/remove-coupon` | Yes | Remove coupon |

### 5.8 Checkout Module

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/checkout` | Yes | Initiate checkout |
| GET  | `/checkout/summary` | Yes | Review order with totals |
| POST | `/checkout/place-order` | Yes | Place order |

### 5.9 Order Module

| Method | Path | Auth | Role |
|---|---|---|---|
| GET    | `/orders` | Yes | Admin | List all orders |
| GET    | `/orders/:id` | Yes | Admin | Order detail |
| PATCH  | `/orders/:id/status` | Yes | Admin | Update status |
| POST   | `/orders/:id/cancel` | Yes | Admin/Customer | Cancel order |
| GET    | `/orders/:id/invoice` | Yes | Both | Download invoice PDF |
| POST   | `/orders/:id/generate-shipping-label` | Yes | Admin | Generate label |
| POST   | `/orders/:id/assign-tracking` | Yes | Admin | Assign tracking |
| GET    | `/orders/:id/timeline` | Yes | Both | Status timeline |

### 5.10 Payment Module

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/payments/create-order` | Yes | Create payment order (gateway) |
| POST | `/payments/verify` | Yes | Verify payment signature |
| POST | `/payments/webhook` | No | Gateway webhook (stripe/razorpay) |
| POST | `/payments/:id/refund` | Yes | Admin | Initiate refund |

### 5.11 Return / Refund Module

| Method | Path | Auth | Role |
|---|---|---|---|
| POST  | `/returns` | Yes | Customer | Request return |
| GET   | `/returns` | Yes | Admin | List returns |
| GET   | `/returns/:id` | Yes | Both | Return detail |
| PATCH | `/returns/:id/approve` | Yes | Admin | Approve return |
| PATCH | `/returns/:id/pickup` | Yes | Admin | Mark picked up |
| PATCH | `/returns/:id/refund` | Yes | Admin | Process refund |
| PATCH | `/returns/:id/reject` | Yes | Admin | Reject return |

### 5.12 Review Module

| Method | Path | Auth | Role |
|---|---|---|---|
| GET    | `/products/:productId/reviews` | No | — | List reviews |
| POST   | `/products/:productId/reviews` | Yes | Customer | Create review |
| PATCH  | `/reviews/:id` | Yes | Admin | Approve/reject |
| DELETE | `/reviews/:id` | Yes | Admin | Delete |

### 5.13 Coupon Module

| Method | Path | Auth | Role |
|---|---|---|---|
| GET    | `/coupons` | Yes | Admin | List |
| GET    | `/coupons/:id` | Yes | Admin | Detail |
| POST   | `/coupons` | Yes | Admin | Create |
| PUT    | `/coupons/:id` | Yes | Admin | Update |
| DELETE | `/coupons/:id` | Yes | Admin | Delete |
| POST   | `/coupons/validate` | No | — | Validate coupon code |

### 5.14 Offer Module

| Method | Path | Auth | Role |
|---|---|---|---|
| GET    | `/offers` | No | — | Active offers |
| GET    | `/offers/:id` | Yes | Admin | Detail |
| POST   | `/offers` | Yes | Admin | Create |
| PUT    | `/offers/:id` | Yes | Admin | Update |
| DELETE | `/offers/:id` | Yes | Admin | Delete |

### 5.15 Banner Module

| Method | Path | Auth | Role |
|---|---|---|---|
| GET    | `/banners` | No | — | Active banners |
| POST   | `/banners` | Yes | Admin | Create |
| PUT    | `/banners/:id` | Yes | Admin | Update |
| DELETE | `/banners/:id` | Yes | Admin | Delete |
| PATCH  | `/banners/:id/status` | Yes | Admin | Toggle |

### 5.16 CMS Module

| Method | Path | Auth | Role |
|---|---|---|---|
| GET  | `/cms/:slug` | No | — | Public page |
| GET  | `/cms` | Yes | Admin | List pages |
| POST | `/cms` | Yes | Admin | Create page |
| PUT  | `/cms/:id` | Yes | Admin | Update |
| DELETE | `/cms/:id` | Yes | Admin | Delete |

### 5.17 Notification Module

| Method | Path | Auth | Role |
|---|---|---|---|
| GET    | `/notifications` | Yes | User | List user notifications |
| PATCH  | `/notifications/:id/read` | Yes | User | Mark read |
| PATCH  | `/notifications/read-all` | Yes | User | Mark all read |
| POST   | `/notifications/send` | Yes | Admin | Send broadcast |
| GET    | `/notifications/settings` | Yes | User | Preference |
| PATCH  | `/notifications/settings` | Yes | User | Update preference |

### 5.18 Search Module

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/search` | No | Full-text search with facets |
| GET | `/search/suggestions` | No | Auto-suggest |

Query params: `?q=keyword&category_id=&brand_id=&min_price=&max_price=&rating=&in_stock=&sort=&page=&limit=`

### 5.19 Report Module

| Method | Path | Auth | Role |
|---|---|---|---|
| GET | `/reports/sales` | Yes | Admin | Sales summary (date range) |
| GET | `/reports/orders` | Yes | Admin | Order report |
| GET | `/reports/revenue` | Yes | Admin | Revenue breakdown |
| GET | `/reports/inventory` | Yes | Admin | Inventory report |
| GET | `/reports/tax` | Yes | Admin | Tax collected |
| GET | `/reports/coupons` | Yes | Admin | Coupon usage |
| GET | `/reports/top-products` | Yes | Admin | Best sellers |
| GET | `/reports/top-customers` | Yes | Admin | Top customers |

### 5.20 Dashboard Module

| Method | Path | Auth | Role |
|---|---|---|---|
| GET | `/dashboard/stats` | Yes | Admin | KPI summary |
| GET | `/dashboard/recent-orders` | Yes | Admin | Latest 10 orders |
| GET | `/dashboard/revenue-chart` | Yes | Admin | Revenue over time |
| GET | `/dashboard/low-stock` | Yes | Admin | Low stock alerts |

### 5.21 Blog Module

| Method | Path | Auth | Role |
|---|---|---|---|
| GET    | `/blog` | No | — | Published posts |
| GET    | `/blog/:slug` | No | — | Post detail |
| POST   | `/blog` | Yes | Admin | Create |
| PUT    | `/blog/:id` | Yes | Admin | Update |
| DELETE | `/blog/:id` | Yes | Admin | Delete |
| PATCH  | `/blog/:id/status` | Yes | Admin | Publish/draft/archive |

### 5.22 Shipping Module

| Method | Path | Auth | Role |
|---|---|---|---|
| GET  | `/shipping/methods` | No | — | Available methods |
| POST | `/shipping/calculate` | No | — | Estimate charges |
| POST | `/shipping/partners` | Yes | Admin | Add partner |
| PUT  | `/shipping/partners/:id` | Yes | Admin | Update |

### 5.23 Tax Module

| Method | Path | Auth | Role |
|---|---|---|---|
| GET  | `/tax-rates` | No | — | Applicable rates |
| POST | `/tax-rates` | Yes | Admin | Create rate |
| PUT  | `/tax-rates/:id` | Yes | Admin | Update |
| DELETE | `/tax-rates/:id` | Yes | Admin | Delete |

### 5.24 Product Q&A Module

| Method | Path | Auth | Role |
|---|---|---|---|
| GET    | `/products/:productId/qa` | No | — | List Q&A |
| POST   | `/products/:productId/qa` | Yes | Customer | Ask question |
| PATCH  | `/qa/:id/answer` | Yes | Admin | Answer |
| PATCH  | `/qa/:id/status` | Yes | Admin | Approve/reject |
| DELETE | `/qa/:id` | Yes | Admin | Delete |

### 5.25 Loyalty / Gift Card Module

| Method | Path | Auth | Role |
|---|---|---|---|
| GET    | `/loyalty/balance` | Yes | Customer | Points balance |
| GET    | `/loyalty/history` | Yes | Customer | Points history |
| POST   | `/gift-cards` | Yes | Customer | Purchase |
| POST   | `/gift-cards/redeem` | Yes | Customer | Apply to cart |
| GET    | `/gift-cards/:code` | Yes | Customer | Check balance |

### 5.26 Roles Module

| Method | Path | Auth | Role |
|---|---|---|---|
| GET    | `/roles` | Yes | Admin | List all roles |
| GET    | `/roles/:id` | Yes | Admin | Role detail with permissions |
| POST   | `/roles` | Yes | Super Admin | Create role |
| PUT    | `/roles/:id` | Yes | Super Admin | Update role |
| DELETE | `/roles/:id` | Yes | Super Admin | Delete role |
| POST   | `/roles/:id/permissions` | Yes | Super Admin | Assign permissions to role |
| GET    | `/roles/:id/permissions` | Yes | Admin | Get role permissions |
| POST   | `/roles/assign` | Yes | Super Admin | Assign role to user |
| DELETE | `/roles/:userId/roles/:roleId` | Yes | Super Admin | Remove role from user |
| GET    | `/roles/user/:userId` | Yes | Admin | Get user roles |

### 5.27 Permissions Module

| Method | Path | Auth | Role |
|---|---|---|---|
| GET  | `/permissions` | Yes | Admin | List all permissions |
| GET  | `/permissions/grouped` | Yes | Admin | Permissions grouped by module |
| GET  | `/permissions/:id` | Yes | Admin | Permission detail |
| POST | `/permissions` | Yes | Super Admin | Create permission |
| PUT  | `/permissions/:id` | Yes | Super Admin | Update permission |
| DELETE | `/permissions/:id` | Yes | Super Admin | Delete permission |

### 5.28 Audit Log Module

| Method | Path | Auth | Role |
|---|---|---|---|
| GET | `/audit-logs` | Yes | Super Admin | List all actions |
| GET | `/audit-logs/:entityType/:entityId` | Yes | Super Admin | Entity history |

### 5.29 Admin - Customer Management

| Method | Path | Auth | Role |
|---|---|---|---|
| GET    | `/admin/customers` | Yes | Admin | List customers |
| GET    | `/admin/customers/:id` | Yes | Admin | Customer detail |
| PATCH  | `/admin/customers/:id` | Yes | Admin | Update |
| PATCH  | `/admin/customers/:id/status` | Yes | Admin | Enable/disable |
| GET    | `/admin/customers/:id/orders` | Yes | Admin | Customer orders |
| GET    | `/admin/customers/:id/addresses` | Yes | Admin | Customer addresses |

---

## 6. Validation (Zod Schemas)

Every route has a Zod schema validated via middleware:

```typescript
// example: product/create.validation.ts
import { z } from 'zod';

export const createProductSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(255),
    sku: z.string().min(3).max(100),
    description: z.string().optional(),
    price: z.number().positive(),
    discount: z.number().min(0).max(100).default(0),
    category_id: z.string().uuid(),
    brand_id: z.string().uuid().optional(),
    stock: z.number().int().nonnegative().default(0),
    tax_rate: z.number().min(0).default(0),
    weight: z.number().positive().optional(),
    is_featured: z.boolean().default(false),
    status: z.enum(['active', 'inactive', 'draft']).default('draft'),
  }),
});
```

---

## 7. Error Handling

### Custom Error Classes

```typescript
class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public details?: any
  ) { super(message); }
}

// Usage
throw new AppError(404, 'Product not found');
throw new AppError(400, 'Validation error', validationErrors);
throw new AppError(409, 'SKU already exists');
```

### Global Error Handler

```
app.use((err, req, res, next) => {
  if (err instanceof AppError) { ... }
  if (err instanceof ZodError) { ... }
  if (err instanceof Prisma.PrismaClientKnownRequestError) { ... }
  // Fallback: 500 Internal Server Error
});
```

### HTTP Status Codes Used

| Code | Usage |
|---|---|
| 200 | Success |
| 201 | Created |
| 204 | No Content (delete) |
| 400 | Validation / Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden (wrong role) |
| 404 | Not Found |
| 409 | Conflict (duplicate) |
| 422 | Unprocessable Entity |
| 429 | Too Many Requests |
| 500 | Internal Server Error |

---

## 8. Security Checklist

- [ ] JWT stored in HTTP-only, Secure, SameSite=Strict cookies
- [ ] CSRF protection via `csurf` or double-submit cookie pattern
- [ ] All passwords hashed with bcrypt (cost factor 12)
- [ ] Input validation on every endpoint (Zod)
- [ ] SQL injection prevention via parameterized queries (Prisma handles this)
- [ ] XSS protection — never render raw user input; sanitize with `xss` package
- [ ] Helmet.js for security headers
- [ ] Rate limiting (express-rate-limit + rate-limit-redis)
- [ ] CORS restricted to known origins
- [ ] File upload validation (type, size, virus scan)
- [ ] API keys / secrets in env vars, never in code
- [ ] Audit logging for all admin/sensitive actions
- [ ] Request size limit (express json limit: 1mb)
- [ ] Disable `x-powered-by` header
- [ ] Proper error messages — never leak stack traces in production
- [ ] Payment webhook signature verification
- [ ] Environment-specific config (dev/staging/prod)

---

## 9. Caching Strategy (Redis)

| Cache Key | TTL | Invalidation |
|---|---|---|
| `product:{slug}` | 5 min | On product update/delete |
| `category:tree` | 30 min | On category CRUD |
| `brands:all` | 30 min | On brand CRUD |
| `banners:{type}` | 15 min | On banner CRUD |
| `cart:{userId}` | 60 min | On cart mutation |
| `session:{userId}` | 7 days | On logout |
| `dashboard:stats` | 10 min | Manual/periodic |

### Implementation Pattern

```typescript
async function getProduct(slug: string) {
  const cacheKey = `product:${slug}`;
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);

  const product = await prisma.product.findUnique({ where: { slug }, include: ... });
  if (!product) throw new AppError(404, 'Product not found');

  await redis.setEx(cacheKey, 300, JSON.stringify(product));
  return product;
}
```

---

## 10. File Upload Strategy

| Provider | Use Case | Storage |
|---|---|---|
| Local disk (multer) | Product images, banners, avatars | `public/YYYY/{filename}` — year-wise organized |

### Upload Flow

1. Client sends multipart/form-data
2. Multer middleware parses file, validates type/size
3. File saved to `public/{currentYear}/` directory (auto-created if missing)
4. Relative path (e.g., `2026/abc123.jpg`) stored in database
5. Express static middleware serves `public/` directory at root path
6. Frontend resolves full URL via `getImageUrl()` helper (prepends `NEXT_PUBLIC_API_URL` base)

### Directory Structure

```
backend/public/
├── 2026/
│   ├── abc123.jpg
│   ├── def456.png
│   └── ghi789.webp
├── 2025/
│   ├── xyz789.jpg
│   └── ...
└── ...
```

### Seed: Copying Images from HTML Template

The `prisma/seed.ts` file copies images from `html/images/{type}/` into `backend/public/{year}/`:

- `naturalSort()` — sorts files by leading numeric value (so `1.jpg` → `2.jpg`, not `1.jpg` → `10.jpg`)
- `copyImages(sourceDir, targetDir, prefix)` — copies each file and returns a `{ originalName → '2026/prefix-N.ext' }` map
- `img(map, 'file.jpg')` — looks up the mapped path, falls back to `2026/placeholder.jpg`

Files are assigned sequential names: `product-1.jpg`, `slider-1.jpg`, `banner-1.jpg`, `blog-1.jpg`, etc.

### How Image URL Resolution Works

- **DB stores**: `2026/product-1.jpg` (relative path, no `public/` prefix)
- **Frontend `getImageUrl()`**: Prepends `NEXT_PUBLIC_API_URL` with `/api/v1` stripped → `http://localhost:4000/2026/product-1.jpg`
- **Express static**: Serves `public/` directory at root → file found at `/2026/product-1.jpg`

### Upload Routes

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/v1/upload` | No | Upload multiple images (field: `images`, max 10 files) |
| POST | `/api/v1/products/:id/images` | Admin | Upload single product image (field: `image`) |

### Allowed MIME Types

```
image/jpeg, image/png, image/webp, image/avif
Max file size: 5MB per image (configurable via MAX_FILE_SIZE env)
```

---

## 11. Background Jobs (BullMQ)

| Queue | Job | Schedule | Description |
|---|---|---|---|
| email | send-welcome-email | Immediate | Post-registration |
| email | send-order-confirmation | Immediate | Order placed |
| email | send-shipping-update | Immediate | Status change |
| email | send-password-reset | Immediate | Forgot password |
| notification | abandoned-cart-reminder | Cron (every 30 min) | Cart > 2hrs |
| notification | back-in-stock-alert | On stock update | Notify waitlisted users |
| report | generate-daily-sales-report | Cron (11:55 PM daily) | Email to admin |
| cleanup | clean-expired-coupons | Cron (daily) | Deactivate expired |
| cleanup | clean-expired-refresh-tokens | Cron (daily) | Remove stale tokens |
| cleanup | clean-audit-logs | Cron (monthly) | Archive old logs |

---

## 12. Testing Strategy

| Layer | Tool | Scope |
|---|---|---|
| Unit | Vitest | Services, utils, helpers |
| Integration | Vitest + Supertest | Controllers with mocked DB |
| E2E | Vitest + Supertest | Full request → response cycle |
| Database | Vitest + Testcontainers | Prisma queries against real PG |

### Test Structure

```
__tests__/
├── unit/
│   ├── services/
│   │   ├── auth.service.test.ts
│   │   ├── product.service.test.ts
│   │   └── cart.service.test.ts
│   └── utils/
│       ├── slug.test.ts
│       └── pagination.test.ts
├── integration/
│   ├── auth.test.ts
│   ├── product.test.ts
│   └── order.test.ts
└── fixtures/
    ├── users.ts
    └── products.ts
```

### Coverage Targets

| Metric | Target |
|---|---|
| Lines | ≥ 85% |
| Branches | ≥ 80% |
| Functions | ≥ 90% |

---

## 13. Logging

```typescript
// Levels: error, warn, info, debug
import pino from 'pino';

const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  transport: process.env.NODE_ENV !== 'production'
    ? { target: 'pino-pretty' }
    : undefined
});

logger.info({ userId, action }, 'Order placed successfully');
logger.error({ err, orderId }, 'Failed to process payment');
```

### Log Output Targets

| Environment | Destination |
|---|---|
| Development | Console (pino-pretty) |
| Production | JSON → stdout (captured by Docker/CloudWatch) |

---

## 14. Environment Variables

```env
# App
NODE_ENV=development
PORT=4000
CORS_ORIGINS=http://localhost:3000

# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/ecommerce

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
JWT_ACCESS_TTL=15m
JWT_REFRESH_TTL=7d

# Cloud Storage
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_REGION=ap-south-1
AWS_S3_BUCKET=ecommerce-uploads

# Payment Gateway (Razorpay)
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=

# Email (SMTP)
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
EMAIL_FROM=noreply@example.com

# SMS (Twilio / MSG91)
SMS_API_KEY=
SMS_SENDER_ID=

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX=100

# Logging
LOG_LEVEL=info
```

---

## 15. Docker Setup

```dockerfile
# Dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
EXPOSE 4000
CMD ["node", "dist/server.js"]
```

```yaml
# docker-compose.yml
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: ecommerce
      POSTGRES_PASSWORD: secret
      POSTGRES_DB: ecommerce
    volumes:
      - pgdata:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  api:
    build: .
    depends_on:
      - postgres
      - redis
    environment:
      DATABASE_URL: postgresql://ecommerce:secret@postgres:5432/ecommerce
      REDIS_URL: redis://redis:6379
    ports:
      - "4000:4000"

volumes:
  pgdata:
```

---

## 16. Development Workflow

### XAMPP MySQL
```bash
# MySQL is at /opt/lampp/bin/mysql (XAMPP)
/opt/lampp/bin/mysql -u root -e "CREATE DATABASE IF NOT EXISTS ecommerce;"

# Full DB reset + seed
/opt/lampp/bin/mysql -u root -e "DROP DATABASE IF EXISTS ecommerce; CREATE DATABASE ecommerce;"
npx prisma db push
npx tsx prisma/seed.ts
```

### Standard Setup
```bash
npx prisma generate
npx prisma db push        # dev only — use migrate for staging/prod
npx tsx prisma/seed.ts

# Dev
npm run dev                # tsx watch

# Lint & Type Check
npm run lint
npm run typecheck

# Test
npm run test               # vitest
npm run test:coverage

# Build
npm run build

# Production
npm run start              # node dist/server.js
```

Seeded credentials:
- Admin: `admin@ecommerce.test` / `password123`
- Customer: `john@ecommerce.test` / `password123`

---

## 17. API Documentation (OpenAPI)

- All endpoints annotated with `@routes` decorators or inline Zod-to-OpenAPI using `@asteasolutions/zod-to-openid`
- Served at `/api/v1/docs` (Swagger UI) in non-production environments
- Export `openapi.json` for import into Postman / Insomnia

---

## 18. Implementation Order (Phasing)

| Phase | Modules | Duration (est.) |
|---|---|---|
| **P1 — Foundation** | Project setup, DB, Auth, User, RBAC, Error handling, Logging, Docker | 1 week |
| **P2 — Core Catalog** | Category, Brand, Product, Inventory, Search, File upload | 2 weeks |
| **P3 — Customer UX** | Cart, Wishlist, Checkout, Addresses | 1 week |
| **P4 — Orders & Payments** | Order, Payment gateway (COD + Razorpay), Invoice PDF | 1.5 weeks |
| **P5 — Post-Purchase** | Returns, Refunds, Order tracking, Notifications | 1 week |
| **P6 — Admin & Promotions** | Coupons, Offers, Banners, CMS, Customer management, Dashboard | 1.5 weeks |
| **P7 — Reports & Analytics** | Reports, Audit log, Blog, Q&A, Reviews moderation | 1 week |
| **P8 — Optimization & Hardening** | Caching, Rate limiting, Security audit, Performance tuning, E2E tests | 1 week |
| **P9 — Advanced (future)** | Multi-vendor, Elasticsearch, PWA, Gift cards, Loyalty, Multi-currency | Per module |

---

## 19. Git Branch Strategy

```
main          ← Production (protected)
├── staging   ← Pre-production
├── develop   ← Integration branch
│   ├── feat/auth
│   ├── feat/product-catalog
│   ├── feat/cart-checkout
│   ├── feat/orders-payments
│   └── fix/*  ← Bug fixes
```

### PR Guidelines

- Title: `feat(module): short description` or `fix(module): short description`
- Description: link to task, summary of changes, testing notes
- At least 1 reviewer approval before merge
- All checks must pass (lint + typecheck + test + build)

---

## 20. Conventions & Code Style

- **Naming**: `camelCase` for variables/functions, `PascalCase` for classes/types, `UPPER_SNAKE` for constants/enums
- **Files**: `kebab-case` for files (`product.service.ts`)
- **Imports**: `@/` alias for `src/` (configured via tsconfig paths)
- **Controllers**: Thin — handle req/res only; delegate all logic to services
- **Services**: Business logic, Prisma calls, Redis, external APIs
- **Repositories**: (optional) Data access abstraction if Prisma raw queries needed
- **Async/await**: Always use try/catch or let global handler catch
- **No `any`**: Strict TypeScript mode — use `unknown` + type guards when necessary
- **No `console.log`**: Use structured logger (`pino`)
- **No commented-out code**: Delete it
