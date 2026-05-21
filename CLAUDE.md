# Employee Management & Payroll Portal — CLAUDE.md

## Project Overview
Enterprise-grade HRMS and Payroll Management System built as a Next.js 16 full-stack application. Serves two roles: **Admin** (full access) and **Employee** (restricted to own data). No separate backend server — all logic lives in Route Handlers and Server Actions.

## Tech Stack
- **Framework**: Next.js 16.2.6 (App Router, `src/app/`)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4 + shadcn/ui
- **Forms**: React Hook Form + Zod
- **Server State**: TanStack Query v5
- **Charts**: Recharts
- **Icons**: Lucide React
- **Database**: MongoDB Atlas via Mongoose
- **Auth**: JWT (HS256) stored in HTTP-only cookies
- **Email**: Nodemailer
- **PDF**: @react-pdf/renderer
- **File Storage**: Cloudinary
- **Password Hash**: bcryptjs

## Architecture Rules — NEVER BREAK THESE
1. **No business logic in UI components** — use service layer
2. **No DB calls in route handlers** — call services, which call repositories
3. **No direct DB calls from frontend** — only via API routes or server actions
4. **Repository Pattern**: all DB access in `src/repositories/`
5. **Service Layer**: all business logic in `src/modules/*/service.ts`
6. **Shared Types**: all types in `src/types/`
7. **Shared Validation**: all Zod schemas in `src/validations/`
8. **Feature Modules**: `src/modules/{auth,employee,attendance,payroll,approval,dashboard,notification,settings}/`

## Source Layout
```
src/
├── app/                        # Next.js App Router
│   ├── (auth)/                 # Public auth pages
│   │   ├── login/
│   │   └── register/
│   ├── (admin)/                # Admin-only pages (guard in layout)
│   │   ├── dashboard/
│   │   ├── employees/
│   │   ├── attendance/
│   │   ├── payroll/
│   │   └── settings/
│   ├── (employee)/             # Employee-only pages (guard in layout)
│   │   ├── dashboard/
│   │   ├── profile/
│   │   ├── attendance/
│   │   └── payroll/
│   └── api/                    # Route Handlers
│       ├── auth/
│       ├── employees/
│       ├── attendance/
│       ├── payroll/
│       └── upload/
├── modules/
│   ├── auth/
│   ├── employee/
│   ├── attendance/
│   ├── payroll/
│   ├── approval/
│   ├── dashboard/
│   ├── notification/
│   └── settings/
├── components/
│   ├── ui/                     # shadcn/ui primitives
│   └── shared/                 # reusable app components
├── repositories/               # Data access layer (Mongoose)
├── services/                   # Cross-module shared services
├── validations/                # Zod schemas
├── hooks/                      # Client-side React hooks
├── lib/                        # DB connection, JWT, utilities
├── constants/                  # App-wide constants
├── types/                      # Shared TypeScript types/interfaces
├── providers/                  # React context providers
├── store/                      # Zustand slices (client state)
└── utils/                      # Pure utility functions
```

## Key Conventions
- `@/*` path alias maps to `src/*`
- All Mongoose models in `src/lib/models/`
- All route handlers return `Response.json()` (Next.js 16 pattern)
- `cookies()` from `next/headers` is **async** — always `await cookies()`
- Server Actions use `'use server'` directive
- Client Components use `'use client'` directive
- DB connection: `src/lib/db.ts` — call `connectDB()` at top of every route handler

## Role System
- **ADMIN**: email must be in `ADMIN_EMAILS` env var; cannot self-register; full system access
- **EMPLOYEE**: self-registers; starts as `PENDING`; must be approved by Admin; restricted to own data

## Salary State Machine
`DRAFT → GENERATED → APPROVED → RELEASED`
Employees only see `RELEASED` slips.

## Attendance Statuses
`PRESENT | ABSENT | LEAVE | HALF_DAY | HOLIDAY`

## Environment Variables Required
See `.env.example` — never commit `.env.local`.

## Import Style
Always use absolute imports with `@/` prefix. Never use relative `../` imports beyond one level.
