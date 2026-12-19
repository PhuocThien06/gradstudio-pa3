# PA#4 — SELF_ASSESSMENT_REPORT

Đỗ Phước Thiện — 24120139. This is an evidence-based self-assessment, not a promise of a lecturer mark. The PA#3 report remains in Git history; the lecturer's PA#3 result was 81/100.

| # | PA#4 criterion | Max | Claim now | Evidence and limit |
|---|---|---:|---:|---|
| 1 | Contract served | 15 | 14 | `docs/api/` and `tools/check-pa4-contract.mjs`: supplied checker covered 29/29 endpoints and 36/36 examples in one run; 14/14 files from fresh seed. `server/test/rules.test.mjs` checks malformed JSON/ID. Some response values are checker notes and live gateway success cannot be a static signed example. |
| 2 | Rules R1–R9 | 15 | 14 | `server/src/domain.mjs`, `gateway.mjs`, `reminders.mjs`; named R1–R9 HTTP tests pass. A live VNPay sandbox deposit and balance payment succeeded; replay was idempotent and a changed amount was refused. A live failed/cancelled gateway return and live IPN arrival were not separately observed. |
| 3 | Whole flow on real API | 10 | 10 | `client/src/`, rebuilt `client/dist/`; Chrome/Vite preview checked home widths, 18 direct routes across four roles, role guard and 401. A further G1–G11 Chrome walk on a third isolated PostgreSQL database passed with no page exception. Its payment callbacks used a synthetic signed test key; two separate real VNPay sandbox payments succeeded and persisted after restart. The delivery URL was illustrative. |
| 4 | Structure, database, seed | 5 | 5 | `server/src/schema.sql`, `data.mjs`, `seed.mjs`: PostgreSQL tables with foreign keys, module split, `DATABASE_URL`, seed twice to same start. Local test database used PostgreSQL 16; grader uses 17. |
| 5 | Sign-in, JWT, roles | 10 | 9 | `passwords.mjs`, `domain.mjs`, `config.mjs`; S2 and S4 tests cover no/forged/expired/alg:none tokens and ownership, 12-hour JWT, scrypt hashes. Browser check confirmed 401 message and return to sign-in. |
| 6 | Security flaws S1–S5 | 15 | 13 | Named S1–S5 HTTP tests, parameterized SQL, no CORS permission for attacker Origin, owner checks, MIME magic/size checks, and a history scan finding no committed `.env`. The full marker request set remains broader than the local suite. |
| 7 | Tests | 10 | 8 | 20/20 offline HTTP tests pass on PostgreSQL. The first R/S suite was committed red before routes; R9 SMTP, C1 ID, R4 deposit-race, R8 gateway-reference and IPN tests were separately committed red. Tests and implementation were grouped in some commits, so full 10 is not claimed. |
| 8 | Brief and rules file | 5 | 4 | `brief.md` and `AGENTS.md` recorded before server routes. The user delegated technical choices rather than writing their own detailed constraints; this is explicitly stated, not attributed to them. |
| 9 | AI-LOG.md | 10 | 7 | `## PA#4` records each actual task, failed checks and rejected approaches with commits, including real sandbox and browser verification. The corrections so far were found by assistant-run checks; no user-found error is claimed. |
| 10 | Commit history | 5 | 3 | PA#4 contract commits precede seed/server changes, first rule/security tests precede routes; the main route implementation was one larger genuine commit. No history was rewritten or split after the fact. |
| | **Total** | **100** | **87** | `24120139_87.zip` matches this claim; `marking.env` is a separate local attachment. This is not a guaranteed lecturer mark. |

## Limits and further checks

- The G1–G11 browser walk used a third isolated PostgreSQL 16 database and synthetic signed callbacks for the payment pages. The two real sandbox payments, replay/tamper checks and persistence after restart were checked separately. Repeat on PostgreSQL 17 if available. The student's two promised manual checks remain pending and are not claimed here.
- If possible, observe a failed or cancelled live gateway return; the current R8 failure cases are verified by HTTP tests using synthetic signed returns.
- The clean `npm ci --ignore-scripts`, 20/20 tests, 14/14 fresh-seed contract files, 36/36 checker examples, matching Vite build and 0-finding dependency audit were run on a second PostgreSQL database without erasing the live payment evidence. The ZIP audit must include `.git` and `client/dist` and exclude `node_modules`, `.env` and uploaded files.
