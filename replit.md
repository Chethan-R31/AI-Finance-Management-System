# FinanceAI - AI-Driven Personal Finance Management

## Overview

FinanceAI is a production-ready, AI-powered personal finance management application that helps users track expenses, manage budgets, set financial goals, and receive intelligent spending predictions. The application features a modern React frontend with a comprehensive UI built using shadcn/ui components, backed by an Express.js server that currently uses in-memory storage for rapid development.

The application provides real-time financial insights through an interactive dashboard, detailed transaction management with filtering and categorization, goal tracking with progress visualization, and AI-based spending forecasts. It includes stubs for third-party integrations like Plaid for bank account connections.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build Tool**
- **React 18** with TypeScript for type-safe component development
- **Vite** as the build tool for fast development and optimized production builds
- **Wouter** for lightweight client-side routing instead of React Router

**State Management**
- **TanStack Query v5** handles all server state management with automatic caching, background refetching, and optimistic updates
- Uses the modern single-object API signature: `useQuery({ queryKey, queryFn, ... })`
- Query invalidation strategy ensures data consistency across mutations (e.g., updating transaction categories invalidates both transactions and summary queries)
- Custom query client configured with credentials: 'include' for session management

**Styling & UI Components**
- **Tailwind CSS** with custom design system following Material Design 3 / Modern Fintech hybrid principles
- **shadcn/ui** component library with Radix UI primitives for accessible, unstyled components
- Custom theme using CSS variables for colors, supporting both light and dark modes
- Design emphasizes data clarity, trust through consistency, and scannable information hierarchy
- Typography uses Inter for UI elements and JetBrains Mono for financial figures
- Responsive grid layouts with mobile-first breakpoints

**Data Visualization**
- **Chart.js** with react-chartjs-2 for rendering spending trend charts and financial visualizations

**Form Management**
- **React Hook Form** with **Zod** schema validation via @hookform/resolvers
- Provides type-safe form handling with client-side validation

**Authentication Flow**
- Custom AuthContext provider manages user authentication state
- Checks for existing sessions on mount via /api/auth/me endpoint
- ProtectedRoute component guards authenticated pages and redirects to login
- Uses cookie-based sessions (credentials: 'include' on all fetch requests)

### Backend Architecture

**Server Framework**
- **Express.js** REST API server with TypeScript
- Custom middleware for request logging and JSON response capturing
- Static file serving with Vite integration in development

**Data Layer**
- Currently uses **in-memory storage** with seeded mock data for rapid development
- Storage interface (IStorage) abstracts data operations, making it easy to swap implementations
- Designed to support migration to PostgreSQL with Drizzle ORM (configuration already present in drizzle.config.ts)

**Schema & Validation**
- **Drizzle ORM** schema definitions in shared/schema.ts define the data model
- **Zod** schemas generated from Drizzle schemas using drizzle-zod for request validation
- Shared types between frontend and backend ensure type safety across the stack

**API Design**
- RESTful endpoints organized by resource (auth, transactions, goals, alerts, etc.)
- Consistent response formats with proper HTTP status codes
- Error handling with meaningful error messages
- Demo user authentication for development (username: "demo")

**Database Schema**
- Users table: Stores user credentials and profile information
- Transactions table: Records all financial transactions with categories, amounts, and types
- Goals table: Tracks financial goals with target amounts, deadlines, and current progress
- Alerts table: Stores notifications about budget limits, unusual activity, and goal milestones
- All tables use UUID primary keys and include timestamps

### Development & Production Setup

**Development Mode**
- Vite dev server with HMR (Hot Module Replacement)
- Express server runs alongside Vite in middleware mode
- Automatic TypeScript compilation without emitting files
- Source maps for debugging

**Production Build**
- Frontend: Vite builds optimized static assets to dist/public
- Backend: esbuild bundles server code to dist/index.js as ESM module
- Single Node.js process serves both API and static frontend

**Code Organization**
- `/client` - Frontend React application
- `/server` - Backend Express server and routes
- `/shared` - Shared types and schemas used by both frontend and backend
- Path aliases configured for clean imports (@/, @shared/, @assets/)

### Key Architectural Decisions

**Why In-Memory Storage?**
- Enables rapid prototyping and development without database setup
- Provides realistic mock data for immediate testing
- Storage interface makes it trivial to swap to PostgreSQL later

**Why TanStack Query v5?**
- Eliminates need for Redux or other state management libraries
- Automatic request deduplication and caching reduces API calls
- Built-in loading and error states simplify UI logic
- Optimistic updates provide instant feedback to users

**Why Wouter Over React Router?**
- Lightweight alternative (1.8KB vs React Router's 9KB)
- Simpler API sufficient for this application's routing needs
- Uses native browser History API

**Why Tailwind + shadcn/ui?**
- Utility-first CSS enables rapid UI development
- shadcn/ui provides accessible, customizable components without runtime dependencies
- Components are copied into the project for full customization
- Consistent design system through CSS variables and Tailwind configuration

**Why Monorepo Structure?**
- Frontend and backend share TypeScript types through /shared directory
- Single npm install and build process
- Simplified deployment as a single application
- Type safety across API boundaries

## External Dependencies

### Core Libraries

**Frontend State & HTTP**
- @tanstack/react-query (v5.60.5) - Server state management
- axios (v1.13.2) - HTTP client for API requests

**UI Components & Styling**
- @radix-ui/* (multiple packages) - Accessible UI primitives for shadcn/ui components
- tailwindcss - Utility-first CSS framework
- class-variance-authority - Type-safe component variants
- clsx & tailwind-merge - Conditional className utilities

**Forms & Validation**
- react-hook-form - Form state management
- @hookform/resolvers - React Hook Form integration with Zod
- zod - Schema validation and type inference

**Data Visualization**
- chart.js (v4.5.1) - Chart rendering library
- react-chartjs-2 - React wrapper for Chart.js

**Routing & Utilities**
- wouter - Lightweight routing library
- dayjs - Date manipulation and formatting
- date-fns - Additional date utilities

### Backend & Database

**Server Framework**
- express - Web server framework

**Database (Prepared but not active)**
- @neondatabase/serverless (v0.10.4) - Serverless Postgres client
- drizzle-orm - TypeScript ORM for SQL databases
- drizzle-kit - Migration and schema management tools
- connect-pg-simple - PostgreSQL session store for Express

**Development Tools**
- tsx - TypeScript execution for development
- esbuild - Fast JavaScript bundler for production
- vite - Frontend build tool and dev server
- @vitejs/plugin-react - Vite plugin for React support

### Third-Party Integrations (Planned)

**Plaid Integration**
- Stub implementation present in Integrations page
- Would enable secure bank account connections and automatic transaction imports
- Requires backend implementation with Plaid API credentials and webhook handling

### Design System

**Typography**
- Inter (Google Fonts) - Primary UI font
- JetBrains Mono (Google Fonts) - Monospace font for financial data

**Icon System**
- lucide-react - Icon library for UI elements

**Accessibility**
- All Radix UI components include ARIA labels and keyboard navigation
- Semantic HTML structure throughout
- Focus management in modals and interactive elements