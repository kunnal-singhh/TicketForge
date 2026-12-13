# Ticket Forge Test Report

Generated from verified workspace test runs on `2026-12-13`.

---

## 1. Backend Full Suite & Coverage (`npm run test:coverage`)

- **Command:** `cd backend && npm run test:coverage` (`jest --coverage --runInBand`)
- **Database:** MongoDB Atlas Replica Set (`ticketforge_test` database)
- **Status:** **PASSED** (`10/10` suites, `68/68` tests, `36.293 s` — `6` unit suites / `44` unit tests, `4` integration suites / `24` integration tests)

### Passing Suites (Unit + Integration)
- `tests/unit/auth.service.test.js`
- `tests/unit/auth.middleware.test.js`
- `tests/unit/event.service.test.js`
- `tests/unit/event.validator.test.js`
- `tests/unit/booking.service.test.js`
- `tests/unit/booking.validator.test.js`
- `tests/integration/auth.integration.test.js` — Registration, duplicate email `409`, Zod validation `400`, privilege-escalation prevention, login, and `/api/auth/me`
- `tests/integration/event.integration.test.js` — Admin RBAC, unique `eventCode` enforcement, upcoming list, multi-filter search, update, delete, and atomic `add-seats`
- `tests/integration/booking.integration.test.js` — Booking price snapshotting, invalid/overbook/past-event rejections, ownership & double-cancellation guard, `Idempotency-Key` replay deduplication, delete-event `409` referential-integrity guard, safe `GET /api/bookings/me` after deleted cancelled-event, malformed JSON `400` handling, and concurrent `Promise.all` last-ticket contention test (`2` succeeded, `6` rejected with `409`, `seatsAvailable` remained `0`)
- `tests/integration/tenant.integration.test.js` — Multi-tenant workspace registration (`default` and `nova-events`), tenant-scoped duplicate `eventCode` allowance across workspaces, cross-tenant event/booking read & mutate `404` isolation, and `x-tenant-id` / `x-tenant-slug` spoofing `403` guard

### Coverage Summary

| Layer / Scope | % Stmts | % Branch | % Funcs | % Lines |
| --- | ---: | ---: | ---: | ---: |
| **All files** | **93.30** | **74.74** | **92.52** | **94.45** |
| `src/app.js` | 100.00 | 100.00 | 100.00 | 100.00 |
| `src/config` | 85.00 | 50.00 | 80.00 | 85.00 |
| `src/controllers` | 97.50 | 100.00 | 100.00 | 97.50 |
| `src/middlewares` | 75.80 | 53.33 | 80.00 | 76.66 |
| `src/models` | 100.00 | 55.55 | 100.00 | 100.00 |
| `src/repositories` | 94.11 | 61.53 | 96.42 | 96.84 |
| `src/routes` | 97.77 | 100.00 | 80.00 | 97.77 |
| `src/services` | 94.55 | 89.59 | 96.15 | 96.50 |
| `src/utils` | 100.00 | 50.00 | 100.00 | 100.00 |
| `src/validators` | 93.75 | 72.22 | 80.00 | 93.54 |

---

## 2. Frontend Component Tests (`vitest run`)

- **Command:** `cd frontend && npm run lint && npm test`
- **Status:** **PASSED** (`eslint .` 0 errors; `4/4` files, `8/8` tests, `12.36 s`)

| Test File | Tests | Result |
| --- | ---: | --- |
| `src/features/auth/__tests__/AuthPages.test.jsx` | 2 | Passed |
| `src/features/events/__tests__/EventsDashboard.test.jsx` | 3 | Passed |
| `src/features/bookings/__tests__/MyBookingsPage.test.jsx` | 2 | Passed |
| `src/features/admin/__tests__/AdminPage.test.jsx` | 1 | Passed |

---

## 3. Frontend Production Build (`vite build`)

- **Command:** `cd frontend && npm run build`
- **Status:** **PASSED** (`1.67 s`, `1675` modules transformed; outputs `dist/index.html` `0.58 kB`, CSS `56.36 kB`, JS `382.63 kB`)
