# Newsletter Automation SaaS Platform

## Overview

This is a Newsletter Automation SaaS platform that enables users to automatically search for news articles from custom sources, generate AI-powered summaries, and send formatted newsletters to recipients. The application provides a dashboard-based interface for managing search configurations, browsing scraped news, composing newsletters, and tracking send history.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System:**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server, configured for fast HMR and optimized production builds
- Wouter for lightweight client-side routing

**UI Component System:**
- shadcn/ui component library (New York style variant) built on Radix UI primitives
- Tailwind CSS for utility-first styling with custom design tokens
- Design system based on Material Design 3 / Modern Dashboard patterns, prioritizing clarity and information density
- Responsive layouts with collapsible sidebar navigation (fixed 256px width)
- Dark/light theme support with CSS variables

**State Management:**
- TanStack Query (React Query) for server state management, data fetching, and caching
- Custom hooks pattern for auth state (`useAuth`) and UI state (`useToast`, `use-mobile`)

**Key Design Decisions:**
- Component-based architecture with reusable UI elements (NewsCard, NewsGrid, ConfigurationForm, EmailComposer, HistoryTable)
- Page-level components in `/pages` directory for each major route (Dashboard, News, Compose, History)
- Separation of concerns: UI components don't contain business logic, which is handled by hooks and API calls
- State management using controlled components pattern (NewsGrid) with state lifted to parent (NewsPage)
- localStorage for temporary data persistence (selected news between page navigations)

### Backend Architecture

**Runtime & Framework:**
- Node.js with Express.js server
- TypeScript with ES Modules for type safety and modern JavaScript features
- Custom Vite middleware integration for development mode with HMR

**API Structure:**
- RESTful API design with route handlers in `server/routes.ts`
- Session-based authentication middleware
- Route groups:
  - `/api/auth/*` - Authentication endpoints
  - `/api/configs` - Search configuration CRUD operations
  - `/api/news` - Scraped news retrieval
  - `/api/search` - Trigger news scraping
  - `/api/newsletters` - Newsletter CRUD and send operations

**Service Layer Architecture:**
- **Scraper Service** (`server/services/scraper.ts`): Web scraping using Cheerio and Axios with configurable selectors for multiple news sources
- **AI Summarizer Service** (`server/services/aiSummarizer.ts`): OpenAI GPT-4o-mini integration for generating concise article summaries
- **Email Service** (`server/services/emailService.ts`): Nodemailer-based email generation with HTML templates
- **Scheduler Service** (`server/services/scheduler.ts`): Cron-based task scheduler for automated newsletter delivery

**Data Access Layer:**
- Repository pattern implementation via `storage.ts` with interface-based abstraction (IStorage)
- Drizzle ORM for type-safe database queries and schema management
- Separation of data access logic from route handlers

### Database Design

**ORM & Driver:**
- Drizzle ORM with Neon serverless PostgreSQL driver
- WebSocket-based connections for serverless environments
- Schema-first approach with TypeScript types auto-generated from Drizzle schema

**Schema Structure:**
```
users (Hybrid Auth: Replit OIDC + Email/Password)
├── id (primary key)
├── email (unique, not null), password (nullable, bcrypt hash)
├── firstName, lastName, profileImageUrl
└── timestamps
Note: password is null for Replit Auth users, hashed for email/password users

search_configurations
├── id (UUID, primary key)
├── userId (foreign key → users)
├── name, periodDays, topics[], sources (JSONB)
├── isActive (boolean)
└── timestamps

scraped_news
├── id (UUID, primary key)
├── configId (foreign key → search_configurations)
├── title, url, source, publishedAt
├── scrapedContent, aiSummary
└── createdAt

newsletters
├── id (UUID, primary key)
├── userId, configId (foreign keys)
├── subject, recipients[], selectedNewsIds[]
├── status (draft|scheduled|sent|failed)
├── scheduledFor, sentAt
└── timestamps

sessions (for Replit Auth)
├── sid (primary key)
├── sess (JSONB session data)
└── expire (timestamp)
```

**Key Design Decisions:**
- Cascade deletes on user and configuration relationships to maintain referential integrity
- JSONB fields for flexible schema (sources, session data) where structure may vary
- Array fields for topics and recipients to avoid separate junction tables
- Status enum for newsletter lifecycle tracking

### Authentication & Authorization

**Dual Authentication System:**
- **Replit Auth (OIDC)**: OpenID Connect integration for internal/Replit users
- **Email/Password**: Traditional authentication for external clients
- Both systems use the same users table and session management
- Passport.js handles both strategies with unified session store

**Session Management:**
- HTTP-only, secure cookies with 7-day TTL
- PostgreSQL-backed session store (connect-pg-simple) for persistence
- Session refresh token mechanism for Replit Auth users
- Session-based authentication for email/password users (no tokens)
- User profile data cached in session with claims-based authorization

**Email/Password Implementation:**
- Passwords hashed with bcrypt (10 rounds)
- Minimum password length: 6 characters
- Email uniqueness enforced at database level
- User registration creates session automatically
- All responses sanitize password field before sending to client

**Authorization Pattern:**
- `isAuthenticated` middleware supports both auth types:
  - Replit Auth users: validates token expiration and refreshes if needed
  - Email/password users: validates session only (no token expiration)
- User ID extracted from session claims for resource ownership validation
- All data operations scoped to authenticated user's resources

**Security Measures:**
- Password field never sent to frontend (sanitized in all API responses)
- Bcrypt hashing for password storage
- Session-only authentication (no JWT tokens for email/password)
- Email validation on registration
- Unique email constraint in database

### External Dependencies

**Third-Party Services:**
- **OpenAI API**: GPT-4o-mini model for AI-powered article summarization (via Replit AI integration endpoint)
- **Replit Auth**: OAuth2/OIDC authentication provider for user identity management
- **Neon Database**: Serverless PostgreSQL database with WebSocket support

**Email Infrastructure:**
- **Nodemailer**: SMTP-based email sending (requires SMTP configuration)
- HTML email templates with inline CSS for cross-client compatibility

**Web Scraping:**
- **Cheerio**: HTML parsing and DOM traversal for content extraction
- **Axios**: HTTP client with timeout and custom headers for scraping requests
- Generic article selectors with fallback mechanisms for various news site structures

**Scheduled Tasks:**
- **node-cron**: Cron-based job scheduler for automated newsletter sending
- Runs every minute to check for newsletters with `scheduledFor <= now()`

**Development Tools:**
- **Replit-specific plugins**: Runtime error overlay, cartographer, dev banner (development mode only)
- **TypeScript**: Full-stack type safety with shared schema types
- **ESBuild**: Production bundling for server code

**Key Integration Decisions:**
- OpenAI integration uses Replit's proxy endpoint to simplify API key management
- Database uses connection pooling for serverless efficiency
- Scraper implements configurable timeouts and user-agent headers to avoid blocking
- Email service generates self-contained HTML for broad email client support

## Recent Updates (November 2025)

### Newsletter Composition & Sending Flow

**Complete Implementation:**
1. **News Selection (NewsPage)**:
   - NewsGrid converted to controlled component with state lifted to NewsPage
   - Users can select individual news items or use "Select All" button
   - Selection state managed in Set<string> for efficient lookups
   - Selected news persisted to localStorage before navigation to /compose
   - Validation prevents continuing without selecting at least one news item

2. **Email Composition (EmailComposer)**:
   - Reads selected news from localStorage on mount
   - Displays count of selected news items
   - Real-time preview toggle showing formatted newsletter HTML
   - Two action modes:
     - **Send Now**: Creates newsletter, sends immediately, updates status to 'sent'
     - **Schedule**: Opens modal dialog for scheduling future send
   - Full validation: requires recipients, selected news, and future dates for scheduling
   - Error handling with user-friendly toast notifications
   - Automatic navigation to /history after successful send/schedule
   - localStorage cleanup after newsletter creation

3. **Newsletter History (HistoryPage & HistoryTable)**:
   - Displays real newsletters from database via GET /api/newsletters
   - Shows status badges: Draft, Sent, Scheduled, Failed
   - Two action buttons per newsletter:
     - **Preview**: Opens formatted HTML in new browser tab via GET /api/newsletters/:id/preview
     - **Download**: Fetches HTML and triggers download as .html file
   - Enhanced error handling:
     - Verifies HTTP response status before processing
     - Toast notifications for all error cases (auth failures, network errors, blocked popups)
     - Sanitized filenames (100 char limit, collapsed underscores)
     - Success confirmation toast on download

**Technical Details:**
- All newsletter mutations use TanStack Query with proper cache invalidation
- Session-based authentication verified on all endpoints
- Preview endpoint returns full HTML with inline CSS for email compatibility
- Download uses Blob API with createObjectURL for client-side file generation
- Scheduler service (node-cron) automatically sends scheduled newsletters every minute

**User Flow:**
1. Search/scrape news → 2. Select articles → 3. Compose newsletter → 4. Send/Schedule → 5. View in history → 6. Preview/Download

### Email/Password Authentication System (November 2025)

**Implementation Overview:**
Added traditional email/password authentication alongside existing Replit Auth to support external clients.

**Backend Changes:**

1. **Database Schema (shared/schema.ts)**:
   - Added `password` field to users table (nullable varchar)
   - Created `registerUserSchema` for registration validation (email, password, firstName, lastName)
   - Created `loginUserSchema` for login validation (email, password)
   - Password field is null for Replit Auth users, bcrypt hash for email/password users

2. **Storage Layer (server/storage.ts)**:
   - Added `getUserByEmail(email)` method for finding users by email
   - Added `createUser(data)` method for creating email/password users
   - Maintained `upsertUser(data)` for Replit Auth compatibility

3. **API Endpoints (server/routes.ts)**:
   - **POST /api/auth/register**: Validates input, checks email uniqueness, hashes password with bcrypt, creates user, establishes session, returns sanitized user
   - **POST /api/auth/login**: Validates input, finds user by email, verifies password with bcrypt.compare(), establishes session, returns sanitized user
   - **POST /api/auth/logout**: Destroys session
   - **GET /api/auth/user**: Returns current user (sanitizes password field before responding)

4. **Authentication Middleware (server/replitAuth.ts)**:
   - Updated `isAuthenticated` to support dual authentication:
     - For Replit Auth users: checks token expiration, refreshes if needed
     - For email/password users: only checks session validity (no token expiration)

**Frontend Changes:**

5. **LoginForm Component (client/src/components/LoginForm.tsx)**:
   - Toggle between login and register modes
   - Uses react-hook-form with zodResolver for validation
   - Register mode: firstName, lastName, email, password fields
   - Login mode: email, password fields
   - Error handling with toast notifications
   - Automatic redirect to / on success

6. **useAuth Hook (client/src/hooks/useAuth.ts)**:
   - Custom queryFn handles 401 responses gracefully (returns null)
   - Allows unauthenticated users to access login page
   - Returns { user, isLoading, isAuthenticated }

7. **Landing Page (client/src/pages/Landing.tsx)**:
   - Displays LoginForm instead of redirecting to Replit Auth
   - Grid layout with features and login form side-by-side

8. **App.tsx**:
   - LogoutButton component with proper session clearing
   - Header displays user's firstName + lastName
   - Window reload after logout to reset state

**Security Features:**
- Passwords hashed with bcrypt (10 rounds)
- Password field NEVER sent to frontend (sanitized in all API responses)
- Email uniqueness enforced at database level
- Minimum password length: 6 characters
- Session-based authentication (no JWT for email/password)
- HTTP-only, secure session cookies

**Testing:**
- End-to-end test verified:
  - User registration with form validation
  - Session establishment after registration
  - Dashboard access with authenticated user
  - Logout functionality
  - Login with credentials
  - Password field never exposed to frontend
  - Database stores bcrypt hashed passwords

**User Experience:**
- Spanish UI (as per project requirements)
- Simple registration: email, password, first name, last name
- Immediate login after registration
- Toast notifications for success/error feedback
- Responsive form design with shadcn/ui components