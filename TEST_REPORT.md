# Ticket Forge Test Report

Generated from test runs in the workspace on `2026-12-11`.

---

## 1. Backend Full Suite & Coverage (`npm run test:coverage`)

- **Command:** `cd backend && npm run test:coverage` (`jest --coverage --runInBand`)
- **Database:** MongoDB Atlas Replica Set (`atlas-5dm43c-shard-0`, `ticketforge_test` database)
- **Status:** **PASSED** (`9/9` suites, `57/57` tests, `30.205 s`)

### Passing Suites (Unit + Integration)
- `tests/unit/auth.service.test.js`
- `tests/unit/auth.middleware.test.js`
- `tests/unit/event.service.test.js`
- `tests/unit/event.validator.test.js`
- `tests/unit/booking.service.test.js`
- `tests/unit/booking.validator.test.js`
- `tests/integration/auth.integration.test.js` — Registration, duplicate email `409`, Zod validation `400`, privilege-escalation prevention, login, and `/api/auth/me`
- `tests/integration/event.integration.test.js` — Admin RBAC, unique `eventCode` enforcement, upcoming list, multi-filter search, update, delete, and atomic `add-seats`
- `tests/integration/booking.integration.test.js` — Booking price snapshotting, invalid/overbook/past-event rejections, ownership & double-cancellation guard, and concurrent `Promise.all` last-ticket contention test (`2` succeeded, `6` rejected with `409`, `seatsAvailable` remained `0`)

### Coverage Summary

| Layer / Scope | % Stmts | % Branch | % Funcs | % Lines |
| --- | ---: | ---: | ---: | ---: |
| **All files** | **92.47** | **71.55** | **92.39** | **93.83** |
| `src/app.js` | 100.00 | 100.00 | 100.00 | 100.00 |
| `src/config` | 91.66 | 50.00 | 100.00 | 91.66 |
| `src/controllers` | 94.59 | 100.00 | 93.75 | 94.59 |
| `src/middlewares` | 73.07 | 45.23 | 80.00 | 74.00 |
| `src/models` | 100.00 | 100.00 | 100.00 | 100.00 |
| `src/repositories` | 94.93 | 71.15 | 100.00 | 98.63 |
| `src/routes` | 97.77 | 100.00 | 80.00 | 97.77 |
| `src/services` | 92.06 | 86.07 | 96.00 | 94.26 |
| `src/utils` | 100.00 | 50.00 | 100.00 | 100.00 |
| `src/validators` | 91.66 | 50.00 | 71.42 | 91.30 |

---

## 2. Frontend Component Tests (`vitest run`)

- **Command:** `cd frontend && npm test`
- **Status:** **PASSED** (`4/4` files, `7/7` tests, `13.04 s`)

| Test File | Tests | Result |
| --- | ---: | ---: |
| `src/features/auth/__tests__/AuthPages.test.jsx` | 2 | Passed |
| `src/features/events/__tests__/EventsDashboard.test.jsx` | 3 | Passed |
| `src/features/bookings/__tests__/MyBookingsPage.test.jsx` | 1 | Passed |
| `src/features/admin/__tests__/AdminPage.test.jsx` | 1 | Passed |

---

## 3. Frontend Production Build (`vite build`)

- **Command:** `cd frontend && npm run build`
- **Status:** **PASSED** (`1.30 s`, `1672` modules transformed; outputs `dist/index.html`, CSS `26.80 kB`, JS `358.27 kB`)
