# Multi-Vendor E-Commerce Platform

A full-stack multi-vendor e-commerce platform built with Next.js (frontend) and Express.js (backend).

## Tech Stack

### Frontend
- **Framework:** Next.js 13 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **State Management:** Zustand, TanStack React Query
- **UI Components:** Radix UI primitives, Lucide icons
- **Auth:** NextAuth.js
- **Forms:** React Hook Form + Zod

### Backend
- **Framework:** Express.js
- **Language:** TypeScript
- **ORM:** Prisma (SQLite)
- **Auth:** JWT (access + refresh tokens)
- **Validation:** Zod
- **File Upload:** Multer + Sharp
- **Logging:** Pino
- **API Docs:** Swagger (swagger-jsdoc + swagger-ui-express)
- **Testing:** Vitest

## Project Structure

```
ecommerce/
  frontend/           -- Next.js client application
    src/
      app/            -- App Router pages & layouts
      components/     -- Shared React components
      hooks/          -- Custom React hooks
      lib/            -- Utility libraries
      providers/      -- React context providers
      stores/         -- Zustand state stores
      styles/         -- Global styles
      types/          -- TypeScript type definitions
  backend/            -- Express.js REST API
    src/
      modules/        -- Feature modules (auth, product, order, etc.)
      common/         -- Shared utilities & middleware
      config/         -- Application configuration
      lib/            -- Library code
      routes/         -- Route aggregator
    prisma/           -- Database schema & migrations
    public/           -- Uploaded files
```

## Getting Started

### Prerequisites
- Node.js >= 18
- npm

### Backend Setup

```bash
cd backend
npm install
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

API runs on `http://localhost:4000` with Swagger docs at `http://localhost:4000/api-docs`.

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

App runs on `http://localhost:3000`.

### Environment Variables

Copy the example env files and adjust as needed:

- `backend/.env` — Database URL, JWT secrets, CORS origins, port
- `frontend/.env.local` — `NEXT_PUBLIC_API_URL`, `NEXTAUTH_SECRET`

## Available Scripts

### Backend
| Script | Description |
|---|---|
| `npm run dev` | Start dev server with hot reload |
| `npm run build` | Compile TypeScript |
| `npm start` | Start production server |
| `npm test` | Run tests |
| `npm run lint` | Lint code |
| `npm run typecheck` | Type-check with TypeScript |

### Frontend
| Script | Description |
|---|---|
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Build for production |
| `npm start` | Start production server |
| `npm run lint` | Lint code |
| `npm run typecheck` | Type-check with TypeScript |

## Features

- Multi-vendor marketplace
- Product management with variants & images
- Shopping cart & checkout
- Order management
- User authentication & authorization (RBAC)
- Coupons & gift cards
- Reviews & Q&A
- Loyalty points
- Banners & CMS pages
- Blog
- Audit logging
- Admin dashboard
- Inventory management
- Shipping & tax configuration
