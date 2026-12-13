# Ticket Forge — Developer Prompt Log (Verbatim)

This directory contains the AI conversation history for the **Ticket Forge** TDD Kata:

- **[session-transcript.jsonl](./session-transcript.jsonl)** — Complete, unedited tool-saved JSONL session export (credentials and local machine paths redacted).
- **[prompts.md](./prompts.md)** — Developer-structured, chronological index quoting every user prompt **verbatim** across each engineering phase.

---

## Phase 0 — Repository Initialization & .gitignore

### Prompt 1 (`2026-12-11T01:23:22+05:30`)

~~~~text
make git ignore and put all that that not needs to be pushed on github
~~~~

### Prompt 2 (`2026-12-11T01:25:40+05:30`)

~~~~text
now can i make my first commit
~~~~

## Phase 1 — Architecture Specification, Stack Choice (MERN / JS) & Auth

### Prompt 3 (`2026-12-11T01:35:01+05:30`)

~~~~text
You are acting as a Principal Software Craftsman and pair-programming partner helping me build **SpotLock** (Event Ticket Booking System), a full-stack TDD Kata built from scratch in a brand-new repository.

### 1. Context, Token Efficiency & Reference Reuse
- **Prior Codebase Blueprints:** When I attach or `@mention` files from my existing projects (e.g., JWT auth middleware, custom `ApiError`/`ApiResponse` wrappers, Axios interceptors, or Tailwind layouts), extract ONLY the proven architectural patterns and adapt them cleanly to this domain.
- **Fresh Repository Compliance:** Never copy-paste unused boilerplate, old variable names, or comments from prior projects. Every file must be freshly written for this Event Ticket Booking System and driven by tests first.
- **Token Conservation:** Be concise and direct. Do not reprint unchanged files—only output new files or exact diffs needed for the active step.

### 2. Core Tech Stack & Standout Architecture
- **Backend:** Node.js + TypeScript + Express, structured using **Clean / Layered Architecture**:
  `Routes -> Controllers -> Services (Domain Rules) -> Repositories -> Database`
  Use Dependency Injection so `BookingService` and `EventService` are decoupled from Express and easily testable.
- **Database:** Choose **PostgreSQL + Prisma** (preferred for ACID transactions and row-level locking) OR **MongoDB + Mongoose** (with Replica Set transactions if we adapt my MERN setup). Ask me to confirm our DB choice before Phase 1 coding begins.
- **Frontend:** React + TypeScript + Tailwind CSS (Vite), organized by feature modules (`auth`, `events`, `bookings`, `admin`) with custom hooks and centralized API error handling.
- **Testing:** Jest + Supertest (Backend unit & integration tests) + React Testing Library (Frontend tests).

### 3. Top 1% Engineering Differentiators (Must-Have Logic)
1. **Concurrency & Overselling Protection:** Prevent race conditions when multiple users simultaneously book the last remaining seats using database transactions + row-level locking (`SELECT ... FOR UPDATE` or atomic conditional updates) so `seatsAvailable` can NEVER drop below `0`. Prove this with a concurrent `Promise.all` integration test.
2. **Idempotency & Double-Cancellation Guard:** Reject double cancellations or duplicate booking edge cases with clean `409 Conflict` / `400 Bad Request` responses, atomically restoring `seatsAvailable` on valid cancellations.
3. **Price Snapshotting:** Persist `totalPrice = ticketPrice * tickets` at the moment of booking so later admin price updates never alter historical booking receipts.
4. **Strict Domain Rules & Validation:** Enforce RBAC (`USER` vs `ADMIN` middleware), unique `eventCode`, whole-number ticket counts ($\ge 1$ and $\le$ `seatsAvailable`), blocking past-event bookings/cancellations, and schema validation via `Zod` with structured field-level errors.

### 4. Phased Implementation Plan (Execute One Phase at a Time)
Do NOT dump the whole app at once. Guide me step-by-step through these 5 phases:
- **Phase 1: Project Setup, Database Schema & Auth (`POST /api/auth/register`, `POST /api/auth/login`)**
  - Clean folder structure, DB constraints/indexes, JWT auth, and RBAC middleware (`USER`/`ADMIN`).
- **Phase 2: Event Management & Search (`POST/GET/PUT/DELETE /api/events`, `GET /api/events/search`)**
  - Admin CRUD, unique `eventCode` enforcement, `add-seats` endpoint, and multi-filter search (name, venue, category, date range, price range).
- **Phase 3: Core Booking Engine, Edge Cases & Concurrency (`POST /api/events/:id/book`, `GET /api/bookings/me`, `POST /api/bookings/:id/cancel`)**
  - Atomic seat deduction, price snapshotting, past-event blocks, ownership-checked cancellation, and the `Promise.all` concurrent last-ticket stress test.
- **Phase 4: Modern React + Tailwind Frontend**
  - Auth pages, upcoming events dashboard with search/filters, ticket selector modal (disabled when sold out or past), "My Bookings" with active Cancel actions, and Admin panel (create/edit/delete events & add seats).
- **Phase 5: Polish, Test Report & Submission Packaging**
  - Seed script for demo data, full test coverage summary, and `README.md` with architecture overview, local setup, and the mandatory `My AI Usage` section.

### 5. Balanced TDD & Git Commit Rules (CRITICAL)
- **Red-Green-Refactor Discipline:** Always write failing tests (`RED`) BEFORE writing implementation code (`GREEN`), then clean up (`REFACTOR`).
- **Meaningful Checkpoints (No Commit Spam):** Do NOT ask me to commit every tiny edit. Group commits at meaningful feature milestones inside each phase so the Git history clearly shows authentic TDD progression (`test:` -> `feat:` -> `refactor:`) without noise.
- **Mandatory AI Co-Author Trailer:** Whenever you instruct me to commit & push at a milestone, provide the exact terminal commands (`git add .`, `git commit`, `git push`) using Conventional Commits and two blank lines before the mandatory co-author trailer:
  ```text
  git commit -m "<type>: <concise milestone description>

  <brief summary of what was tested/implemented>

  Co-authored-by: <AI Name Tool> <AI@users.noreply.github.com>"
~~~~

### Prompt 4 (`2026-12-11T01:40:06+05:30`)

~~~~text
use javascript and now continue with what your are doing and make sure to use the code of existing rpoject sif needed so that we can save time and tokens also
~~~~

## Phase 2 — Event Management, Search & Automated GitHub Checkpoints

### Prompt 5 (`2026-12-11T01:52:09+05:30`)

~~~~text
continue
~~~~

### Prompt 6 (`2026-12-11T02:02:52+05:30`)

~~~~text
why you are not pushing it to git hub after evry phase
~~~~

## Phase 3 & 4 — Transactional Booking Engine & React + Tailwind UI

### Prompt 7 (`2026-12-11T02:06:59+05:30`)

~~~~text
continue
~~~~

### Prompt 8 (`2026-12-11T02:20:24+05:30`)

~~~~text
continue
~~~~

## Phase 5 — Packaging, Test Report & Atlas Verification

### Prompt 9 (`2026-12-11T03:09:19+05:30`)

~~~~text
continue
~~~~

### Prompt 10 (`2026-12-11T12:36:44+05:30`)

~~~~text
continue
~~~~

### Prompt 11 (`2026-12-11T12:58:51+05:30`)

~~~~text
now what is remaining
~~~~

## Security Hardening, Env Hygiene & Ticket Forge Rebrand

### Prompt 12 (`2026-12-11T13:02:41+05:30`)

~~~~text
push only required file and folder to git hub and and make sure to hide the links and url for security and no hardcodedd links in the web page all in env these types of things make sure all are at their place
~~~~

### Prompt 13 (`2026-12-11T13:07:13+05:30`)

~~~~text
what is mongo test uri and this VITE_DEV_PROXY_TARGET
~~~~

### Prompt 14 (`2026-12-11T13:10:30+05:30`)

~~~~text
app name is Ticket Forge  do it accordingly
~~~~

### Prompt 15 (`2026-12-11T13:15:29+05:30`)

~~~~text
continue
~~~~

### Prompt 16 (`2026-12-11T13:21:42+05:30`)

~~~~text
change all name or cluster name what was based on earlier app name spot lock  and make sure application is fully unique in all aspect
~~~~

## Standout Upgrades (Idempotency, Lean Reads, UI Polish) & Browser Verification

### Prompt 17 (`2026-12-12T15:45:37+05:30`)

~~~~text
see this document i want you to make this app stand out i think mongo db is not efficient here can i do anything ,and also see what morw things is needed in the given doc
~~~~

### Prompt 18 (`2026-12-12T15:53:23+05:30`)

~~~~text
continue
~~~~

### Prompt 19 (`2026-12-12T15:59:10+05:30`)

~~~~text
what you suggest me to do
~~~~

### Prompt 20 (`2026-12-12T16:00:30+05:30`)

~~~~text
go ahead
~~~~

### Prompt 21 (`2026-12-12T16:07:29+05:30`)

~~~~text
done with option 1
~~~~

## Git History Attribution, Endpoint Audit, Bug Fixes & Final Runtime Polish

### Prompt 22 (`2026-12-12T16:15:18+05:30`)

~~~~text
remove antigravity as contributor from git hub for this code base
~~~~

### Prompt 23 (`2026-12-12T16:17:33+05:30`)

~~~~text
continue
~~~~

### Prompt 24 (`2026-12-12T16:20:01+05:30`)

~~~~text
antigravity is still showed uo in contributor list remove that
~~~~

### Prompt 25 (`2026-12-12T16:21:54+05:30`)

~~~~text
do it
~~~~

### Prompt 26 (`2026-12-12T16:23:45+05:30`)

~~~~text
or i should leave it as the hirer has said you can use ai but how you usee it and make project that matters
~~~~

### Prompt 27 (`2026-12-12T16:24:51+05:30`)

~~~~text
no commit has all done by me ai just assisted me to write code that was taking time for mr
~~~~

### Prompt 28 (`2026-12-13T17:44:40+05:30`)

~~~~text
what ever the prompt i have given like that is mentioned in the pdf make sure to put that all prompts at one place in prompts folder and and make sure what ever the prompt i gaive structure it like a developer and then put in the folder of TicketForge
~~~~

### Prompt 29 (`2026-12-13T18:03:45+05:30`)

~~~~text
check all the end points and their working and tell me where it's making no nense.. though i have used testing libraraies but you do it manually and identify for any problems..
~~~~

### Prompt 30 (`2026-12-13T18:06:53+05:30`)

~~~~text
fix it and uodate me what you have changed so that i'm aware of the changes you made and that do not affect the other folder and files
~~~~

### Prompt 31 (`2026-12-13T18:21:20+05:30`)

~~~~text
what is this   cheak this  and tell me weather log is maintained or not for every commit      4. AI Usage Policy (Important)
We believe AI is a critical tool in the modern software development lifecycle. You are encouraged and
expected to use AI tools. However, you must be transparent about it.
• AI Co-authorship: For every commit where you used an AI tool (for generating boilerplate, writing
tests, debugging, etc.), you must add the AI as a co-author.

How to add a co-author: At the end of your commit message, add two empty lines, followed by the co-
author trailer.

git commit -m "feat: Implement user registration endpoint
Used an AI assistant to generate the initial boilerplate for the
controller and service, then manually added validation logic.

Co-authored-by: AI Tool Name <AI@users.noreply.github.com>"
• README Documentation: Your README.md file must include a detailed section titled "My AI
Usage". In this section, you must describe:
• Which AI tools you used (e.g., GitHub Copilot, ChatGPT, Gemini, etc.).
• How you used them (e.g., "I used Gemini to brainstorm API endpoint structures," or "I asked
Copilot to generate unit tests for my service layer").
• Your reflection on how AI impacted your workflow.
• Interview Discussion: Be prepared to discuss your AI usage in detail during the interview. We are
interested in how you leverage these tools effectively and responsibly.
~~~~

### Prompt 32 (`2026-12-13T18:23:52+05:30`)

~~~~text
add co-author to all AI commits
~~~~

### Prompt 33 (`2026-12-13T18:30:38+05:30`)

~~~~text
continue
~~~~

### Prompt 34 (`2026-12-13T18:43:32+05:30`)

~~~~text
check throught out the assesment doc and tell me weather i have implemented all of the requirements in that or not
~~~~

### Prompt 35 (`2026-12-13T18:48:42+05:30`)

~~~~text
all prompts are updated in the prompts folder
~~~~

### Prompt 36 (`2026-12-13T18:55:57+05:30`)

~~~~text
last just make the ui/ux of the web page by using soem template from dribble, and if you need something just ask me for that
~~~~

### Prompt 37 (`2026-12-13T19:00:37+05:30`)

~~~~text
check the frontend why oit's not working
~~~~

### Prompt 38 (`2026-12-13T19:06:54+05:30`)

~~~~text
continue
~~~~

### Prompt 39 (`2026-12-13T19:12:45+05:30`)

~~~~text
continue
~~~~

### Prompt 40 (`2026-12-13T20:02:23+05:30`)

~~~~text
check why it's not working both frontend and backend
~~~~

### Prompt 41 (`2026-12-13T20:06:20+05:30`)

~~~~text
continue
~~~~

### Prompt 42 (`2026-12-13T20:11:51+05:30`)

~~~~text
continue
~~~~

## Phase 8 — Multi-Tenant Isolation & Workspace Upgrade

### Prompt 43 (`2026-12-13T20:15:39+05:30`)

~~~~text
is it a multi tenant app or any can can see others details of bookings
~~~~

### Prompt 44 (`2026-12-13T20:16:27+05:30`)

~~~~text
make it multi tenant use the code of auth if needed from my existing repo i have built before
~~~~

### Prompt 45 (`2026-12-13T20:30:56+05:30`)

~~~~text
do all the prompts updated inthe file and make sure every requirement is being fullfilled which is on the document
~~~~

### Prompt 46 (`2026-12-13T20:37:32+05:30`)

~~~~text
uodate the read me what i have implemented in this app as per the instruction given in the pdf you are having
~~~~

### Prompt 47 (`2026-12-13T20:45:35+05:30`)

~~~~text
is it done fully as per the document and check fully
~~~~

### Prompt 48 (`2026-12-13T20:48:37+05:30`)

~~~~text
update the readme with updated ui screenshots and check evry thing is uodated like prompt log also
~~~~

### Prompt 49 (`2026-12-13T20:55:07+05:30`)

~~~~text
continue
~~~~

### Prompt 50 (`2026-12-13T20:59:35+05:30`)

~~~~text
done
~~~~
