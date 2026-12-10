# SpotLock Test Report

Generated from test runs in the workspace on `2026-12-11`.

---

## 1. Backend Unit Tests & Coverage (`jest tests/unit --coverage`)

- **Command:** `cd backend && npx jest tests/unit --coverage --runInBand`
- **Status:** **PASSED** (`6/6` suites, `38/38` tests, `4.085 s`)

### Passing Suites
- `tests/unit/auth.service.test.js`
- `tests/unit/auth.middleware.test.js`
- `tests/unit/event.service.test.js`
- `tests/unit/event.validator.test.js`
- `tests/unit/booking.service.test.js`
- `tests/unit/booking.validator.test.js`

### Coverage Summary (Unit-Tested Modules)

| File | % Stmts | % Branch | % Funcs | % Lines |
| --- | ---: | ---: | ---: | ---: |
| **All files (unit scope)** | **90.17** | **77.08** | **80.64** | **91.66** |
| `middlewares/auth.middleware.js` | 91.30 | 83.33 | 100.00 | 91.30 |
| `models/Event.js` | 100.00 | 100.00 | 100.00 | 100.00 |
| `services/auth.service.js` | 100.00 | 100.00 | 100.00 | 100.00 |
| `services/booking.service.js` | 90.24 | 76.19 | 85.71 | 90.24 |
| `services/event.service.js` | 84.31 | 76.00 | 77.77 | 89.36 |
| `utils/ApiError.js` | 100.00 | 100.00 | 100.00 | 100.00 |
| `validators/booking.validator.js` | 100.00 | 100.00 | 100.00 | 100.00 |
| `validators/event.validator.js` | 82.35 | 50.00 | 57.14 | 81.25 |

---

## 2. Backend Integration Tests (`jest tests/integration --runInBand`)

- **Suites Written:**
  - `tests/integration/auth.integration.test.js` — Registration, duplicate email `409`, Zod validation `400`, privilege-escalation prevention, login, and `/api/auth/me`
  - `tests/integration/event.integration.test.js` — Admin RBAC, unique `eventCode` enforcement, upcoming list, multi-filter search, update, delete, and atomic `add-seats`
  - `tests/integration/booking.integration.test.js` — Booking price snapshotting, invalid/overbook/past-event rejections, ownership & double-cancellation guard, and concurrent `Promise.all` last-ticket contention test
- **Status:** **NOT EXECUTED ON HOST YET** — Docker Desktop's Linux engine returned `500 Internal Server Error` (`dockerDesktopLinuxEngine`) on this machine and no local MongoDB daemon was running.
- **How to run once MongoDB Replica Set is running:**
  ```powershell
  docker compose up -d
  cd backend
  npm run test:integration
  npm run test:coverage
  ```

---

## 3. Frontend Component Tests (`vitest run`)

- **Command:** `cd frontend && npm test`
- **Status:** **PASSED** (`4/4` files, `7/7` tests, `13.04 s`)

| Test File | Tests | Result |
| --- | ---: | --- |
| `src/features/auth/__tests__/AuthPages.test.jsx` | 2 | Passed |
| `src/features/events/__tests__/EventsDashboard.test.jsx` | 3 | Passed |
| `src/features/bookings/__tests__/MyBookingsPage.test.jsx` | 1 | Passed |
| `src/features/admin/__tests__/AdminPage.test.jsx` | 1 | Passed |

---

## 4. Frontend Production Build (`vite build`)

- **Command:** `cd frontend && npm run build`
- **Status:** **PASSED** (`1.30 s`, `1672` modules transformed; outputs `dist/index.html`, CSS `26.80 kB`, JS `358.27 kB`)
