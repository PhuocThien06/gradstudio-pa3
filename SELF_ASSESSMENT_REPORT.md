# PA#4 — SELF_ASSESSMENT_REPORT (working assessment)

Đỗ Phước Thiện — 24120139. This is a **provisional assessment of the current branch**, not a submitted PA#4 ZIP or a promise of a lecturer mark. It will be revised only when new evidence is actually obtained. The PA#3 report remains in Git history; the lecturer's PA#3 result was 81/100.

| # | PA#4 criterion | Max | Claim now | Evidence and limit |
|---|---|---:|---:|---|
| 1 | Contract served | 15 | 13 | `docs/api/` and `tools/check-pa4-contract.mjs`: supplied checker covered 29/29 endpoints in one run; 14/14 files from fresh seed. `server/test/rules.test.mjs` checks malformed JSON/ID. Some response values are checker notes and live gateway success cannot be a static signed example. |
| 2 | Rules R1–R9 | 15 | 12 | `server/src/domain.mjs`, `gateway.mjs`, `reminders.mjs`; named R1–R9 HTTP tests pass, including an optional public IPN callback. R8 signed-result logic is tested with a local synthetic merchant key; no live VNPay merchant credentials have been supplied. |
| 3 | Whole flow on real API | 10 | 6 | `client/src/`, rebuilt `client/dist/`; Chrome/Vite preview checked home widths, 18 direct routes across four roles, role guard and 401. R6 HTTP test walks deposit → delivery, but the live VNPay browser page and complete G1–G11 UI walk remain unchecked. |
| 4 | Structure, database, seed | 5 | 5 | `server/src/schema.sql`, `data.mjs`, `seed.mjs`: PostgreSQL tables with foreign keys, module split, `DATABASE_URL`, seed twice to same start. Local test database used PostgreSQL 16; grader uses 17. |
| 5 | Sign-in, JWT, roles | 10 | 9 | `passwords.mjs`, `domain.mjs`, `config.mjs`; S2 and S4 tests cover no/forged/expired/alg:none tokens and ownership, 12-hour JWT, scrypt hashes. Browser check confirmed 401 message and return to sign-in. |
| 6 | Security flaws S1–S5 | 15 | 13 | Named S1–S5 HTTP tests, parameterized SQL, no CORS permission for attacker Origin, owner checks, MIME magic/size checks, and a history scan finding no committed `.env`. The full marker request set remains broader than the local suite. |
| 7 | Tests | 10 | 8 | 20/20 offline HTTP tests pass on PostgreSQL. The first R/S suite was committed red before routes; R9 SMTP, C1 ID, R4 deposit-race, R8 gateway-reference and IPN tests were separately committed red. Tests and implementation were grouped in some commits, so full 10 is not claimed. |
| 8 | Brief and rules file | 5 | 4 | `brief.md` and `AGENTS.md` recorded before server routes. The user delegated technical choices rather than writing their own detailed constraints; this is explicitly stated, not attributed to them. |
| 9 | AI-LOG.md | 10 | 6 | `## PA#4` records each actual task, failed checks and rejected approaches with commits. The corrections so far were found by assistant-run checks; no user-found error is claimed. |
| 10 | Commit history | 5 | 3 | PA#4 contract commits precede seed/server changes, first rule/security tests precede routes; the main route implementation was one larger genuine commit. No history was rewritten or split after the fact. |
| | **Total now** | **100** | **79** | A ZIP named `24120139_79.zip` would match this provisional claim, but no final PA#4 ZIP or `marking.env` is claimed yet. |

## What remains

- Obtain real VNPay sandbox `VNP_TMN_CODE` and `VNP_HASH_SECRET`, keep them out of Git, complete a genuine sandbox deposit and balance payment, verify tamper/replay/failure against the real return and prepare `marking.env` beside the ZIP.
- Walk G1–G11 through `client/dist/` on the real API in a browser and verify persistence after server restart; repeat on PostgreSQL 17 if available.
- Run a final clean `npm ci --ignore-scripts`, tests, seed, contract checker, build and ZIP audit after live sandbox credentials arrive. The final ZIP must include `.git` and `client/dist` and exclude `node_modules`, `.env` and uploaded files.
