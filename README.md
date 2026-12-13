# Ticket Forge — Event Ticket Booking System

**Ticket Forge** is a full-stack **MERN (MongoDB, Express, React, Node.js)** Event Ticket Booking System built with strict **Test-Driven Development (Red-Green-Refactor)**, **Clean Layered Architecture**, and **ACID transaction concurrency protection**.

---

## Key Engineering Highlights

1. **Concurrency & Overselling Protection**
   - Uses MongoDB Replica Set transactions (`TransactionManager` via `session.withTransaction`) paired with an atomic conditional update (`Event.findOneAndUpdate` matching `dateTime > now` and `seatsAvailable >= tickets`).
   - Prevents race conditions under concurrent `Promise.all` requests so `seatsAvailable` can never drop below `0`.
2. **Idempotent Booking & Cancellation Guards**
   - Supports optional `Idempotency-Key` header on `POST /api/events/:id/book` backed by a sparse unique compound index `{ userId, idempotencyKey }` so retries return the original booking (`200 OK`) without double-deducting seats, and parameter mismatches fail with `409 Conflict`.
   - Atomically transitions `status: "confirmed"` -> `"cancelled"` (`markCancelledIfConfirmed`) inside a transaction and restores `seatsAvailable` atomically; duplicate cancellations fail with `409 Conflict`.
3. **Referential Integrity & Read Efficiency**
   - Prevents `DELETE /api/events/:id` (`409 Conflict`) while active `confirmed` bookings exist, avoiding orphaned receipts.
   - Uses `.lean()` on read queries and `express-rate-limit` on `/api` routes.
4. **Price Snapshotting**
   - Persists `unitPriceSnapshot` and `totalPrice = unitPriceSnapshot * tickets` at booking creation so subsequent admin price edits never alter historical booking receipts.
5. **Clean Architecture & Dependency Injection**
   - Backend follows `Routes -> Controllers -> Services -> Repositories -> MongoDB Models`.
   - Services (`AuthService`, `EventService`, `BookingService`) accept repositories and infrastructure dependencies via constructor injection, enabling fast isolated unit testing alongside real MongoDB integration tests.
6. **Strict Validation & RBAC**
   - Request bodies and query params validated via `Zod` with structured field-level error arrays (`400 Bad Request`).
   - JWT authentication middleware + `requireRole('ADMIN')` RBAC enforcement; public registration always assigns `USER` role.
7. **Multi-Tenant Workspace Isolation**
   - `Tenant` workspace model (`slug`, `isActive`) with compound tenant-scoped unique & search indexes (`{ tenantId, eventCode }`, `{ tenantId, userId, bookedAt }`).
   - JWT tokens bind `tenantId` & `tenantSlug`; `authMiddleware` enforces `req.tenantId` across all services and rejects `x-tenant-id` / `x-tenant-slug` header spoofing with `403 Forbidden`.
   - Separate tenants stay strictly isolated for reads, bookings, cancellations, and admin mutations while defaulting public registrations without `tenantSlug` to the `default` workspace.

---

## Implemented Features (Assessment Specification)

All functional, business-rule, frontend, and engineering deliverables specified for the Event Ticket Booking System kata are implemented and tested:

### Backend API & Domain Rules
- **Authentication & Authorization:** `POST /api/auth/register`, `POST /api/auth/login`, and `GET /api/auth/me` using `bcryptjs` password hashing and JWT bearer tokens with `USER` / `ADMIN` RBAC.
- **Event Management (Admin RBAC):** Full CRUD (`POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`) and atomic seat top-up (`POST /api/events/:id/add-seats`), supporting `eventCode`, `name`, `venue`, `category` (`concert`, `conference`, `sports`, `theatre`, `other`), `dateTime`, `ticketPrice`, and `seatsAvailable`.
- **Upcoming Events & Multi-Filter Search:** `GET /api/events` returns upcoming events sorted chronologically; `GET /api/events/search` filters by `name`, `venue`, `category`, `dateTime` range (`startDate`/`endDate`), and `ticketPrice` range (`minPrice`/`maxPrice`).
- **Unique `eventCode` Enforcement:** Rejects duplicate event codes with `409 Conflict` on both event creation (`POST`) and updates (`PUT`) within each tenant workspace.
- **Strict Booking Validation & Past-Event Protection:** Requires a whole integer ticket count $\ge 1$ and $\le$ `seatsAvailable`, rejects bookings for events whose `dateTime` has already passed, and records `userId`, `eventId`, `tickets`, `unitPriceSnapshot`, `totalPrice`, `bookedAt`, and `status` (`confirmed` / `cancelled`).
- **Owner-Scoped Cancellation Guard:** `POST /api/bookings/:id/cancel` verifies booking ownership (`userId`) and upcoming start time, prevents double cancellation (`409 Conflict`), and atomically restores `seatsAvailable` inside the transaction.

### Frontend SPA (React + Tailwind CSS)
- **Auth Pages:** Registration (with optional workspace `tenantSlug`) and login flows with centralized API error handling.
- **Upcoming Events Dashboard:** Event cards displaying venue, schedule, live seat urgency badges, category filter chips, and multi-filter search controls.
- **Booking Selector Modal:** Interactive ticket quantity selector calculating live snapshotted totals with `Idempotency-Key` protection; `"Book Tickets"` button automatically disables when an event is **Sold Out** (`0` seats) or **Event Started** (past `dateTime`).
- **My Bookings Wallet:** Displays confirmed/cancelled booking receipts with booked timestamp, snapshotted pricing, a Digital Ticket Pass QR modal (`View Pass`), and an active `"Cancel Booking"` action available only for upcoming confirmed bookings.
- **Admin Management Console:** KPI overview cards plus forms/controls to **create**, **edit/update**, **delete** events, and **add seats** per event.

### Process, Testing & Deliverables
- **Red-Green-Refactor History:** Failing unit, validation, React Testing Library, and `Promise.all` concurrent booking tests committed prior to implementation across milestones.
- **AI Transparency & Prompts Archive:** Commit history includes `Co-authored-by: Antigravity <Antigravity@users.noreply.github.com>` trailers, [prompts/](prompts/) preserves all verbatim prompts (`prompts.md`) and sanitized raw session export (`session-transcript.jsonl`), and [TEST_REPORT.md](TEST_REPORT.md) records verified coverage metrics.

---

## Tech Stack

- **Backend:** Node.js, Express, JavaScript (CommonJS), Mongoose, MongoDB 7 (Replica Set `rs0`), Zod, bcryptjs, jsonwebtoken, Helmet, CORS
- **Frontend:** React 19, Vite 8, Tailwind CSS v4, React Router v7, Axios (with JWT request & error normalization interceptors), Lucide React
- **Testing:** Jest + Supertest (Backend unit & integration), Vitest + React Testing Library + jsdom (Frontend)

---

## Project Structure

```text
TicketForge/
├── docker-compose.yml          # MongoDB 7 single-node replica set (rs0)
├── TEST_REPORT.md              # Latest observed unit, frontend & build results
├── docs/screenshots/           # Application UI screenshots
├── prompts/                    # Raw sanitized AI session log (session-transcript.jsonl) & verbatim prompts.md
├── backend/
│   ├── src/
│   │   ├── config/             # Environment & MongoDB connection
│   │   ├── models/             # Tenant, User, Event, Booking Mongoose schemas & indexes
│   │   ├── repositories/       # Data access & TransactionManager
│   │   ├── services/           # Domain logic (Auth, Event, Booking, Password, Token)
│   │   ├── validators/         # Zod request & query schemas
│   │   ├── middlewares/        # JWT auth, RBAC, Zod validate, global error handler
│   │   ├── controllers/        # Express request/response handlers
│   │   ├── routes/             # /api/auth, /api/events, /api/bookings
│   │   ├── app.js              # Composition root with Dependency Injection
│   │   ├── server.js           # HTTP entry point
│   │   └── seed.js             # Idempotent demo accounts & sample events
│   └── tests/
│       ├── unit/               # Isolated unit tests (6 suites, 44 tests)
│       └── integration/        # Express + Supertest + MongoDB suites (4 suites, 24 tests)
└── frontend/
    └── src/
        ├── api/                # Axios client & interceptors
        ├── components/         # Shared Navbar
        └── features/           # auth, events, bookings, admin modules + RTL tests
```

---

## Local Setup & Running

### Prerequisites
- Node.js `v20+` (verified on `v22.14.0`)
- Docker Desktop (for MongoDB Replica Set `rs0`) or a MongoDB Atlas replica-set URI

### 1. Start MongoDB Replica Set
```powershell
docker compose up -d
```

### 2. Configure & Start Backend
```powershell
cd backend
cp .env.example .env
npm install
npm run seed       # Optional: seed demo ADMIN & USER accounts + sample events
npm run dev        # Starts Express API on http://localhost:5000
```

**Seeded Demo Accounts** (when running `npm run seed`):
- **Tenant `default` (Ticket Forge Live):**
  - **Admin:** `admin@ticketforge.dev` / `Admin@123`
  - **User:** `user@ticketforge.dev` / `User@123`
- **Tenant `nova-events` (Nova Events):**
  - **Admin:** `admin@nova.dev` / `Admin@123`
  - **User:** `user@nova.dev` / `User@123`

### 3. Configure & Start Frontend
```powershell
cd frontend
cp .env.example .env
npm install
npm run dev        # Starts Vite dev server on http://localhost:5173
```

---

## Running Tests

### Backend Unit Tests & Coverage
```powershell
cd backend
npm run test:unit
npx jest tests/unit --coverage --runInBand
```

### Backend Full Integration Suite (requires MongoDB Replica Set running)
```powershell
cd backend
npm run test:integration
npm run test:coverage
```

### Frontend Component Tests & Production Build
```powershell
cd frontend
npm test
npm run build
```

See [TEST_REPORT.md](TEST_REPORT.md) for the full observed test output and coverage metrics.

---

## API Reference

All authenticated event and booking routes are strictly scoped to the caller's JWT `tenantId`.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health check |
| `POST` | `/api/auth/register` | Public | Register a `USER` account (optional `tenantSlug`, defaults to `default`) |
| `POST` | `/api/auth/login` | Public | Authenticate and receive JWT |
| `GET` | `/api/auth/me` | Authenticated | Get logged-in user profile |
| `GET` | `/api/events` | Authenticated | List upcoming events sorted by `dateTime` |
| `GET` | `/api/events/search` | Authenticated | Search by `name`, `venue`, `category`, `minPrice`, `maxPrice`, `startDate`, `endDate` |
| `GET` | `/api/events/:id` | Authenticated | Get single event details |
| `POST` | `/api/events` | Admin | Create event (enforces unique `eventCode`) |
| `PUT` | `/api/events/:id` | Admin | Update event details |
| `DELETE` | `/api/events/:id` | Admin | Delete event |
| `POST` | `/api/events/:id/add-seats` | Admin | Atomically add seats (`{ seats }`) |
| `POST` | `/api/events/:id/book` | Authenticated | Atomically book tickets (`{ tickets }`) |
| `GET` | `/api/bookings/me` | Authenticated | List logged-in user's bookings |
| `POST` | `/api/bookings/:id/cancel` | Authenticated (Owner) | Cancel upcoming confirmed booking & restore seats |

---

## Screenshots

### Upcoming Events Dashboard (Multi-Tenant Workspace & Ticket-Stub Cards)
![Events Dashboard](docs/screenshots/events-dashboard.png)

### Ticket Selector & Live Total Modal (Idempotent Checkout)
![Booking Modal](docs/screenshots/booking-modal.png)

### My Bookings — Digital Ticket Pass Modal
![Digital Ticket Pass Modal](docs/screenshots/ticket-pass-modal.png)

### Admin Event Management & KPI Console
![Admin Panel](docs/screenshots/admin-panel.png)

---

## My AI Usage

- **AI Tools Used:**
  - **Antigravity (Gemini)** as a pair-programming partner inside the IDE workspace.
- **How AI Was Used:**
  - **Architecture & Scaffolding:** Designed the layered `Routes -> Controllers -> Services -> Repositories` layout with constructor Dependency Injection and adapted reusable error/auth patterns (`ApiError`, `ApiResponse`, `asyncHandler`, Axios interceptor) cleanly to the Ticket Forge domain.
  - **Test-Driven Development (Red-Green-Refactor):** Drafted failing unit, validator, React Testing Library, multi-tenant isolation, and `Promise.all` concurrency integration tests before writing each phase's implementation, then iterated until all backend and frontend suites passed.
  - **Concurrency, Integrity & Multi-Tenancy:** Designed MongoDB replica-set transaction boundaries (`session.withTransaction`), atomic conditional seat reservation (`seatsAvailable >= tickets` & `dateTime > now`), price snapshotting, `Idempotency-Key` deduplication, event-deletion `409` referential integrity checks, and strict `tenantId` scoping with JWT binding and `x-tenant` header spoofing guards.
  - **UI/UX & Bug Auditing:** Guided the ticket-stub dark UI theme, digital ticket pass modal, and Admin KPI strip, and identified/fixed edge cases including nullable populated cancelled events, malformed JSON `400` handling, inclusive `endDate` day-boundary search, `Infinity` price rejection, and ESLint hook purity rules.
- **Reflection on Workflow Impact:**
  - Using AI accelerated boilerplate creation, architectural refactoring (such as adding multi-tenant isolation without breaking existing Kata contracts), and edge-case test coverage while keeping every milestone anchored to Red-Green-Refactor discipline.
  - Running live tests, ESLint, Vite builds, seed scripts, and endpoint checks after every change ensured generated code was strictly verified against MongoDB Atlas and assessment requirements rather than assumed correct.
