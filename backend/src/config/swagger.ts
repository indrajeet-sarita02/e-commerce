import { OpenAPIV3_1 } from 'openapi-types';

export const swaggerDoc: OpenAPIV3_1.Document = {
  openapi: '3.1.0',
  info: {
    title: 'E-Commerce REST API',
    version: '1.0.0',
    description: `Multi-vendor e-commerce platform REST API built with Express.js, TypeScript, Prisma & MySQL.

## Authentication
Most endpoints require a JWT Bearer token. Obtain it via \`POST /api/v1/auth/login\`.
Include it in requests as: \`Authorization: Bearer <token>\`

## Response Format
All responses follow a standard envelope:

\`\`\`json
{
  "success": true,
  "message": "Success message",
  "data": {},
  "meta": { "page": 1, "limit": 20, "total": 100, "totalPages": 5 }
}
\`\`\`

## Error Format
\`\`\`json
{
  "success": false,
  "message": "Error message",
  "errors": [{ "field": "email", "message": "Invalid email" }]
}
\`\`\`
    `,
    contact: { email: 'dev@ecommerce.test' },
  },
  servers: [
    { url: '/api/v1', description: 'API v1' },
    { url: 'http://localhost:4000/api/v1', description: 'Local development' },
  ],
  tags: [
    { name: 'Auth', description: 'Authentication & profile management' },
    { name: 'Users', description: 'Customer profile, addresses, wishlist' },
    { name: 'Products', description: 'Product catalog & management' },
    { name: 'Categories', description: 'Category tree & management' },
    { name: 'Brands', description: 'Brand management' },
    { name: 'Inventory', description: 'Stock management & alerts' },
    { name: 'Cart', description: 'Shopping cart operations' },
    { name: 'Checkout', description: 'Order checkout process' },
    { name: 'Orders', description: 'Order management & tracking' },
    { name: 'Payments', description: 'Payment processing & webhooks' },
    { name: 'Coupons', description: 'Coupon & discount management' },
    { name: 'Offers', description: 'Active offers & promotions' },
    { name: 'Banners', description: 'Banner management' },
    { name: 'Reviews', description: 'Product reviews & ratings' },
    { name: 'Returns', description: 'Return & refund requests' },
    { name: 'CMS', description: 'Content management pages' },
    { name: 'Notifications', description: 'User notifications & broadcasts' },
    { name: 'Blog', description: 'Blog posts management' },
    { name: 'Shipping', description: 'Shipping methods & rates' },
    { name: 'Tax', description: 'Tax rates' },
    { name: 'Q&A', description: 'Product questions & answers' },
    { name: 'Search', description: 'Product search & suggestions' },
    { name: 'Reports', description: 'Sales & revenue reports' },
    { name: 'Dashboard', description: 'Admin KPI dashboard' },
    { name: 'Roles', description: 'Role-based access control management' },
    { name: 'Permissions', description: 'Permission definitions management' },
    { name: 'Audit Logs', description: 'Activity audit trail' },
    { name: 'Loyalty', description: 'Loyalty points' },
    { name: 'Gift Cards', description: 'Gift card management' },
    { name: 'Admin', description: 'Customer management' },
  ],
  paths: {
    // ─── AUTH ───────────────────────────────────────────────
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new customer account',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterInput' } } },
        },
        responses: {
          '201': { description: 'Registration successful', content: { 'application/json': { schema: { $ref: '#/components/schemas/SuccessResponse' } } } },
          '409': { description: 'Email already registered' },
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login with email and password',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginInput' } } },
        },
        responses: {
          '200': { description: 'Login successful, returns tokens', content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginResponse' } } } },
          '401': { description: 'Invalid credentials' },
        },
      },
    },
    '/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Refresh access token using refresh token',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/RefreshInput' } } },
        },
        responses: { '200': { description: 'Token refreshed' } },
      },
    },
    '/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Logout and invalidate refresh token',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Logout successful' } },
      },
    },
    '/auth/change-password': {
      post: {
        tags: ['Auth'],
        summary: 'Change password (requires old password)',
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/ChangePasswordInput' } } } },
        responses: { '200': { description: 'Password changed' } },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get current user profile',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Profile data' } },
      },
      patch: {
        tags: ['Auth'],
        summary: 'Update current user profile',
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateProfileInput' } } } },
        responses: { '200': { description: 'Profile updated' } },
      },
    },

    // ─── USERS ──────────────────────────────────────────────
    '/users/addresses': {
      get: {
        tags: ['Users'], summary: 'List user addresses', security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Addresses list' } },
      },
      post: {
        tags: ['Users'], summary: 'Add a new address', security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateAddressInput' } } } },
        responses: { '201': { description: 'Address created' } },
      },
    },
    '/users/addresses/{id}': {
      patch: {
        tags: ['Users'], summary: 'Update an address', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateAddressInput' } } } },
        responses: { '200': { description: 'Address updated' } },
      },
      delete: {
        tags: ['Users'], summary: 'Delete an address', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '204': { description: 'Address deleted' } },
      },
    },
    '/users/addresses/{id}/default': {
      patch: {
        tags: ['Users'], summary: 'Set address as default', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Default address updated' } },
      },
    },
    '/users/wishlist': {
      get: {
        tags: ['Users'], summary: 'List wishlist items', security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Wishlist items' } },
      },
      post: {
        tags: ['Users'], summary: 'Add to wishlist', security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/AddWishlistInput' } } } },
        responses: { '201': { description: 'Item added' } },
      },
    },
    '/users/wishlist/{productId}': {
      delete: {
        tags: ['Users'], summary: 'Remove from wishlist', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '204': { description: 'Item removed' } },
      },
    },
    '/users/orders': {
      get: {
        tags: ['Users'], summary: 'Get current user orders', security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        ],
        responses: { '200': { description: 'Orders list' } },
      },
    },
    '/users/orders/{id}': {
      get: {
        tags: ['Users'], summary: 'Get order detail', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Order detail' } },
      },
    },
    '/users/reviews': {
      get: {
        tags: ['Users'], summary: 'Get current user reviews', security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'User reviews' } },
      },
    },
    '/users/loyalty-points': {
      get: {
        tags: ['Users'], summary: 'Get loyalty points balance & history', security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Loyalty points data' } },
      },
    },
    '/users/gift-cards': {
      get: {
        tags: ['Users'], summary: 'Get user gift cards', security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Gift cards list' } },
      },
    },
    '/users/gift-cards/redeem': {
      post: {
        tags: ['Users'], summary: 'Redeem a gift card', security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/RedeemGiftCardInput' } } } },
        responses: { '200': { description: 'Gift card redeemed' } },
      },
    },

    // ─── PRODUCTS ──────────────────────────────────────────
    '/products': {
      get: {
        tags: ['Products'], summary: 'List products with pagination & filters',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
          { name: 'sort', in: 'query', schema: { type: 'string', default: 'created_at' } },
          { name: 'order', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'], default: 'desc' } },
          { name: 'category_id', in: 'query', schema: { type: 'string' } },
          { name: 'brand_id', in: 'query', schema: { type: 'string' } },
          { name: 'min_price', in: 'query', schema: { type: 'number' } },
          { name: 'max_price', in: 'query', schema: { type: 'number' } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'in_stock', in: 'query', schema: { type: 'string', enum: ['true', 'false'] } },
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['active', 'inactive', 'draft'] } },
        ],
        responses: { '200': { description: 'Paginated product list' } },
      },
      post: {
        tags: ['Products'], summary: 'Create a product', security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateProductInput' } } } },
        responses: { '201': { description: 'Product created' } },
      },
    },
    '/products/{slug}': {
      get: {
        tags: ['Products'], summary: 'Get product by slug',
        parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Product detail' }, '404': { description: 'Product not found' } },
      },
      put: {
        tags: ['Products'], summary: 'Update product', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateProductInput' } } } },
        responses: { '200': { description: 'Product updated' } },
      },
    },
    '/products/{slug}/related': {
      get: {
        tags: ['Products'], summary: 'Get related products',
        parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Related products' } },
      },
    },
    '/products/{id}': {
      delete: {
        tags: ['Products'], summary: 'Soft delete product', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '204': { description: 'Product deleted' } },
      },
    },
    '/products/{id}/status': {
      patch: {
        tags: ['Products'], summary: 'Toggle product status', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Status toggled' } },
      },
    },
    '/products/{id}/duplicate': {
      post: {
        tags: ['Products'], summary: 'Duplicate a product', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '201': { description: 'Product duplicated' } },
      },
    },
    '/products/{id}/images': {
      post: {
        tags: ['Products'], summary: 'Upload product image', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'multipart/form-data': { schema: { type: 'object', properties: { image: { type: 'string', format: 'binary' }, altText: { type: 'string' }, isPrimary: { type: 'string' } } } } } },
        responses: { '201': { description: 'Image uploaded' } },
      },
    },
    '/products/{id}/images/{imageId}': {
      delete: {
        tags: ['Products'], summary: 'Delete product image', security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
          { name: 'imageId', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: { '204': { description: 'Image deleted' } },
      },
    },
    '/products/{id}/images/order': {
      patch: {
        tags: ['Products'], summary: 'Reorder product images', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Images reordered' } },
      },
    },

    // ─── CATEGORIES ────────────────────────────────────────
    '/categories': {
      get: { tags: ['Categories'], summary: 'Get category tree', responses: { '200': { description: 'Category tree' } } },
      post: {
        tags: ['Categories'], summary: 'Create category', security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateCategoryInput' } } } },
        responses: { '201': { description: 'Category created' } },
      },
    },
    '/categories/{slug}': {
      get: {
        tags: ['Categories'], summary: 'Get category by slug',
        parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Category detail' } },
      },
    },
    '/categories/{id}': {
      put: {
        tags: ['Categories'], summary: 'Update category', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateCategoryInput' } } } },
        responses: { '200': { description: 'Category updated' } },
      },
      delete: {
        tags: ['Categories'], summary: 'Delete category (soft)', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '204': { description: 'Category deleted' } },
      },
    },
    '/categories/{id}/status': {
      patch: {
        tags: ['Categories'], summary: 'Toggle category status', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Status toggled' } },
      },
    },

    // ─── BRANDS ────────────────────────────────────────────
    '/brands': {
      get: { tags: ['Brands'], summary: 'List brands', responses: { '200': { description: 'Brands list' } } },
      post: {
        tags: ['Brands'], summary: 'Create brand', security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateBrandInput' } } } },
        responses: { '201': { description: 'Brand created' } },
      },
    },
    '/brands/{slug}': {
      get: {
        tags: ['Brands'], summary: 'Get brand by slug',
        parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Brand detail' } },
      },
    },
    '/brands/{id}': {
      put: {
        tags: ['Brands'], summary: 'Update brand', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateBrandInput' } } } },
        responses: { '200': { description: 'Brand updated' } },
      },
      delete: {
        tags: ['Brands'], summary: 'Delete brand', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '204': { description: 'Brand deleted' } },
      },
    },

    // ─── INVENTORY ─────────────────────────────────────────
    '/inventory': {
      get: { tags: ['Inventory'], summary: 'List all inventory', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Inventory list' } } },
    },
    '/inventory/low-stock': {
      get: { tags: ['Inventory'], summary: 'Low stock alerts', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Low stock items' } } },
    },
    '/inventory/{productId}': {
      get: {
        tags: ['Inventory'], summary: 'Get product inventory', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Inventory detail' } },
      },
      patch: {
        tags: ['Inventory'], summary: 'Adjust stock', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/AdjustStockInput' } } } },
        responses: { '200': { description: 'Stock adjusted' } },
      },
    },
    '/inventory/{productId}/history': {
      get: {
        tags: ['Inventory'], summary: 'Stock movement history', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Stock history' } },
      },
    },

    // ─── CART ──────────────────────────────────────────────
    '/cart': {
      get: { tags: ['Cart'], summary: 'Get cart items', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Cart items' } } },
      delete: { tags: ['Cart'], summary: 'Clear cart', security: [{ bearerAuth: [] }], responses: { '204': { description: 'Cart cleared' } } },
    },
    '/cart/items': {
      post: {
        tags: ['Cart'], summary: 'Add item to cart', security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/AddCartItemInput' } } } },
        responses: { '201': { description: 'Item added' } },
      },
    },
    '/cart/items/{id}': {
      patch: {
        tags: ['Cart'], summary: 'Update cart item quantity', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateCartItemInput' } } } },
        responses: { '200': { description: 'Quantity updated' } },
      },
      delete: {
        tags: ['Cart'], summary: 'Remove item from cart', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '204': { description: 'Item removed' } },
      },
    },
    '/cart/items/{id}/save-for-later': {
      post: { tags: ['Cart'], summary: 'Move item to saved for later', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'Item saved for later' } } },
    },
    '/cart/saved': {
      get: { tags: ['Cart'], summary: 'Get saved for later items', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Saved items' } } },
    },
    '/cart/saved/{id}/move-to-cart': {
      post: { tags: ['Cart'], summary: 'Move item back to cart', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'Item moved to cart' } } },
    },
    '/cart/apply-coupon': {
      post: {
        tags: ['Cart'], summary: 'Apply coupon to cart', security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/ApplyCouponInput' } } } },
        responses: { '200': { description: 'Coupon applied' } },
      },
    },

    // ─── CHECKOUT ──────────────────────────────────────────
    '/checkout/summary': {
      get: { tags: ['Checkout'], summary: 'Review order summary', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Order summary' } } },
    },
    '/checkout/place-order': {
      post: {
        tags: ['Checkout'], summary: 'Place order', security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/PlaceOrderInput' } } } },
        responses: { '201': { description: 'Order placed' } },
      },
    },

    // ─── ORDERS ────────────────────────────────────────────
    '/orders': {
      get: {
        tags: ['Orders'], summary: 'List all orders (admin)', security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
          { name: 'status', in: 'query', schema: { type: 'string' } },
        ],
        responses: { '200': { description: 'Orders list' } },
      },
    },
    '/orders/{id}': {
      get: {
        tags: ['Orders'], summary: 'Get order detail', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Order detail' } },
      },
    },
    '/orders/{id}/status': {
      patch: {
        tags: ['Orders'], summary: 'Update order status', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateOrderStatusInput' } } } },
        responses: { '200': { description: 'Status updated' } },
      },
    },
    '/orders/{id}/cancel': {
      post: {
        tags: ['Orders'], summary: 'Cancel order', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { content: { 'application/json': { schema: { $ref: '#/components/schemas/CancelOrderInput' } } } },
        responses: { '200': { description: 'Order cancelled' } },
      },
    },
    '/orders/{id}/timeline': {
      get: {
        tags: ['Orders'], summary: 'Get order status timeline', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Status timeline' } },
      },
    },
    '/orders/{id}/assign-tracking': {
      post: {
        tags: ['Orders'], summary: 'Assign tracking number', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/AssignTrackingInput' } } } },
        responses: { '200': { description: 'Tracking assigned' } },
      },
    },

    // ─── PAYMENTS ──────────────────────────────────────────
    '/payments/create-order': {
      post: {
        tags: ['Payments'], summary: 'Create payment order', security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreatePaymentInput' } } } },
        responses: { '201': { description: 'Payment order created' } },
      },
    },
    '/payments/verify': {
      post: {
        tags: ['Payments'], summary: 'Verify payment', security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/VerifyPaymentInput' } } } },
        responses: { '200': { description: 'Payment verified' } },
      },
    },
    '/payments/webhook': {
      post: {
        tags: ['Payments'], summary: 'Payment gateway webhook',
        responses: { '200': { description: 'Webhook received' } },
      },
    },
    '/payments/{id}/refund': {
      post: {
        tags: ['Payments'], summary: 'Process refund', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { content: { 'application/json': { schema: { $ref: '#/components/schemas/RefundInput' } } } },
        responses: { '200': { description: 'Refund processed' } },
      },
    },

    // ─── COUPONS ───────────────────────────────────────────
    '/coupons': {
      get: { tags: ['Coupons'], summary: 'List coupons (admin)', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Coupons list' } } },
      post: {
        tags: ['Coupons'], summary: 'Create coupon', security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateCouponInput' } } } },
        responses: { '201': { description: 'Coupon created' } },
      },
    },
    '/coupons/{id}': {
      get: {
        tags: ['Coupons'], summary: 'Get coupon detail', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Coupon detail' } },
      },
      put: {
        tags: ['Coupons'], summary: 'Update coupon', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateCouponInput' } } } },
        responses: { '200': { description: 'Coupon updated' } },
      },
      delete: {
        tags: ['Coupons'], summary: 'Delete coupon', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '204': { description: 'Coupon deleted' } },
      },
    },
    '/coupons/validate': {
      post: {
        tags: ['Coupons'], summary: 'Validate coupon code',
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidateCouponInput' } } } },
        responses: { '200': { description: 'Coupon is valid' } },
      },
    },

    // ─── OFFERS ────────────────────────────────────────────
    '/offers': {
      get: { tags: ['Offers'], summary: 'Get active offers', responses: { '200': { description: 'Active offers' } } },
    },

    // ─── BANNERS ───────────────────────────────────────────
    '/banners': {
      get: {
        tags: ['Banners'], summary: 'Get active banners',
        parameters: [{ name: 'type', in: 'query', schema: { type: 'string', enum: ['homepage', 'category', 'offer', 'popup'] } }],
        responses: { '200': { description: 'Active banners' } },
      },
      post: {
        tags: ['Banners'], summary: 'Create banner', security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateBannerInput' } } } },
        responses: { '201': { description: 'Banner created' } },
      },
    },
    '/banners/{id}': {
      put: {
        tags: ['Banners'], summary: 'Update banner', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateBannerInput' } } } },
        responses: { '200': { description: 'Banner updated' } },
      },
      delete: {
        tags: ['Banners'], summary: 'Delete banner', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '204': { description: 'Banner deleted' } },
      },
    },
    '/banners/{id}/status': {
      patch: {
        tags: ['Banners'], summary: 'Toggle banner status', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Status toggled' } },
      },
    },

    // ─── REVIEWS ───────────────────────────────────────────
    '/products/{productId}/reviews': {
      get: {
        tags: ['Reviews'], summary: 'Get product reviews',
        parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Reviews list' } },
      },
      post: {
        tags: ['Reviews'], summary: 'Create review', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateReviewInput' } } } },
        responses: { '201': { description: 'Review created' } },
      },
    },
    '/reviews/{id}': {
      patch: {
        tags: ['Reviews'], summary: 'Approve/reject review', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/ModerateReviewInput' } } } },
        responses: { '200': { description: 'Review moderated' } },
      },
      delete: {
        tags: ['Reviews'], summary: 'Delete review', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '204': { description: 'Review deleted' } },
      },
    },

    // ─── RETURNS ───────────────────────────────────────────
    '/returns': {
      post: {
        tags: ['Returns'], summary: 'Request a return', security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateReturnInput' } } } },
        responses: { '201': { description: 'Return requested' } },
      },
      get: {
        tags: ['Returns'], summary: 'List returns (admin)', security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Returns list' } },
      },
    },
    '/returns/{id}': {
      get: {
        tags: ['Returns'], summary: 'Get return detail', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Return detail' } },
      },
    },
    '/returns/{id}/approve': {
      patch: { tags: ['Returns'], summary: 'Approve return', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'Return approved' } } },
    },
    '/returns/{id}/pickup': {
      patch: { tags: ['Returns'], summary: 'Mark picked up', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'Pickup marked' } } },
    },
    '/returns/{id}/refund': {
      patch: { tags: ['Returns'], summary: 'Process refund', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], requestBody: { content: { 'application/json': { schema: { $ref: '#/components/schemas/ProcessReturnRefundInput' } } } }, responses: { '200': { description: 'Refund processed' } } },
    },
    '/returns/{id}/reject': {
      patch: { tags: ['Returns'], summary: 'Reject return', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], requestBody: { content: { 'application/json': { schema: { $ref: '#/components/schemas/RejectReturnInput' } } } }, responses: { '200': { description: 'Return rejected' } } },
    },

    // ─── CMS ───────────────────────────────────────────────
    '/cms/{slug}': {
      get: {
        tags: ['CMS'], summary: 'Get public CMS page by slug',
        parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'CMS page' } },
      },
    },
    '/cms': {
      get: { tags: ['CMS'], summary: 'List CMS pages (admin)', security: [{ bearerAuth: [] }], responses: { '200': { description: 'CMS pages list' } } },
      post: {
        tags: ['CMS'], summary: 'Create CMS page', security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateCmsPageInput' } } } },
        responses: { '201': { description: 'CMS page created' } },
      },
    },
    '/cms/{id}': {
      put: {
        tags: ['CMS'], summary: 'Update CMS page', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateCmsPageInput' } } } },
        responses: { '200': { description: 'CMS page updated' } },
      },
      delete: {
        tags: ['CMS'], summary: 'Delete CMS page', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '204': { description: 'CMS page deleted' } },
      },
    },

    // ─── NOTIFICATIONS ─────────────────────────────────────
    '/notifications': {
      get: { tags: ['Notifications'], summary: 'List user notifications', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Notifications list' } } },
    },
    '/notifications/{id}/read': {
      patch: { tags: ['Notifications'], summary: 'Mark notification as read', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'Marked as read' } } },
    },
    '/notifications/read-all': {
      patch: { tags: ['Notifications'], summary: 'Mark all notifications as read', security: [{ bearerAuth: [] }], responses: { '200': { description: 'All marked as read' } } },
    },
    '/notifications/send': {
      post: {
        tags: ['Notifications'], summary: 'Send broadcast notification', security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/SendNotificationInput' } } } },
        responses: { '200': { description: 'Broadcast sent' } },
      },
    },
    '/notifications/settings': {
      get: { tags: ['Notifications'], summary: 'Get notification settings', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Settings' } } },
    },

    // ─── BLOG ──────────────────────────────────────────────
    '/blog': {
      get: {
        tags: ['Blog'], summary: 'Get published blog posts',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        ],
        responses: { '200': { description: 'Blog posts' } },
      },
      post: {
        tags: ['Blog'], summary: 'Create blog post', security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateBlogPostInput' } } } },
        responses: { '201': { description: 'Blog post created' } },
      },
    },
    '/blog/{slug}': {
      get: {
        tags: ['Blog'], summary: 'Get blog post by slug',
        parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Blog post detail' } },
      },
    },
    '/blog/{id}': {
      put: {
        tags: ['Blog'], summary: 'Update blog post', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateBlogPostInput' } } } },
        responses: { '200': { description: 'Blog post updated' } },
      },
      delete: {
        tags: ['Blog'], summary: 'Delete blog post', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '204': { description: 'Blog post deleted' } },
      },
    },
    '/blog/{id}/status': {
      patch: {
        tags: ['Blog'], summary: 'Change blog post status', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/ChangeBlogStatusInput' } } } },
        responses: { '200': { description: 'Status updated' } },
      },
    },

    // ─── SHIPPING ──────────────────────────────────────────
    '/shipping/methods': {
      get: { tags: ['Shipping'], summary: 'Get available shipping methods', responses: { '200': { description: 'Shipping methods' } } },
    },
    '/shipping/calculate': {
      post: {
        tags: ['Shipping'], summary: 'Estimate shipping charges',
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CalculateShippingInput' } } } },
        responses: { '200': { description: 'Shipping estimate' } },
      },
    },

    // ─── TAX ───────────────────────────────────────────────
    '/tax-rates': {
      get: { tags: ['Tax'], summary: 'Get applicable tax rates', responses: { '200': { description: 'Tax rates' } } },
    },

    // ─── Q&A ───────────────────────────────────────────────
    '/products/{productId}/qa': {
      get: {
        tags: ['Q&A'], summary: 'Get product Q&A',
        parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Q&A list' } },
      },
      post: {
        tags: ['Q&A'], summary: 'Ask a question', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/AskQuestionInput' } } } },
        responses: { '201': { description: 'Question submitted' } },
      },
    },
    '/qa/{id}/answer': {
      patch: {
        tags: ['Q&A'], summary: 'Answer a question', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/AnswerQuestionInput' } } } },
        responses: { '200': { description: 'Question answered' } },
      },
    },
    '/qa/{id}/status': {
      patch: {
        tags: ['Q&A'], summary: 'Moderate Q&A status', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/ModerateQaInput' } } } },
        responses: { '200': { description: 'Status updated' } },
      },
    },
    '/qa/{id}': {
      delete: {
        tags: ['Q&A'], summary: 'Delete Q&A', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '204': { description: 'Q&A deleted' } },
      },
    },

    // ─── SEARCH ────────────────────────────────────────────
    '/search': {
      get: {
        tags: ['Search'], summary: 'Full-text product search',
        parameters: [
          { name: 'q', in: 'query', required: true, schema: { type: 'string' } },
          { name: 'category_id', in: 'query', schema: { type: 'string' } },
          { name: 'brand_id', in: 'query', schema: { type: 'string' } },
          { name: 'min_price', in: 'query', schema: { type: 'number' } },
          { name: 'max_price', in: 'query', schema: { type: 'number' } },
          { name: 'in_stock', in: 'query', schema: { type: 'string', enum: ['true', 'false'] } },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        ],
        responses: { '200': { description: 'Search results' } },
      },
    },
    '/search/suggestions': {
      get: {
        tags: ['Search'], summary: 'Auto-suggest search terms',
        parameters: [{ name: 'q', in: 'query', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Suggestions' } },
      },
    },

    // ─── REPORTS ───────────────────────────────────────────
    '/reports/sales': {
      get: {
        tags: ['Reports'], summary: 'Sales summary', security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'startDate', in: 'query', schema: { type: 'string', format: 'date' } },
          { name: 'endDate', in: 'query', schema: { type: 'string', format: 'date' } },
        ],
        responses: { '200': { description: 'Sales data' } },
      },
    },
    '/reports/revenue': {
      get: {
        tags: ['Reports'], summary: 'Revenue breakdown', security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'startDate', in: 'query', schema: { type: 'string', format: 'date' } },
          { name: 'endDate', in: 'query', schema: { type: 'string', format: 'date' } },
        ],
        responses: { '200': { description: 'Revenue data' } },
      },
    },
    '/reports/top-products': {
      get: {
        tags: ['Reports'], summary: 'Best selling products', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } }],
        responses: { '200': { description: 'Top products' } },
      },
    },

    // ─── DASHBOARD ─────────────────────────────────────────
    '/dashboard/stats': {
      get: { tags: ['Dashboard'], summary: 'KPI summary', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Dashboard stats' } } },
    },
    '/dashboard/recent-orders': {
      get: { tags: ['Dashboard'], summary: 'Latest 10 orders', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Recent orders' } } },
    },
    '/dashboard/revenue-chart': {
      get: {
        tags: ['Dashboard'], summary: 'Revenue over time', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'days', in: 'query', schema: { type: 'integer', default: 30 } }],
        responses: { '200': { description: 'Revenue chart data' } },
      },
    },
    '/dashboard/low-stock': {
      get: { tags: ['Dashboard'], summary: 'Low stock alerts', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Low stock items' } } },
    },

    // ─── AUDIT LOGS ────────────────────────────────────────
    '/audit-logs': {
      get: {
        tags: ['Audit Logs'], summary: 'List audit logs', security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 50 } },
        ],
        responses: { '200': { description: 'Audit logs' } },
      },
    },
    '/audit-logs/{entityType}/{entityId}': {
      get: {
        tags: ['Audit Logs'], summary: 'Get entity audit history', security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'entityType', in: 'path', required: true, schema: { type: 'string' } },
          { name: 'entityId', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: { '200': { description: 'Entity audit history' } },
      },
    },

    // ─── ROLES ─────────────────────────────────────────────
    '/roles': {
      get: {
        tags: ['Roles'], summary: 'List all roles', security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Roles list' } },
      },
      post: {
        tags: ['Roles'], summary: 'Create a role', security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateRoleInput' } } } },
        responses: { '201': { description: 'Role created' } },
      },
    },
    '/roles/{id}': {
      get: {
        tags: ['Roles'], summary: 'Get role detail', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Role detail' } },
      },
      put: {
        tags: ['Roles'], summary: 'Update role', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateRoleInput' } } } },
        responses: { '200': { description: 'Role updated' } },
      },
      delete: {
        tags: ['Roles'], summary: 'Delete role', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '204': { description: 'Role deleted' } },
      },
    },
    '/roles/{id}/permissions': {
      get: {
        tags: ['Roles'], summary: 'Get role permissions', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Role permissions' } },
      },
      post: {
        tags: ['Roles'], summary: 'Assign permissions to role', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/AssignPermissionInput' } } } },
        responses: { '200': { description: 'Permissions assigned' } },
      },
    },
    '/roles/assign': {
      post: {
        tags: ['Roles'], summary: 'Assign role to user', security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/AssignRoleInput' } } } },
        responses: { '200': { description: 'Role assigned' } },
      },
    },
    '/roles/user/{userId}': {
      get: {
        tags: ['Roles'], summary: 'Get user roles', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'userId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'User roles' } },
      },
    },
    '/roles/{userId}/roles/{roleId}': {
      delete: {
        tags: ['Roles'], summary: 'Remove role from user', security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'userId', in: 'path', required: true, schema: { type: 'string' } },
          { name: 'roleId', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: { '204': { description: 'Role removed' } },
      },
    },

    // ─── PERMISSIONS ────────────────────────────────────────
    '/permissions': {
      get: {
        tags: ['Permissions'], summary: 'List all permissions', security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Permissions list' } },
      },
      post: {
        tags: ['Permissions'], summary: 'Create a permission', security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreatePermissionInput' } } } },
        responses: { '201': { description: 'Permission created' } },
      },
    },
    '/permissions/grouped': {
      get: {
        tags: ['Permissions'], summary: 'List permissions grouped by module', security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Grouped permissions' } },
      },
    },
    '/permissions/{id}': {
      get: {
        tags: ['Permissions'], summary: 'Get permission detail', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Permission detail' } },
      },
      put: {
        tags: ['Permissions'], summary: 'Update permission', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdatePermissionInput' } } } },
        responses: { '200': { description: 'Permission updated' } },
      },
      delete: {
        tags: ['Permissions'], summary: 'Delete permission', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '204': { description: 'Permission deleted' } },
      },
    },

    // ─── LOYALTY ───────────────────────────────────────────
    '/loyalty/balance': {
      get: { tags: ['Loyalty'], summary: 'Get points balance', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Points balance' } } },
    },
    '/loyalty/history': {
      get: { tags: ['Loyalty'], summary: 'Get points history', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Points history' } } },
    },

    // ─── GIFT CARDS ────────────────────────────────────────
    '/gift-cards': {
      post: {
        tags: ['Gift Cards'], summary: 'Purchase a gift card', security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateGiftCardInput' } } } },
        responses: { '201': { description: 'Gift card created' } },
      },
    },
    '/gift-cards/redeem': {
      post: {
        tags: ['Gift Cards'], summary: 'Redeem a gift card', security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/RedeemGiftCardInput' } } } },
        responses: { '200': { description: 'Gift card redeemed' } },
      },
    },
    '/gift-cards/{code}': {
      get: {
        tags: ['Gift Cards'], summary: 'Check gift card balance', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'code', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Gift card info' } },
      },
    },

    // ─── ADMIN ─────────────────────────────────────────────
    '/admin/customers': {
      get: {
        tags: ['Admin'], summary: 'List customers', security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        ],
        responses: { '200': { description: 'Customers list' } },
      },
    },
    '/admin/customers/{id}': {
      get: {
        tags: ['Admin'], summary: 'Get customer detail', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Customer detail' } },
      },
      patch: {
        tags: ['Admin'], summary: 'Update customer', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Customer updated' } },
      },
    },
    '/admin/customers/{id}/status': {
      patch: {
        tags: ['Admin'], summary: 'Enable/disable customer', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Status updated' } },
      },
    },
    '/admin/customers/{id}/orders': {
      get: {
        tags: ['Admin'], summary: 'Get customer orders', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Customer orders' } },
      },
    },
    '/admin/customers/{id}/addresses': {
      get: {
        tags: ['Admin'], summary: 'Get customer addresses', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Customer addresses' } },
      },
    },

    // ─── HEALTH ────────────────────────────────────────────
    '/health': {
      get: {
        tags: ['Health'], summary: 'Health check endpoint',
        responses: { '200': { description: 'API is healthy' } },
      },
    },
  },

  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Enter your JWT access token obtained from POST /auth/login',
      },
    },
    schemas: {
      // ─── Response Envelope ───────────────────────────────
      SuccessResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string' },
          data: { type: 'object' },
          meta: {
            type: 'object',
            properties: {
              page: { type: 'integer' }, limit: { type: 'integer' },
              total: { type: 'integer' }, totalPages: { type: 'integer' },
            },
          },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string' },
          errors: {
            type: 'array',
            items: { type: 'object', properties: { field: { type: 'string' }, message: { type: 'string' } } },
          },
        },
      },

      // ─── Auth ────────────────────────────────────────────
      RegisterInput: {
        type: 'object', required: ['name', 'email', 'password'],
        properties: {
          name: { type: 'string', minLength: 2, maxLength: 255, example: 'John Doe' },
          email: { type: 'string', format: 'email', example: 'john@example.com' },
          phone: { type: 'string', example: '+1234567890' },
          password: { type: 'string', minLength: 6, example: 'password123' },
        },
      },
      LoginInput: {
        type: 'object', required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string' },
        },
      },
      RefreshInput: {
        type: 'object', required: ['refreshToken'],
        properties: { refreshToken: { type: 'string' } },
      },
      ChangePasswordInput: {
        type: 'object', required: ['oldPassword', 'newPassword'],
        properties: {
          oldPassword: { type: 'string' },
          newPassword: { type: 'string', minLength: 6 },
        },
      },
      UpdateProfileInput: {
        type: 'object',
        properties: {
          name: { type: 'string', minLength: 2, maxLength: 255 },
          phone: { type: 'string', maxLength: 20 },
          avatar: { type: 'string' },
        },
      },
      LoginResponse: {
        type: 'object',
        properties: {
          accessToken: { type: 'string' },
          refreshToken: { type: 'string' },
          user: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              email: { type: 'string', format: 'email' },
              role: { type: 'string', enum: ['super_admin', 'admin', 'customer', 'delivery'] },
            },
          },
        },
      },

      // ─── Addresses ───────────────────────────────────────
      CreateAddressInput: {
        type: 'object', required: ['fullName', 'phone', 'line1', 'city', 'state', 'pincode'],
        properties: {
          label: { type: 'string', enum: ['Home', 'Work', 'Other'], example: 'Home' },
          fullName: { type: 'string', example: 'John Doe' },
          phone: { type: 'string' },
          line1: { type: 'string' },
          line2: { type: 'string' },
          city: { type: 'string' },
          state: { type: 'string' },
          pincode: { type: 'string' },
          country: { type: 'string', default: 'India' },
          isDefault: { type: 'boolean', default: false },
        },
      },
      UpdateAddressInput: { type: 'object', properties: { label: { type: 'string' }, fullName: { type: 'string' }, phone: { type: 'string' }, line1: { type: 'string' }, line2: { type: 'string' }, city: { type: 'string' }, state: { type: 'string' }, pincode: { type: 'string' }, country: { type: 'string' }, isDefault: { type: 'boolean' } } },
      AddWishlistInput: { type: 'object', required: ['productId'], properties: { productId: { type: 'string' }, variantId: { type: 'string' } } },
      RedeemGiftCardInput: { type: 'object', required: ['code'], properties: { code: { type: 'string' } } },

      // ─── Products ────────────────────────────────────────
      CreateProductInput: {
        type: 'object', required: ['name', 'sku', 'categoryId', 'price'],
        properties: {
          name: { type: 'string', example: 'New Product' },
          sku: { type: 'string', example: 'PROD-001' },
          description: { type: 'string' },
          shortDesc: { type: 'string' },
          categoryId: { type: 'string' },
          brandId: { type: 'string' },
          price: { type: 'number', example: 99.99 },
          discount: { type: 'number', default: 0 },
          taxRate: { type: 'number', default: 0 },
          weight: { type: 'number' },
          isFeatured: { type: 'boolean', default: false },
          status: { type: 'string', enum: ['active', 'inactive', 'draft'], default: 'draft' },
        },
      },
      UpdateProductInput: { type: 'object', properties: { name: { type: 'string' }, sku: { type: 'string' }, description: { type: 'string' }, shortDesc: { type: 'string' }, categoryId: { type: 'string' }, brandId: { type: 'string' }, price: { type: 'number' }, discount: { type: 'number' }, taxRate: { type: 'number' }, weight: { type: 'number' }, isFeatured: { type: 'boolean' }, status: { type: 'string', enum: ['active', 'inactive', 'draft'] } } },

      // ─── Categories ──────────────────────────────────────
      CreateCategoryInput: {
        type: 'object', required: ['name'],
        properties: {
          name: { type: 'string', example: 'Electronics' },
          parentId: { type: 'string', description: 'Parent category ID for subcategories' },
          description: { type: 'string' },
          image: { type: 'string' },
          metaTitle: { type: 'string' },
          metaDesc: { type: 'string' },
          sortOrder: { type: 'integer', default: 0 },
          status: { type: 'boolean', default: true },
        },
      },
      UpdateCategoryInput: { type: 'object', properties: { name: { type: 'string' }, parentId: { type: 'string' }, description: { type: 'string' }, image: { type: 'string' }, metaTitle: { type: 'string' }, metaDesc: { type: 'string' }, sortOrder: { type: 'integer' }, status: { type: 'boolean' } } },

      // ─── Brands ──────────────────────────────────────────
      CreateBrandInput: { type: 'object', required: ['name'], properties: { name: { type: 'string' }, logo: { type: 'string' }, description: { type: 'string' }, status: { type: 'boolean', default: true } } },
      UpdateBrandInput: { type: 'object', properties: { name: { type: 'string' }, logo: { type: 'string' }, description: { type: 'string' }, status: { type: 'boolean' } } },

      // ─── Inventory ───────────────────────────────────────
      AdjustStockInput: { type: 'object', required: ['stock'], properties: { stock: { type: 'integer', example: 100 }, lowStockThreshold: { type: 'integer', example: 5 } } },

      // ─── Cart ────────────────────────────────────────────
      AddCartItemInput: { type: 'object', required: ['productId'], properties: { productId: { type: 'string' }, variantId: { type: 'string' }, quantity: { type: 'integer', default: 1 } } },
      UpdateCartItemInput: { type: 'object', required: ['quantity'], properties: { quantity: { type: 'integer' } } },
      ApplyCouponInput: { type: 'object', required: ['code'], properties: { code: { type: 'string' } } },

      // ─── Checkout ────────────────────────────────────────
      PlaceOrderInput: {
        type: 'object', required: ['shippingAddressId', 'billingAddressId', 'paymentMethod'],
        properties: {
          shippingAddressId: { type: 'string' },
          billingAddressId: { type: 'string' },
          paymentMethod: { type: 'string', enum: ['cod', 'card', 'upi', 'wallet', 'net_banking'] },
          couponCode: { type: 'string' },
          deliveryNotes: { type: 'string' },
        },
      },

      // ─── Orders ──────────────────────────────────────────
      UpdateOrderStatusInput: {
        type: 'object', required: ['status'],
        properties: {
          status: { type: 'string', enum: ['pending', 'confirmed', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'returned', 'refunded'] },
          note: { type: 'string' },
        },
      },
      CancelOrderInput: { type: 'object', properties: { reason: { type: 'string' } } },
      AssignTrackingInput: { type: 'object', required: ['trackingNumber'], properties: { trackingNumber: { type: 'string' }, shippingMethod: { type: 'string' } } },

      // ─── Payments ────────────────────────────────────────
      CreatePaymentInput: { type: 'object', required: ['orderId'], properties: { orderId: { type: 'string' }, gateway: { type: 'string', default: 'razorpay' } } },
      VerifyPaymentInput: { type: 'object', required: ['gatewayPaymentId', 'gatewayOrderId', 'signature', 'orderId'], properties: { gatewayPaymentId: { type: 'string' }, gatewayOrderId: { type: 'string' }, signature: { type: 'string' }, orderId: { type: 'string' } } },
      RefundInput: { type: 'object', properties: { amount: { type: 'number' }, reason: { type: 'string' } } },

      // ─── Coupons ─────────────────────────────────────────
      CreateCouponInput: {
        type: 'object', required: ['code', 'type', 'value', 'startsAt', 'expiresAt'],
        properties: {
          code: { type: 'string', example: 'WELCOME10' },
          description: { type: 'string' },
          type: { type: 'string', enum: ['percentage', 'fixed'] },
          value: { type: 'number', example: 10 },
          minPurchase: { type: 'number', default: 0 },
          maxDiscount: { type: 'number' },
          usageLimit: { type: 'integer' },
          perUserLimit: { type: 'integer', default: 1 },
          appliesTo: { type: 'string', enum: ['all', 'category', 'product', 'brand'], default: 'all' },
          startsAt: { type: 'string', format: 'date-time' },
          expiresAt: { type: 'string', format: 'date-time' },
          status: { type: 'boolean', default: true },
        },
      },
      UpdateCouponInput: { type: 'object', properties: { code: { type: 'string' }, description: { type: 'string' }, type: { type: 'string', enum: ['percentage', 'fixed'] }, value: { type: 'number' }, minPurchase: { type: 'number' }, maxDiscount: { type: 'number' }, usageLimit: { type: 'integer' }, perUserLimit: { type: 'integer' }, appliesTo: { type: 'string', enum: ['all', 'category', 'product', 'brand'] }, startsAt: { type: 'string', format: 'date-time' }, expiresAt: { type: 'string', format: 'date-time' }, status: { type: 'boolean' } } },
      ValidateCouponInput: { type: 'object', required: ['code'], properties: { code: { type: 'string' }, cartTotal: { type: 'number' } } },

      // ─── Banners ─────────────────────────────────────────
      CreateBannerInput: {
        type: 'object', required: ['imageUrl', 'type', 'startsAt', 'expiresAt'],
        properties: {
          title: { type: 'string' }, subtitle: { type: 'string' }, imageUrl: { type: 'string' },
          linkUrl: { type: 'string' }, type: { type: 'string', enum: ['homepage', 'category', 'offer', 'popup'] },
          sortOrder: { type: 'integer' }, startsAt: { type: 'string', format: 'date-time' },
          expiresAt: { type: 'string', format: 'date-time' }, status: { type: 'boolean', default: true },
        },
      },
      UpdateBannerInput: { type: 'object', properties: { title: { type: 'string' }, subtitle: { type: 'string' }, imageUrl: { type: 'string' }, linkUrl: { type: 'string' }, type: { type: 'string', enum: ['homepage', 'category', 'offer', 'popup'] }, sortOrder: { type: 'integer' }, startsAt: { type: 'string', format: 'date-time' }, expiresAt: { type: 'string', format: 'date-time' }, status: { type: 'boolean' } } },

      // ─── Reviews ─────────────────────────────────────────
      CreateReviewInput: { type: 'object', required: ['rating'], properties: { rating: { type: 'integer', minimum: 1, maximum: 5 }, title: { type: 'string' }, comment: { type: 'string' }, images: { type: 'string' } } },
      ModerateReviewInput: { type: 'object', required: ['isApproved'], properties: { isApproved: { type: 'boolean' } } },

      // ─── Returns ─────────────────────────────────────────
      CreateReturnInput: { type: 'object', required: ['orderId', 'orderItemId', 'reason'], properties: { orderId: { type: 'string' }, orderItemId: { type: 'string' }, reason: { type: 'string', minLength: 10 } } },
      ProcessReturnRefundInput: { type: 'object', properties: { refundAmount: { type: 'number' } } },
      RejectReturnInput: { type: 'object', properties: { adminNote: { type: 'string' } } },

      // ─── CMS ─────────────────────────────────────────────
      CreateCmsPageInput: { type: 'object', required: ['slug', 'title'], properties: { slug: { type: 'string' }, title: { type: 'string' }, content: { type: 'string' }, metaTitle: { type: 'string' }, metaDesc: { type: 'string' }, status: { type: 'boolean', default: true } } },
      UpdateCmsPageInput: { type: 'object', properties: { title: { type: 'string' }, content: { type: 'string' }, metaTitle: { type: 'string' }, metaDesc: { type: 'string' }, status: { type: 'boolean' } } },

      // ─── Blog ────────────────────────────────────────────
      CreateBlogPostInput: { type: 'object', required: ['title'], properties: { title: { type: 'string' }, content: { type: 'string' }, excerpt: { type: 'string' }, featuredImage: { type: 'string' }, tags: { type: 'string' }, status: { type: 'string', enum: ['draft', 'published', 'archived'], default: 'draft' } } },
      UpdateBlogPostInput: { type: 'object', properties: { title: { type: 'string' }, content: { type: 'string' }, excerpt: { type: 'string' }, featuredImage: { type: 'string' }, tags: { type: 'string' }, status: { type: 'string', enum: ['draft', 'published', 'archived'] } } },
      ChangeBlogStatusInput: { type: 'object', required: ['status'], properties: { status: { type: 'string', enum: ['draft', 'published', 'archived'] } } },

      // ─── Notifications ───────────────────────────────────
      SendNotificationInput: { type: 'object', required: ['type', 'channel', 'title'], properties: { type: { type: 'string', enum: ['order_confirmation', 'shipping', 'promotion', 'otp', 'reset_password'] }, channel: { type: 'string', enum: ['email', 'sms', 'push'] }, title: { type: 'string' }, body: { type: 'string' }, metadata: { type: 'string' } } },

      // ─── Shipping ────────────────────────────────────────
      CalculateShippingInput: { type: 'object', required: ['city', 'pincode'], properties: { city: { type: 'string' }, pincode: { type: 'string' }, weight: { type: 'number' } } },

      // ─── Q&A ─────────────────────────────────────────────
      AskQuestionInput: { type: 'object', required: ['question'], properties: { question: { type: 'string', minLength: 5 } } },
      AnswerQuestionInput: { type: 'object', required: ['answer'], properties: { answer: { type: 'string' } } },
      ModerateQaInput: { type: 'object', required: ['status'], properties: { status: { type: 'string', enum: ['published', 'rejected'] } } },

      // ─── Gift Cards ──────────────────────────────────────
      CreateGiftCardInput: { type: 'object', required: ['initialBalance'], properties: { initialBalance: { type: 'number' }, senderEmail: { type: 'string', format: 'email' }, recipientEmail: { type: 'string', format: 'email' }, message: { type: 'string' } } },

      // ─── RBAC ────────────────────────────────────────────
      CreateRoleInput: {
        type: 'object', required: ['name'],
        properties: {
          name: { type: 'string', example: 'Manager' },
          slug: { type: 'string', example: 'manager' },
          description: { type: 'string' },
          userType: { type: 'string', enum: ['admin_user', 'customer', 'vendor', 'delivery'], default: 'customer' },
          isSystem: { type: 'boolean', default: false },
        },
      },
      UpdateRoleInput: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          description: { type: 'string' },
          userType: { type: 'string', enum: ['admin_user', 'customer', 'vendor', 'delivery'] },
        },
      },
      AssignRoleInput: {
        type: 'object', required: ['userId', 'roleId'],
        properties: {
          userId: { type: 'string' },
          roleId: { type: 'string' },
        },
      },
      AssignPermissionInput: {
        type: 'object', required: ['permissionIds'],
        properties: {
          permissionIds: { type: 'array', items: { type: 'string' } },
        },
      },
      CreatePermissionInput: {
        type: 'object', required: ['name', 'slug', 'group'],
        properties: {
          name: { type: 'string', example: 'View Products' },
          slug: { type: 'string', example: 'products.view' },
          group: { type: 'string', example: 'products' },
          description: { type: 'string' },
        },
      },
      UpdatePermissionInput: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          description: { type: 'string' },
        },
      },
    },
  },
};
