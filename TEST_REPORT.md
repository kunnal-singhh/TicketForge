# Ticket Forge Test Report

Generated from verified workspace test runs on `2026-12-12`.

---

## 1. Backend Full Suite & Coverage (`npm run test:coverage`)

- **Command:** `cd backend && npm run test:coverage` (`jest --coverage --runInBand`)
- **Database:** MongoDB Atlas Replica Set (`ticketforge_test` database)
- **Status:** **PASSED** (`9/9` suites, `65/65` tests, `23.812 s`)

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

### Coverage Summary

| Layer / Scope | % Stmts | % Branch | % Funcs | % Lines |
| --- | ---: | ---: | ---: | ---: |
| **All files** | **92.75** | **73.57** | **91.83** | **93.81** |
| `src/app.js` | 100.00 | 100.00 | 100.00 | 100.00 |
| `src/config` | 84.21 | 50.00 | 80.00 | 84.21 |
| `src/controllers` | 95.00 | 100.00 | 93.75 | 95.00 |
| `src/middlewares` | 73.07 | 45.23 | 80.00 | 74.00 |
| `src/models` | 100.00 | 100.00 | 100.00 | 100.00 |
| `src/repositories` | 96.34 | 72.72 | 100.00 | 98.68 |
| `src/routes` | 97.77 | 100.00 | 80.00 | 97.77 |
| `src/services` | 92.80 | 86.00 | 96.00 | 94.81 |
| `src/utils` | 100.00 | 50.00 | 100.00 | 100.00 |
| `src/validators` | 91.66 | 50.00 | 71.42 | 91.30 |

---

## 2. Frontend Component Tests (`vitest run`)

- **Command:** `cd frontend && npm run lint && npm test`
- **Status:** **PASSED** (`eslint .` 0 errors; `4/4` files, `8/8` tests, `6.96 s`)

| Test File | Tests | Result |
| --- | ---: | --- |
| `src/features/auth/__tests__/AuthPages.test.jsx` | 2 | Passed |
| `src/features/events/__tests__/EventsDashboard.test.jsx` | 3 | Passed |
| `src/features/bookings/__tests__/MyBookingsPage.test.jsx` | 2 | Passed |
| `src/features/admin/__tests__/AdminPage.test.jsx` | 1 | Passed |

---

## 3. Frontend Production Build (`vite build`)

- **Command:** `cd frontend && npm run build`
- **Status:** **PASSED** (`719 ms`, `1675` modules transformed; outputs `dist/index.html`, CSS `56.32 kB`, JS `381.25 kB`)
