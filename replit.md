# Blueroots - Political Fundraising Platform

## Overview

Blueroots is a political fundraising platform that enables campaign managers to create and manage fundraising campaigns with full compliance oversight. The platform features a dual-interface architecture: a campaign manager portal for creating and managing campaigns, and an admin portal for reviewing KYC submissions, approving campaigns, and processing withdrawals. The application emphasizes financial transparency, regulatory compliance, and professional credibility through its design and functionality.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build Tools**
- **React with TypeScript**: Component-based UI using functional components and hooks
- **Vite**: Fast build tool and development server with HMR (Hot Module Replacement)
- **Wouter**: Lightweight client-side routing library for navigation
- **TanStack Query (React Query)**: Server state management for API calls and caching

**UI Component System**
- **Shadcn/ui**: Accessible component library built on Radix UI primitives
- **Tailwind CSS**: Utility-first styling with custom design tokens
- **Design System**: Modern SaaS dashboard inspired by Stripe, Linear, and Vercel
  - Typography: Inter (primary), Space Grotesk (headings), JetBrains Mono (monospace)
  - Custom CSS variables for theming with light/dark mode support
  - Elevation system using opacity-based overlays for hover/active states

**State Management**
- React Query for server state (API data, caching, mutations)
- Local component state using React hooks (useState, useEffect)
- Toast notifications for user feedback

**Routing Strategy**
- Subdomain-based role detection: `admin.` subdomain routes to admin interface
- Development fallback: `/admin/*` routes for admin functionality
- Public routes: `/share/:id` for campaign sharing
- Protected routes: Dashboard, campaigns, KYC, withdrawals

### Backend Architecture

**Server Framework**
- **Express.js**: Node.js web server handling HTTP requests
- **TypeScript**: Type-safe server-side code with ES modules
- **Session Management**: Currently using mock authentication via headers (`x-user-id`, `x-user-role`)

**API Structure**
- RESTful API endpoints organized by resource type
- `/api/admin/*` - Admin-only endpoints (stats, users, campaigns, KYC, withdrawals)
- Role-based access control enforced on admin routes
- JSON request/response format with error handling
- Request logging middleware for API calls

**In-Memory Storage Layer**
- **IStorage Interface**: Abstract storage contract defining CRUD operations
- Currently implements in-memory storage (intended to be replaced with database)
- Supports operations for: Users, KYC submissions, Campaigns, Donations, Withdrawals
- UUID-based identifiers using `crypto.randomUUID()`

### Data Storage Solutions

**Database Configuration**
- **Drizzle ORM**: Type-safe database toolkit with schema-first approach
- **PostgreSQL**: Configured as target database (Neon serverless)
- **Schema Location**: `shared/schema.ts` contains all table definitions
- **Migration System**: Drizzle Kit for schema migrations in `./migrations` directory

**Schema Design**
- **Users Table**: Authentication and role management (campaign_manager, admin)
- **KYC Submissions**: Identity verification with SSN, address, bank details
- **Campaigns**: Fundraising campaigns with status workflow (pending, approved, paused, rejected)
- **Donations**: Transaction records linked to campaigns
- **Withdrawals**: Fund withdrawal requests with approval workflow

**Data Validation**
- Zod schemas derived from Drizzle schemas using `drizzle-zod`
- Input validation on both client and server
- Type safety between frontend and backend via shared schema types

### Authentication & Authorization

**Current Implementation** (Mock/Development)
- Header-based authentication for development (`x-user-id`, `x-user-role`)
- Role detection: `campaign_manager` (default) or `admin`
- Subdomain-based role routing
- Admin API requests automatically inject admin headers via `queryClient.ts`
  - All requests to `/api/admin/*` endpoints automatically include `x-user-role: admin` header
  - This enables admin dashboard functionality in development environment
  - Backend validates admin role via `isAdmin()` middleware in routes.ts

**Intended Architecture** (To Be Implemented)
- Session-based authentication using `express-session`
- PostgreSQL session store via `connect-pg-simple`
- Google OAuth SSO integration (UI components present)
- Password hashing for email/password authentication
- Protected route middleware
- Replace header-based auth with JWT or session tokens for production

**Authorization Levels**
- **Public**: Campaign view pages (`/share/:id`)
- **Campaign Manager**: Dashboard, campaign management, KYC submission, withdrawals
- **Admin**: User management, KYC approval, campaign approval, withdrawal processing

### Multi-Step Compliance Workflows

**KYC Verification Flow**
1. Campaign manager submits identity documents and banking information
2. Admin reviews submission with document verification
3. Status transitions: `pending` → `approved` or `rejected`
4. Campaign creation blocked until KYC approved

**Campaign Approval Flow**
1. Campaign manager creates campaign (requires approved KYC)
2. Campaign enters `pending` status for admin review
3. Admin approves/rejects with optional notes
4. Approved campaigns become publicly accessible

**Withdrawal Processing Flow**
1. Campaign manager requests withdrawal from raised funds
2. Admin reviews withdrawal against campaign balance
3. Status transitions: `pending` → `approved` or `rejected`
4. Bank transfer initiated upon approval

## External Dependencies

### Third-Party Services

**Database & Hosting**
- **Neon (PostgreSQL)**: Serverless PostgreSQL database via `@neondatabase/serverless`
- Connection string stored in `DATABASE_URL` environment variable

**UI Component Libraries**
- **Radix UI**: Accessible primitives for 20+ component types (dialogs, dropdowns, popovers, etc.)
- All UI components are customized wrappers around Radix primitives

**Charting & Visualization**
- **Recharts**: Donation trend visualization with line charts
- **Embla Carousel**: Image carousels for campaign displays

**Utilities & Validation**
- **Zod**: Runtime type validation and schema definition
- **date-fns**: Date formatting and manipulation
- **clsx + tailwind-merge**: Conditional CSS class composition
- **nanoid**: Short unique ID generation

**Development Tools**
- **Replit Plugins**: Development banners, cartographer, runtime error overlay
- **tsx**: TypeScript execution for development server
- **esbuild**: Production build bundling

### Font Resources
- **Google Fonts**: Inter, Space Grotesk, JetBrains Mono
- Preconnected in HTML for performance optimization

### Icons
- **Lucide React**: Icon library for UI elements
- **React Icons**: Additional icon set (Google logo for SSO)

### Build & Deployment Configuration

**Environment Variables**
- `DATABASE_URL`: PostgreSQL connection string (required)
- `NODE_ENV`: development or production mode

**Build Process**
- Client: Vite builds React app to `dist/public`
- Server: esbuild bundles Express server to `dist/index.js`
- Production: Serves static files from dist/public + API routes

**Path Aliases**
- `@/*`: Client source files (`client/src/*`)
- `@shared/*`: Shared types and schemas (`shared/*`)
- `@assets/*`: Static assets (`attached_assets`)