# GradStudio · PA#4 Express backend

**Đỗ Phước Thiện · 24120139 · CSC13008**

This branch adds an Express API behind the PA#3 React client. The public repository is [PhuocThien06/gradstudio-pa3](https://github.com/PhuocThien06/gradstudio-pa3); the PA#2 and PA#3 history remains reachable. The lecturer awarded **81/100 for PA#3** after the self-assessment gap adjustment. Its submitted release is historical, not a PA#4 deliverable.

## PA#4 status

- Express routes implement the contract under [docs/api](docs/api/README.md) using PostgreSQL, JWT roles, protected preview files, signed VNPay Return URL verification and SMTP reminders.
- `npm test` passes 30 HTTP tests for R1–R9, S1–S5, validation, a deposit race, signed IPN, unique VNPay references with explicit retries, paid photo/paid shoot invariants and a full deposit-to-delivery state path on a local database.
- The provided checker covers all 29 documented endpoints and answered 36/36 examples in one clean run. [The per-file checker](tools/check-pa4-contract.mjs) passes 14/14 files when reseeded before each.
- The React build in `client/dist/` has been updated for VNPay and authenticated images. A focused Vite-preview browser check passed responsive home, customer sign-in/routes, role guard and 401 redirect.
- A live VNPay sandbox deposit and remaining payment succeeded on 2026-12-19 using the user's merchant credentials in ignored local `server/.env`. Signed replay, changed-amount refusal and persistence after a server restart were checked. After the retry correction, the manual database also recorded the newer random-reference balance attempt as successful and GS-1023 as fully paid; no final Return URL screenshot was supplied. A separate clean install/build matches committed `client/dist/`; the installed server dependencies have 0 current `npm audit` findings. G1–G11 passed a Chrome walk against a third isolated real-server database with synthetic signed payment callbacks. Two student-reported VNPay failures on the manual server led to tested fixes for merchant configuration and unique transaction references. The UI uses a self-hosted Vietnamese typeface and updated shared styling; 19 routes passed at three widths. The evidence-based PA#4 self-assessment is 95/100.

See [BACKEND.md](BACKEND.md) for setup, data model, demo accounts, R1–R9/S1–S5 requests, gateway test card and current limits. [brief.md](brief.md) records the actual PA#4 request and delegated technical choices; [AGENTS.md](AGENTS.md) has the rules. [AI-LOG.md](AI-LOG.md) preserves PA#2/PA#3 and adds the PA#4 work chronologically. The older PA#3 files remain in Git history.

## Quick start

Use Node.js 22 and PostgreSQL. Set `DATABASE_URL`, a long `JWT_SECRET`, and sandbox credentials in a private copy of `server/.env.example` named `server/.env`; never commit it.

```sh
cd server
npm ci --ignore-scripts
npm test
npm run seed
npm start
```

In another terminal:

```sh
cd client
npm ci --ignore-scripts
npm run build
npm run preview -- --host 0.0.0.0
```

Open `http://localhost:4173`. Vite forwards `/api` to port 3001. The PA#3 mock remains in `mock/` for historical front-end work; PA#4 checks the Express server.
