# GradStudio project rules

## PA#4 server rules

Server stack: Express, PostgreSQL 17 through `DATABASE_URL`, `pg` parameterized queries, Node `crypto.scrypt` password hashes, signed JWT, local preview storage under `UPLOAD_DIR`, VNPay sandbox and SMTP reminders. `server/.env.example` lists all variables. The PA#4 rubric and `docs/api/` govern the server. Keep payment amounts and roles on the server.

Never commit `.env`, sandbox credentials or upload files; use open `cors()`; put request data in SQL string interpolation; trust a payment result without verifying its signature and amount; accept a file by extension or declared MIME alone; edit a test or contract to make code pass; claim a check or human decision that did not happen. Commit tests red before implementation and inspect `git diff -- server/test docs/api mock` after code changes.

Stack: React, Vite, React Router in declarative BrowserRouter mode; plain bundled CSS; native form validation helpers. No extra dependency without the user's agreement.

Read brief.md and docs/api/README.md before implementation. Contract is authoritative. Only call documented endpoints. If an endpoint is missing, stop that feature and report it. Do not silently modify docs/api/ or mock/ to fit client code. An explicitly authorized API correction needs a dated Changes entry and a separate commit before the client uses it.

Never: embed catalogue, messages, bookings, staff or photo records in components; use absolute API URLs; create role-switch controls; promise a held slot before a successful deposit and clash recheck; use unlicensed identifiable people; leave dead links; fake logs, product-owner decisions, test results or commit history.

All app data comes through relative /api requests. Each data screen needs loading, retryable error and empty-list UI. One request per resource; no polling. Auth token/user live in one context and persist together; clear both on logout. Route guards check roles and return to the requested path after login.

Every input has a visible label. Validate before sending, retain values on errors, attach field errors using aria-describedby, map API 400 fields, block duplicate submissions. JPEG/PNG/WebP previews: at most 5 MiB each. One h1, semantic landmarks, proper heading hierarchy, links for navigation and buttons for actions. At 360/768/1280 px: no horizontal scroll; standalone interactive targets at least 44px.

Verify G1-G11, direct routes, all roles, normal/slow/error/empty modes, contract-check on a fresh mock, final Vite build, rendered HTML validity, and offline locality. Keep client/dist and hidden .git in submission, exclude every node_modules. Commit actual completed stages as work progresses. Do not rewrite history to invent PA#2.
