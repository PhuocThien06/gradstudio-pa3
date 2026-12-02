# GradStudio PA#3

## Team

- Đỗ Phước Thiện — 24120139, one-member team, GitHub: PhuocThien06.
- Identity confirmed from the supplied PA#1/PA#2 submissions. The original PA#2 log is now preserved verbatim above PA#3 in AI-LOG.md; original PA#2 commits are reachable through tag pa2-submitted-24120139 and the transparent merge 22ff72f.

## Demo accounts

| Name in examples | Role | E-mail | Password |
|---|---|---|---|
| linh | customer | linh@gradstudio.test | linh-demo |
| thao | admin | thao@gradstudio.test | thao-demo |
| mai | staff | mai@gradstudio.test | mai-demo |
| tuan | staff | tuan@gradstudio.test | tuan-demo |
| superadmin | superadmin | superadmin@gradstudio.test | superadmin-demo |

## How to run it

Requires Node.js 20.19+ or 22.12+ for Vite (mock/build server use built-ins only).

Terminal 1, repository root:

```sh
node mock/server.mjs
```

Terminal 2, for the committed production build, no installation:

```sh
node tools/serve.mjs
```

Open http://127.0.0.1:4173. The build server proxies /api to mock port 3001 and returns index.html for browser routes. Stop both processes with Ctrl+C. Never open dist/index.html as a file URL.

Development and the required Vite preview workflow:

```sh
cd client
npm ci
npm run dev
# To rebuild and preview instead:
npm run build
npx vite preview --host 127.0.0.1
```

Both server.proxy and preview.proxy in client/vite.config.js forward /api to http://localhost:3001. The client calls relative /api paths only. PA#4 can replace mock/server.mjs with an Express server on port 3001 without changing the client.

### Four mock modes

Restart the mock for every mode; do not restart the web server. Tokens are stable across mock restarts. Retry buttons load again without reloading the browser.

```sh
# POSIX
MOCK_MODE=slow node mock/server.mjs
# PowerShell
$env:MOCK_MODE='slow'; node mock/server.mjs
```

Modes: normal (150ms), slow (2 seconds), error (500 except login), empty (all arrays recursively empty). Remove the environment variable or set it to normal to restore. PORT defaults to 3001; WEB_PORT defaults to 4173; tools/serve.mjs also accepts API_PORT.

## Routes

BrowserRouter: these are real paths, no # prefix. Sign out before checking login redirects. Role guards redirect another role to /forbidden. Every protected route returns to its requested URL after sign-in when the account has the required role. Seed IDs are available on a fresh mock; GS-1024 is created by G6.

| Browser path | Role | Flow | Endpoints |
|---|---|---|---|
| / | Visitor/all | G1 | GET /api/catalogue |
| /login | Signed out | G2 | POST /api/auth/login |
| /account | Customer | G2, G7 | GET /api/reminders |
| /conversations | Customer | G3 | GET /api/conversations, GET /api/catalogue, POST /api/conversations |
| /conversations/c-linh | Customer | G3, G6 | GET /api/conversations/:id, POST /api/conversations/:id/messages, PATCH /api/conversations/:id/proposals/:proposalId |
| /bookings | Customer | G7 | GET /api/bookings |
| /bookings/GS-1023 | Customer | G7, G9 | GET /api/bookings/:id, POST /api/bookings/:id/payments, POST /api/bookings/:id/receive |
| /bookings/GS-1023/gallery | Customer | G9 | GET /api/bookings/:id, PUT /api/bookings/:id/selection, POST /api/bookings/:id/payments |
| /payments/pay-1 | Customer; after G7 creates payment | G7/G9 | GET /api/payments/:id, POST /api/payments/:id/result. Before session exists, a 404 message with Retry and guidance is shown. |
| /payments/result?id=pay-1 | Customer; after G7 | G7/G9 | GET /api/payments/:id; before creation shows a 404 message and Retry. |
| /admin | Admin | G2, G10 | GET /api/bookings |
| /admin/conversations | Admin | G4 | GET /api/conversations |
| /admin/conversations/c-linh | Admin | G4–G6 | GET /api/conversations/:id, GET /api/resources, GET /api/catalogue, POST messages, POST /api/availability/check, POST proposals, POST /api/bookings |
| /admin/bookings | Admin | G10 | GET /api/bookings |
| /admin/bookings/GS-1023 | Admin | G10 | GET /api/bookings/:id, GET /api/resources, POST /api/availability/check, PATCH /api/bookings/:id, PUT /api/bookings/:id/delivery |
| /admin/bookings/GS-1023/gallery | Admin (read only) | G10 | GET /api/bookings/:id |
| /staff | Staff Mai/Tuấn | G2, G8 | GET /api/jobs, PATCH /api/jobs/:id |
| /staff/bookings/GS-1023 | Assigned staff | G8 | GET /api/bookings/:id, POST /api/bookings/:id/previews |
| /superadmin | Superadmin | G2, G11 | Navigation only |
| /superadmin/admins | Superadmin | G11 | GET /api/admins, POST /api/admins |
| /superadmin/settings | Superadmin | G11 | GET /api/settings, PUT /api/settings |
| /forbidden | All | G2 guard | No request |
| /any-unknown-path | All | Not found | No request |

All dynamic :id routes additionally support IDs returned by creation actions; links are made from API responses. For a complete story use the c-linh conversation and the new GS-1024, not the seeded gallery example GS-1023 (23/10).

## Main flow walkthrough

1. Visitor opens home and compares catalogue/packages/extras/reviews, then signs in as Linh.
2. Linh opens Tư vấn and sends a request, or opens her initial c-linh conversation and chats. A sent request/message appears immediately from the API answer.
3. Sign out, sign in as Thảo. Open Hội thoại → Linh. Reply. Tạo booking stays disabled and explains why.
4. Check 24/10/2026, makeup 09:00–10:00, shoot 10:00–12:00, Mai/Tuấn/Phòng B. It states Mai is busy 08:00–12:00. Dùng giờ đề xuất fills 13:00/14:00/16:00; check again and send the proposal.
5. Linh signs in and either declines or agrees in chat. Decline keeps the creation gate closed; after agreement Thảo can choose Premium and create GS-1024, Chờ cọc 30%.
6. Linh opens Lịch chụp → GS-1024. Review 1,800,000 VND, 540,000 deposit, 1,260,000 remainder, makeup/shoot times. Open the explicitly labelled test payment. A failed outcome leaves the booking waiting; a success rechecks resources, holds the slot, creates jobs and reminders. No second time confirmation.
7. Tuấn/Mai sign in to their own assignments. Tuấn marks the shoot complete and adds PNG/JPEG/WebP previews (≤5 MiB). Invalid type/size is rejected before sending. Staff see selected photos for editing.
8. Linh opens the gallery, selects up to the package limit and saves. Pay the remaining 70% after the shoot and photo selection.
9. Thảo enters an HTTPS final file link after payment. Linh presses Nhận ảnh; booking and conversation become Hoàn thành. The link is a file supplied by the studio; this milestone does not host final files itself.
10. Thảo can check and change another unfinished booking's schedule; saving checks again and updates assigned jobs/reminders. Hủy booking requires typing its ID, removes assignments/reminders and releases resources.
11. Superadmin creates/list Admin accounts and changes opening hours/reminder hours. Only the four-role sign-in process changes roles; no demo-role controls are present.

## Product owner decisions

No Facebook decision/post was supplied or relied upon. All mandatory behavior comes directly from the attached PA#3 rubric and final brief. No invented post links or decisions are claimed.

Local implementation choices where not specified: final file links require HTTPS; cancellation is named Đã hủy (an additional terminal state); failed payment sessions are immutable, with a new session for retries; a 409 recheck keeps the deposit unpaid; selected photos can be revised until the booking is completed; seeded GS-1023 allows direct gallery testing. These choices do not remove any required step and are not attributed to the product owners. The test gateway's example.com final link is a documented test value, not an actual delivered photo archive.

## Libraries

- React/react-dom: stateful UI, one AuthContext and shared components; source under client/.
- React Router DOM: declarative BrowserRouter, real links, route parameters, role guards and Back support; no framework mode.
- Vite: production bundle and dev/preview API proxy. Both npm package-lock and pnpm lock are committed.
- Plain local CSS: responsive layout with no CSS framework, remote font or CDN.
- Native forms and FileReader: field validation, server field errors and preview file data; no form library.
- Optional verification uses an externally supplied Playwright runtime and the public W3C Nu checker; neither is needed by the app or mock.

## Verification

Fresh mock, repository root:

```sh
node tools/contract-check.mjs --base http://localhost:3001 --strict-values --json evidence/contract-final.json
```

Stop/restart mock before rerunning. tools/verify.mjs orchestrates isolated ports 3401/4473, the exact checker, a browser walkthrough, direct routes at 360/768/1280, modes and negative cases. For optional local QA, install Playwright separately and set PLAYWRIGHT_MODULE to its package path. CHECK_W3C=1 additionally submits rendered HTML to W3C; no app runtime request uses outside network. Machine results and screenshots are in evidence/. Only actual completed observations are claimed in SELF_ASSESSMENT_REPORT.md.

Final completed checks: 35 strict contract examples / 28 endpoints; 72 route/role/width cases; 57 mode cases; 64 API invariant requests; 5 focused form tests; 13 rendered W3C documents with zero errors/warnings. evidence/build.json confirms a clean npm ci/build reproduces the submitted build. Optional additional scripts: `node tools/verify-api.mjs` (Node built-ins only) and `node tools/verify-forms.mjs` (externally supplied Playwright). GitHub Public: https://github.com/PhuocThien06/gradstudio-pa3.

The latest browser suite was run with `VERIFY_VITE_PREVIEW=1`: Vite preview itself serves the build and forwards /api to the mock on port 3001. It additionally checks Back/Forward, h1 during loading/error and console warnings/errors, including expected HTTP errors from deliberate negative cases. `node tools/audit-submission.mjs` compares every observed API method/path and protected auth header with the contract and checks the preserved PA2 log/history and nine self-assessment rows.

If the online W3C service fails or returns a non-JSON error page, that is an unverified result, not a pass. `node tools/revalidate-html.mjs` retries the already saved rendered HTML documents. The current evidence has 13/13 confirmed documents, w3cComplete=true, with zero errors/warnings.

## Not done

- Real gateway, production authentication/security, persistent database, image processing, real email sending and file hosting belong to PA#4 or later. This milestone implements the specified mock equivalents.
- PA#2 log and original Git objects are preserved. PA#3 began as a new branch before the old archive was supplied; that historical timing remains visible instead of being rebased or backdated.
- External product-owner posts and an official Classroom self-assessment template were not supplied; no claims are invented about them.
